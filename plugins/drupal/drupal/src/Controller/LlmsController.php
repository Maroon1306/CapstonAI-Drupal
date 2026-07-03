<?php

namespace Drupal\capston\Controller;

use Drupal\Core\Controller\ControllerBase;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Drupal\node\Entity\Node;
use GuzzleHttp\ClientInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;

class LlmsController extends ControllerBase {

  protected $httpClient;
  protected $optimisationService;
  protected $database;

  public function __construct(
    ClientInterface $http_client,
    $optimisation_service,
    $database
  ) {
    $this->httpClient = $http_client;
    $this->optimisationService = $optimisation_service;
    $this->database = $database;
  }

  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('http_client'),
      $container->get('capston.optimisation_service'),
      $container->get('database')
    );
  }

  /**
   * GET /admin/capston/api/llms/check
   * Vérifie si les premières pages ont leurs titres et descriptions boostés
   */
  public function checkLlmsStatus(Request $request): JsonResponse {
    $limit = min((int) $request->query->get('limit', 20), 20);

    $nids = \Drupal::entityQuery('node')
      ->condition('status', 1)
      ->range(0, $limit)
      ->accessCheck(FALSE)
      ->execute();

    $nodes = Node::loadMultiple($nids);
    $missingPages = [];
    $allBoosted = TRUE;

    foreach ($nodes as $node) {
      $nid = $node->id();

      // Node field status (existing check)
      $titleStatus = $node->hasField('field_capston_title_status') ? ($node->get('field_capston_title_status')->value ?? 'NotBoosted') : 'NotBoosted';
      $descStatus = $node->hasField('field_capston_desc_status') ? ($node->get('field_capston_desc_status')->value ?? 'NotBoosted') : 'NotBoosted';

      $titleBoosted = ($titleStatus === 'Boosted' || $titleStatus === 'Applied');
      $descBoosted = ($descStatus === 'Boosted' || $descStatus === 'Applied');

      // Fallback: check capston_optimisations_meta table for Boosted/Applied entries
      try {
        $schema = $this->database->schema();
        if ($schema->tableExists('capston_optimisations_meta')) {
          $has_id_page = $schema->fieldExists('capston_optimisations_meta', 'id_page');
          $has_idpage = $schema->fieldExists('capston_optimisations_meta', 'idpage');
          $has_meta_type = $schema->fieldExists('capston_optimisations_meta', 'meta_type');
          $has_type = $schema->fieldExists('capston_optimisations_meta', 'type');
          $has_statut = $schema->fieldExists('capston_optimisations_meta', 'statut');
          $has_status = $schema->fieldExists('capston_optimisations_meta', 'status');

          // Only query if we have at least an id column and at least one type column and a status column
          if (($has_id_page || $has_idpage) && ($has_meta_type || $has_type) && ($has_statut || $has_status)) {
            // TITLE check - build a normal Select, add conditions, then wrap in countQuery()
            $query = $this->database->select('capston_optimisations_meta', 'm');
            if ($has_id_page) {
              $query->condition('id_page', $nid);
            } elseif ($has_idpage) {
              $query->condition('idpage', $nid);
            }

            // build OR group for type conditions using the Select query instance
            $typeOr = $query->orConditionGroup();
            if ($has_meta_type) {
              $typeOr->condition('meta_type', 'title');
            }
            if ($has_type) {
              $typeOr->condition('type', 'title');
            }
            $query->condition($typeOr);

            // status/statu(s) considered valid: 'generated' or 'applied'
            $statusOr = $query->orConditionGroup();
            if ($has_statut) {
              $statusOr->condition('statut', 'generated')->condition('statut', 'applied');
            }
            if ($has_status) {
              $statusOr->condition('status', 'generated')->condition('status', 'applied');
            }
            $query->condition($statusOr);

            $countTitle = (int) $query->countQuery()->execute()->fetchField();
            if ($countTitle > 0) {
              $titleBoosted = TRUE;
            }

            // DESCRIPTION check - same pattern on a fresh Select
            $queryDesc = $this->database->select('capston_optimisations_meta', 'm');
            if ($has_id_page) {
              $queryDesc->condition('id_page', $nid);
            } elseif ($has_idpage) {
              $queryDesc->condition('idpage', $nid);
            }

            $typeOrDesc = $queryDesc->orConditionGroup();
            if ($has_meta_type) {
              $typeOrDesc->condition('meta_type', 'description');
            }
            if ($has_type) {
              $typeOrDesc->condition('type', 'description');
            }
            $queryDesc->condition($typeOrDesc);

            $statusOrDesc = $queryDesc->orConditionGroup();
            if ($has_statut) {
              $statusOrDesc->condition('statut', 'generated')->condition('statut', 'applied');
            }
            if ($has_status) {
              $statusOrDesc->condition('status', 'generated')->condition('status', 'applied');
            }
            $queryDesc->condition($statusOrDesc);

            $countDesc = (int) $queryDesc->countQuery()->execute()->fetchField();
            if ($countDesc > 0) {
              $descBoosted = TRUE;
            }
          }
        }
      } catch (\Exception $e) {
        // If the table/columns are not present or query fails, ignore and fallback to node fields.
        \Drupal::logger('capston')->warning('LLMS check fallback DB query error: @msg', ['@msg' => $e->getMessage()]);
      }

      if (!$titleBoosted || !$descBoosted) {
        $allBoosted = FALSE;
        $missingPages[] = [
          'idPage' => $nid,
          'url' => $node->toUrl()->setAbsolute()->toString(),
          'missingTitle' => !$titleBoosted,
          'missingDesc' => !$descBoosted,
          'titleStatus' => $titleStatus,
          'descStatus' => $descStatus,
        ];
      }
    }

    return new JsonResponse([
      'success' => TRUE,
      'allBoosted' => $allBoosted,
      'totalPages' => count($nodes),
      'limit' => $limit,
      'missingPages' => $missingPages,
      'missingCount' => count($missingPages),
    ]);
  }

  /**
   * POST /admin/capston/api/llms/prepare
   * Booste les pages manquantes (max 20) avant génération LLMs.txt
   */
  public function prepareForLlms(Request $request): JsonResponse {
    $data = json_decode($request->getContent(), TRUE);
    $limit = min($data['limit'] ?? 20, 20);

    $nids = \Drupal::entityQuery('node')
      ->condition('status', 1)
      ->range(0, $limit)
      ->accessCheck(FALSE)
      ->execute();

    $nodes = Node::loadMultiple($nids);

    $titlesToBoost = [];
    $descriptionsToBoost = [];

    foreach ($nodes as $node) {
      $url = $node->toUrl()->setAbsolute()->toString();
      $titleStatus = $node->hasField('field_capston_title_status') ? ($node->get('field_capston_title_status')->value ?? 'NotBoosted') : 'NotBoosted';
      $descStatus = $node->hasField('field_capston_desc_status') ? ($node->get('field_capston_desc_status')->value ?? 'NotBoosted') : 'NotBoosted';

      if ($titleStatus !== 'Boosted' && $titleStatus !== 'Applied') {
        $titlesToBoost[] = [
          'idPage' => $node->id(),
          'currentValue' => $node->getTitle(),
          'url' => $url,
          'pageType' => 'node',
        ];
      }

      if ($descStatus !== 'Boosted' && $descStatus !== 'Applied') {
        $currentDesc = '';
        if ($node->hasField('field_meta_description') && !$node->get('field_meta_description')->isEmpty()) {
          $currentDesc = $node->get('field_meta_description')->value;
        }
        $descriptionsToBoost[] = [
          'idPage' => $node->id(),
          'currentValue' => $currentDesc,
          'url' => $url,
          'pageType' => 'node',
        ];
      }
    }

    $results = [];

    if (!empty($titlesToBoost)) {
      $results['titles'] = $this->optimisationService->boostMultipleMeta($titlesToBoost, 'title');
    }

    if (!empty($descriptionsToBoost)) {
      $results['descriptions'] = $this->optimisationService->boostMultipleMeta($descriptionsToBoost, 'description');
    }

    return new JsonResponse([
      'success' => TRUE,
      'boosted' => [
        'titles' => count($titlesToBoost),
        'descriptions' => count($descriptionsToBoost),
      ],
      'results' => $results,
    ]);
  }

  /**
   * POST /admin/capston/api/llms/generate
   * Appelle l'API distante Capston pour générer le llms.txt
   */
  public function generateLlms(Request $request): JsonResponse {
    $data = json_decode($request->getContent(), TRUE);
    $limit = min($data['limit'] ?? 20, 20);
    $force = $data['force'] ?? FALSE;

    if (!$force) {
      $checkResult = $this->checkLlmsStatus($request);
      $checkData = json_decode($checkResult->getContent(), TRUE);

      if (isset($checkData['allBoosted']) && !$checkData['allBoosted']) {
        return new JsonResponse([
          'success' => FALSE,
          'error' => 'All pages must be boosted first',
          'missingPages' => $checkData['missingPages'],
          'missingCount' => $checkData['missingCount'],
        ], 400);
      }
    }

    $nids = \Drupal::entityQuery('node')
      ->condition('status', 1)
      ->range(0, $limit)
      ->accessCheck(FALSE)
      ->execute();

    $nodes = Node::loadMultiple($nids);
    $nbPages = count($nodes);

    $pluginId = \Drupal::state()->get('capston.plugin_id');

    if (!$pluginId) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Plugin ID not found'], 400);
    }

    $apiBaseUrl = getenv('CAPSTON_API_URL') ?: 'https://plugins.capstn.dev';
    $apiUrl = $apiBaseUrl . '/scraper/gatekeeper/llms';

    try {
      $response = $this->httpClient->post($apiUrl, [
        'json' => [
          'pluginId' => $pluginId,
          'nbPages' => $nbPages,
        ],
        'timeout' => 90,
        'headers' => [
          'Content-Type' => 'application/json',
          'Accept' => 'application/json',
        ],
      ]);

      $responseBody = (string) $response->getBody()->getContents();
      $responseData = json_decode($responseBody, TRUE);

      // Accept plusieurs formes de payload possibles depuis le distant :
      // - data.llmsContent
      // - data.generated_llms
      // - data.generated_llms (parfois un nommage différent)
      $generated = NULL;
      if (!empty($responseData['status']) && $responseData['status'] === 'success' && !empty($responseData['data']) && is_array($responseData['data'])) {
        $generated = $responseData['data']['llmsContent'] ?? $responseData['data']['generated_llms'] ?? $responseData['data']['generatedLLMS'] ?? NULL;
      }

      if (!empty($generated)) {
        $llmsContent = (string) $generated;

        \Drupal::state()->set('capston.llms_content', $llmsContent);
        \Drupal::state()->set('capston.llms_last_generated', time());

        // écriture dans le llms.txt du webroot (tentative)
        $rootPath = \Drupal::root();
        @file_put_contents($rootPath . '/llms.txt', $llmsContent);

        return new JsonResponse([
          'success' => TRUE,
          'llmsContent' => $llmsContent,
          'nbPages' => $nbPages,
          'path' => '/llms.txt',
        ]);
      }

      // Si le distant indique explicitement LLM_generated mais que le contenu intégré utilise une autre clé,
      // essayez de récupérer le contenu à partir des clés connues
      if (!empty($responseData['message']) && strpos($responseData['message'], 'LLM_generated') !== FALSE) {
        // tenter de récupérer toute valeur de type chaîne à l'intérieur des données
        if (!empty($responseData['data']) && is_array($responseData['data'])) {
          foreach ($responseData['data'] as $k => $v) {
            if (is_string($v) && strlen(trim($v)) > 0) {
              $llmsContent = $v;
              \Drupal::state()->set('capston.llms_content', $llmsContent);
              \Drupal::state()->set('capston.llms_last_generated', time());
              @file_put_contents(\Drupal::root() . '/llms.txt', $llmsContent);
              return new JsonResponse([
                'success' => TRUE,
                'llmsContent' => $llmsContent,
                'nbPages' => $nbPages,
                'path' => '/llms.txt',
                'note' => 'Le distant a renvoyé LLM_generated et le contenu a été récupéré à partir des données.',
              ]);
            }
          }
        }

        // retour à l'état stocké si présent
        $llmsContent = \Drupal::state()->get('capston.llms_content');
        if (!empty($llmsContent)) {
          return new JsonResponse([
            'success' => TRUE,
            'llmsContent' => $llmsContent,
            'nbPages' => $nbPages,
            'path' => '/llms.txt',
            'note' => 'Le distant a indiqué que LLM était déjà généré, retour du contenu stocké.',
          ]);
        }

        \Drupal::logger('capston')->warning('Le distant des LLMs a signalé LLM_generated mais aucun contenu trouvé dans la réponse. Corps distant : @body', ['@body' => $responseBody]);
        return new JsonResponse([
          'success' => FALSE,
          'error' => 'Le distant a indiqué que LLMS était déjà généré mais aucun contenu trouvé localement. Voir les journaux.',
          'remote' => $responseData,
        ], 500);
      }

      // Réponse distante invalide générique
      \Drupal::logger('capston')->error('Génération de LLMs réponse distante invalide : @body', ['@body' => $responseBody]);
      return new JsonResponse([
        'success' => FALSE,
        'error' => $responseData['message'] ?? 'Réponse invalide de l\'API',
        'remote' => $responseData,
      ], 500);

    } catch (\Exception $e) {
      \Drupal::logger('capston')->error('Erreur de génération de LLMs : @error', ['@error' => $e->getMessage()]);
      return new JsonResponse([
        'success' => FALSE,
        'error' => $e->getMessage(),
      ], 500);
    }
  }

  /**
   * GET /llms.txt
   * Sert le fichier llms.txt à la racine du site
   */
  public function serveLlmsFile(): Response {
    $content = \Drupal::state()->get('capston.llms_content');

    if (!$content) {
      $content = "# llms.txt\n\nThis file will be generated by Capston AI.\n\nVisit the Capston dashboard to generate your llms.txt file.\n";
    }

    return new Response($content, 200, [
      'Content-Type' => 'text/plain; charset=utf-8',
      'Cache-Control' => 'public, max-age=3600',
    ]);
  }

  /**
   * GET /admin/capston/api/llms/content
   * Récupère le contenu actuel du llms.txt stocké
   */
  public function getLlmsContent(): JsonResponse {
    $content = \Drupal::state()->get('capston.llms_content');
    $lastGenerated = \Drupal::state()->get('capston.llms_last_generated');

    return new JsonResponse([
      'success' => TRUE,
      'content' => $content,
      'lastGenerated' => $lastGenerated,
      'path' => '/llms.txt',
    ]);
  }

  /**
   * POST /admin/capston/api/llms/deploy
   * Déploie un llms.txt fourni par le frontend
   */
  public function deployLlms(Request $request): JsonResponse {
    $data = json_decode($request->getContent(), TRUE);
    $content = $data['content'] ?? '';

    if (empty($content)) {
      return new JsonResponse(['success' => FALSE, 'error' => 'No content provided'], 400);
    }

    \Drupal::state()->set('capston.llms_content', $content);
    \Drupal::state()->set('capston.llms_last_generated', time());

    $rootPath = \Drupal::root();
    @file_put_contents($rootPath . '/llms.txt', $content);

    return new JsonResponse([
      'success' => TRUE,
      'path' => '/llms.txt',
    ]);
  }
}