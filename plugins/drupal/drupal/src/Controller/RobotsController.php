<?php

namespace Drupal\capston\Controller;

use Drupal\Core\Controller\ControllerBase;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use GuzzleHttp\ClientInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;


class RobotsController extends ControllerBase {

  protected $httpClient;
  protected $database;

  public function __construct(ClientInterface $http_client, $database) {
    $this->httpClient = $http_client;
    $this->database   = $database;
  }

  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('http_client'),
      $container->get('database')
    );
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  /**
   * Strips markdown code fences and trims whitespace.
   * Handles: ```\n...\n```, ```robots\n...\n```, etc.
   */
  private function stripMarkdownFences(string $text): string {
    $text = trim($text);
    $text = preg_replace('/^```[a-zA-Z0-9\-_]*\r?\n?/', '', $text);
    $text = preg_replace('/\r?\n?```\s*$/', '', $text);
    return trim($text);
  }

  /**
   * Best-effort write to the physical robots.txt file.
   * On managed hosts (Pantheon) this may succeed as a filesystem write but
   * the CDN layer will still serve its own cached version — so state is the
   * authoritative source.
   */
  private function writePhysicalFile(string $content): bool {
    try {
      $target = \Drupal::root() . '/robots.txt';
      $bytes  = @file_put_contents($target, $content);
      if ($bytes !== FALSE && $bytes > 0) {
        return TRUE;
      }
      \Drupal::logger('capston')->warning(
        'robots.txt: physical write returned 0/FALSE (path: @p). State is authoritative.',
        ['@p' => $target]
      );
    }
    catch (\Throwable $e) {
      \Drupal::logger('capston')->warning(
        'robots.txt: physical write threw exception: @e — State is authoritative.',
        ['@e' => $e->getMessage()]
      );
    }
    return FALSE;
  }

  // ---------------------------------------------------------------------------
  // API endpoints
  // ---------------------------------------------------------------------------

  /**
   * POST /admin/capston/api/robots/generate
   */
  public function generateRobots(Request $request): JsonResponse {
    $pluginId = \Drupal::state()->get('capston.plugin_id');
    if (!$pluginId) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Plugin ID not found'], 400);
    }

    $apiBase = getenv('CAPSTON_API_URL') ?: 'https://plugins.capstn.dev';
    $apiUrl  = rtrim($apiBase, '/') . '/scraper/robots-txt';

    try {
      $response = $this->httpClient->post($apiUrl, [
        'json' => [
          'pluginId' => $pluginId,
          'siteUrl'  => \Drupal::request()->getSchemeAndHttpHost() . \Drupal::request()->getBasePath(),
        ],
        'timeout' => 60,
        'headers' => [
          'Content-Type' => 'application/json',
          'Accept'        => 'application/json',
        ],
      ]);

      $body = (string) $response->getBody()->getContents();
      $data = @json_decode($body, TRUE);

      $robots = NULL;

      if (is_array($data)) {
        $robots = $data['generatedRobotsTxt']
          ?? $data['robots']
          ?? $data['robotsContent']
          ?? $data['content']
          ?? NULL;

        if ($robots === NULL && isset($data['data'])) {
          $inner = NULL;
          if (is_array($data['data'])) {
            $inner = $data['data'];
          }
          elseif (is_string($data['data'])) {
            $decoded = @json_decode($data['data'], TRUE);
            $inner   = ($decoded !== NULL) ? $decoded : $data['data'];
          }

          if (is_array($inner)) {
            $robots = $inner['generatedRobotsTxt']
              ?? $inner['robots']
              ?? $inner['robotsContent']
              ?? $inner['content']
              ?? NULL;
          }
          elseif (is_string($inner) && strlen(trim($inner)) > 0) {
            $robots = $inner;
          }
        }
      }
      elseif (is_string($body) && strlen(trim($body)) > 0) {
        $robots = $body;
      }

      if (is_string($robots)) {
        $robots = $this->stripMarkdownFences($robots);
      }

      if (!empty($robots) && is_string($robots)) {
        \Drupal::state()->set('capston.robots_content', $robots);
        \Drupal::state()->set('capston.robots_last_generated', time());
        $this->writePhysicalFile($robots);

        return new JsonResponse([
          'success'       => TRUE,
          'robotsContent' => $robots,
          'path'          => '/robots.txt',
        ]);
      }

      \Drupal::logger('capston')->error(
        'robots generate: could not extract content. Body: @b',
        ['@b' => substr($body, 0, 500)]
      );

      return new JsonResponse([
        'success' => FALSE,
        'error'   => 'Invalid response from remote API',
        'remote'  => $data,
      ], 500);
    }
    catch (\Exception $e) {
      \Drupal::logger('capston')->error('robots generate exception: @e', ['@e' => $e->getMessage()]);
      return new JsonResponse(['success' => FALSE, 'error' => $e->getMessage()], 500);
    }
  }

  /**
   * GET /admin/capston/api/robots/content
   */
  public function getRobotsContent(): JsonResponse {
    $content = \Drupal::state()->get('capston.robots_content');
    $last    = \Drupal::state()->get('capston.robots_last_generated');

    return new JsonResponse([
      'success'       => TRUE,
      'content'       => $content,
      'lastGenerated' => $last,
      'path'          => '/robots.txt',
    ]);
  }

  /**
   * POST /admin/capston/api/robots/deploy
   *
   * INJECTION endpoint — called when the user confirms "Apply".
   * Stores the content in Drupal state so serveRobotsFile() can serve it.
   * Also attempts a physical write (best-effort).
   */
  public function deployRobots(Request $request): JsonResponse {
    $payload = json_decode($request->getContent(), TRUE);
    $content = $payload['content'] ?? '';

    if (empty(trim($content))) {
      return new JsonResponse(['success' => FALSE, 'error' => 'No content provided'], 400);
    }

    $content = $this->stripMarkdownFences($content);

    if (empty($content)) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Content empty after normalisation'], 400);
    }

    // 1. Store in Drupal state — this is what serveRobotsFile() reads.
    \Drupal::state()->set('capston.robots_content', $content);
    \Drupal::state()->set('capston.robots_last_generated', time());

    // 2. Best-effort physical write.
    $written = $this->writePhysicalFile($content);

    \Drupal::logger('capston')->notice(
      'robots deploy: state updated by user @uid. Physical write: @w.',
      [
        '@uid' => \Drupal::currentUser()->id(),
        '@w'   => $written ? 'OK' : 'SKIPPED (managed host or read-only)',
      ]
    );

    return new JsonResponse([
      'success'             => TRUE,
      'path'                => '/robots.txt',
      'writtenToFilesystem' => $written,
      'lastGenerated'       => \Drupal::state()->get('capston.robots_last_generated'),
    ]);
  }

  /**
   * GET /robots.txt  (public)
   *
   * Serves robots.txt content from Drupal state.
   * Mirrors LlmsController::serveLlmsFile() exactly.
   *
   * This is THE authoritative delivery method on managed hosts where the
   * physical file is bypassed by the platform's nginx/CDN.
   */
  public function serveRobotsFile(): Response {
    $content = \Drupal::state()->get('capston.robots_content');

    if (empty($content)) {
      $content = "User-agent: *\nDisallow:\n\nSitemap: "
        . \Drupal::request()->getSchemeAndHttpHost()
        . "/sitemap.xml\n";
    }

    return new Response($content, 200, [
      'Content-Type'  => 'text/plain; charset=utf-8',
      'Cache-Control' => 'public, max-age=3600',
    ]);
  }

}