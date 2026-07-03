<?php

namespace Drupal\capston\Controller;

use Drupal\Core\Controller\ControllerBase;
use Drupal\capston\Service\OptimisationService;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Drupal\Core\File\FileSystemInterface;
use Drupal\file\Entity\File;
use Drupal\Core\File\FileExists;


class CockpitController extends ControllerBase {

  protected $optimisationService;
  protected $database;
  protected $entityTypeManager;
  protected $fileUrlGenerator;

  public function __construct(OptimisationService $optimisationService) {
    $this->optimisationService = $optimisationService;
    $this->database = \Drupal::database();
    $this->entityTypeManager = \Drupal::service('entity_type.manager');
    $this->fileUrlGenerator = \Drupal::service('file_url_generator');
  }

  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('capston.optimisation_service')
    );
  }

  // ==================== INDIVIDUAL BOOST ====================
  
  public function boostTitle(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage']) || empty($data['url'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing required fields'], 400);
    }
    $result = $this->optimisationService->boostMeta(
      $data['idPage'], $data['url'], $data['currentTitle'] ?? '', 'title', $data['pageType'] ?? 'node'
    );
    return new JsonResponse($result);
  }

  public function boostDescription(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage']) || empty($data['url'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing required fields'], 400);
    }
    $result = $this->optimisationService->boostMeta(
      $data['idPage'], $data['url'], $data['currentDescription'] ?? '', 'description', $data['pageType'] ?? 'node'
    );
    return new JsonResponse($result);
  }

  public function boostKeyword(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage']) || empty($data['url'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing required fields'], 400);
    }
    $result = $this->optimisationService->boostMeta(
      $data['idPage'], $data['url'], $data['currentKeyword'] ?? '', 'keyword', $data['pageType'] ?? 'node'
    );
    return new JsonResponse($result);
  }

  public function boostAlt(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idImage']) || empty($data['imageUrl'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing required fields: idImage and imageUrl'], 400);
    }
    $result = $this->optimisationService->boostAltImage(
      $data['idPage'] ?? 0, $data['idImage'], $data['currentAlt'] ?? '', $data['imageUrl'], $data['pageUrl'] ?? ''
    );
    return new JsonResponse($result);
  }

  public function convertWebp(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    
    if (empty($data['idImage']) || empty($data['imageUrl'])) {
      return new JsonResponse([
        'success' => FALSE, 
        'error' => 'Missing required fields: idImage and imageUrl are required',
        'received' => $data
      ], 400);
    }
    
    $result = $this->optimisationService->convertImageToWebP(
      $data['idPage'] ?? 0, 
      $data['idImage'], 
      $data['imageUrl'], 
      $data['pageUrl'] ?? ''
    );
    
    return new JsonResponse($result);
  }

  // ==================== MULTIPLE BOOST ======================

  public function boostTitleMultiple(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['pages']) || !is_array($data['pages'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing pages array'], 400);
    }
    
    $items = array_map(function($p) {
      return [
        'idPage'       => $p['idPage'],
        'currentValue' => $p['currentTitle'] ?? '',
        'url'          => $p['url'] ?? '',
        'pageType'     => $p['pageType'] ?? 'node',
      ];
    }, $data['pages']);
    
    $result = $this->optimisationService->boostMultipleMeta($items, 'title');
    return new JsonResponse($result);
  }

  public function boostDescriptionMultiple(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['pages']) || !is_array($data['pages'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing pages array'], 400);
    }
    
    $items = array_map(function($p) {
      return [
        'idPage'       => $p['idPage'],
        'currentValue' => $p['currentDescription'] ?? '',
        'url'          => $p['url'] ?? '',
        'pageType'     => $p['pageType'] ?? 'node',
      ];
    }, $data['pages']);
    
    $result = $this->optimisationService->boostMultipleMeta($items, 'description');
    return new JsonResponse($result);
  }

  public function boostKeywordMultiple(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['pages']) || !is_array($data['pages'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing pages array'], 400);
    }
    
    $items = array_map(function($p) {
      return [
        'idPage'       => $p['idPage'],
        'currentValue' => $p['currentKeyword'] ?? '',
        'url'          => $p['url'] ?? '',
        'pageType'     => $p['pageType'] ?? 'node',
      ];
    }, $data['pages']);
    
    $result = $this->optimisationService->boostMultipleMeta($items, 'keyword');
    return new JsonResponse($result);
  }

  public function boostAltMultiple(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['images']) || !is_array($data['images'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing images array'], 400);
    }
    
    $results = [];
    foreach ($data['images'] as $img) {
      if (empty($img['idImage']) || empty($img['imageUrl'])) {
        $results[] = ['idImage' => $img['idImage'] ?? 'unknown', 'success' => FALSE];
        continue;
      }
      $result = $this->optimisationService->boostAltImage(
        $img['idPage'] ?? 0,
        $img['idImage'],
        $img['currentAlt'] ?? '',
        $img['imageUrl'],
        $img['pageUrl'] ?? ''
      );
      $results[] = [
        'idImage'        => $img['idImage'],
        'success'        => $result['success'] ?? FALSE,
        'suggestedValue' => $result['suggestedValue'] ?? '',
      ];
    }
    $allSuccess = !empty($results) && count(array_filter($results, fn($r) => $r['success'])) > 0;
    return new JsonResponse(['success' => $allSuccess, 'results' => $results]);
  }

  public function convertWebpMultiple(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['images']) || !is_array($data['images'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing images array'], 400);
    }
    $result = $this->optimisationService->convertMultipleImagesToWebP($data['images']);
    if (!empty($result['results'])) {
      foreach ($result['results'] as &$r) {
        if (!empty($r['webpUrl']) && empty($r['suggestedValue'])) {
          $r['suggestedValue'] = $r['webpUrl'];
        }
      }
      unset($r);
    }
    return new JsonResponse($result);
  }

  // ==================== INDIVIDUAL APPLY ====================

  public function applyTitle(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage']) || !isset($data['value'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing required fields'], 400);
    }
    
    $shopDomain = $this->optimisationService->getShopDomain();
    
    $optimisation = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_page', $data['idPage'])
      ->condition('meta_type', 'title')
      ->condition('statut', ['generated', 'restored'], 'IN')
      ->orderBy('date_creation', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();
    
    if ($optimisation) {
      $success = $this->optimisationService->applyMetaToDrupal($optimisation->id_page, $optimisation->meta_type, $data['value']);
      if ($success) {
        $this->database->update('capston_optimisations_meta')
          ->fields(['statut' => 'applied', 'date_appliquee' => time()])
          ->condition('id', $optimisation->id)
          ->execute();

        return new JsonResponse(['success' => TRUE]);
      }
      return new JsonResponse(['success' => FALSE, 'error' => 'Failed to apply'], 500);
    }
    
    return new JsonResponse(['success' => FALSE, 'error' => 'No pending optimisation found'], 404);
  }

  public function applyDescription(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage']) || !isset($data['value'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing required fields'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();

    $optimisation = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_page', $data['idPage'])
      ->condition('meta_type', 'description')
      ->condition('statut', ['generated', 'restored'], 'IN')
      ->orderBy('date_creation', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($optimisation) {
      $success = $this->optimisationService->applyMetaToDrupal($optimisation->id_page, $optimisation->meta_type, $data['value']);
      if ($success) {
        $this->database->update('capston_optimisations_meta')
          ->fields(['statut' => 'applied', 'date_appliquee' => time()])
          ->condition('id', $optimisation->id)
          ->execute();

        return new JsonResponse(['success' => TRUE]);
      }
      return new JsonResponse(['success' => FALSE, 'error' => 'Failed to apply'], 500);
    }

    return new JsonResponse(['success' => FALSE, 'error' => 'No pending optimisation found'], 404);
  }

  public function applyKeyword(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage']) || !isset($data['value'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing required fields'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();

    $optimisation = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_page', $data['idPage'])
      ->condition('meta_type', 'keyword')
      ->condition('statut', ['generated', 'restored'], 'IN')
      ->orderBy('date_creation', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($optimisation) {
      $success = $this->optimisationService->applyMetaToDrupal($optimisation->id_page, $optimisation->meta_type, $data['value']);
      if ($success) {
        $this->database->update('capston_optimisations_meta')
          ->fields(['statut' => 'applied', 'date_appliquee' => time()])
          ->condition('id', $optimisation->id)
          ->execute();

        return new JsonResponse(['success' => TRUE]);
      }
      return new JsonResponse(['success' => FALSE, 'error' => 'Failed to apply'], 500);
    }
    
    return new JsonResponse(['success' => FALSE, 'error' => 'No pending optimisation found'], 404);
  }

  public function applyAlt(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idImage']) || !isset($data['value'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing required fields: idImage and value'], 400);
    }
    
    $success = $this->optimisationService->applyAltToDrupal($data['idImage'], $data['value']);
    
    if ($success) {
      $shopDomain = $this->optimisationService->getShopDomain();
      $this->database->update('capston_optimisations_images')
        ->fields([
          'statut_alt' => 'applied',
          'date_appliquee_alt' => time()
        ])
        ->condition('shop_domain', $shopDomain)
        ->condition('id_image', $data['idImage'])
        ->execute();
      
      return new JsonResponse(['success' => TRUE, 'message' => 'ALT applied']);
    }
    
    return new JsonResponse(['success' => FALSE, 'error' => 'Failed to apply ALT - image not found'], 404);
  }

  public function applyWebp(Request $request) {
    $data = json_decode($request->getContent(), TRUE);

    if (empty($data['idImage']) || empty($data['webpUrl'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing required fields: idImage and webpUrl'], 400);
    }

    $file_storage = $this->entityTypeManager->getStorage('file');
    $originalFile = $file_storage->load($data['idImage']);
    if (!$originalFile) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Original file not found'], 404);
    }

    $webpUrl = trim((string) ($data['webpUrl'] ?? ''));
    if ($webpUrl === '') {
      \Drupal::logger('capston')->error('WebP apply: empty webpUrl provided');
      return new JsonResponse(['success' => FALSE, 'error' => 'Empty webpUrl provided'], 400);
    }

    if (strpos($webpUrl, '//') === 0) {
      $webpUrl = 'https:' . $webpUrl;
    }
    $parsed = @parse_url($webpUrl);
    $siteHost = \Drupal::request()->getHost();
    $api_base = getenv('CAPSTON_API_URL') ?: 'https://plugins.capstn.dev';
    $useApiBase = FALSE;
    if (empty($parsed['scheme']) || empty($parsed['host'])) $useApiBase = TRUE;
    elseif (!empty($parsed['host']) && ($parsed['host'] === $siteHost || strpos($parsed['host'], $siteHost) !== FALSE)) $useApiBase = TRUE;
    elseif (!empty($parsed['path']) && strpos($parsed['path'], '/uploads/webp/') === 0) $useApiBase = TRUE;
    if ($useApiBase) {
      $path = ltrim($parsed['path'] ?? $webpUrl, '/');
      $webpUrl = rtrim($api_base, '/') . '/' . $path;
    }

    try {
      $http_client = \Drupal::httpClient();
      $response = $http_client->get($webpUrl, ['timeout' => 30, 'http_errors' => false]);
      $status = $response->getStatusCode();
      if ($status < 200 || $status >= 300) {
        return new JsonResponse(['success' => FALSE, 'error' => 'Failed to download WebP image: HTTP ' . $status], 500);
      }
      $webpContent = $response->getBody()->getContents();
    } catch (\Exception $e) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Failed to download WebP image: ' . $e->getMessage()], 500);
    }

    $originalUri = $originalFile->getFileUri();
    $originalFilename = $originalFile->getFilename();

    $newFilename = preg_replace('/\.(jpe?g|png|gif)$/i', '.webp', $originalFilename);
    if ($newFilename === $originalFilename) {
      $newFilename = $originalFilename . '.webp';
    }
    $webpUri = dirname($originalUri) . '/' . $newFilename;

    $file_system = \Drupal::service('file_system');

    try {
      $savedUri = $file_system->saveData($webpContent, $webpUri, FileSystemInterface::EXISTS_REPLACE);
      if ($savedUri === FALSE) {
        throw new \Exception('Failed to save webp file');
      }

      if ($webpUri !== $originalUri) {
        try {
          $realPath = $file_system->realpath($originalUri);
          if ($realPath && file_exists($realPath)) {
            @unlink($realPath);
          }
        } catch (\Exception $e) {}
      }

      $originalFile->setFileUri($webpUri);
      $originalFile->setFilename($newFilename);
      $originalFile->setMimeType('image/webp');
      $originalFile->save();

    } catch (\Exception $e) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Failed to save/replace WebP file: ' . $e->getMessage()], 500);
    }

    try {
      $shopDomain = $this->optimisationService->getShopDomain();
      $this->database->update('capston_optimisations_images')
        ->fields([
          'new_webp_url' => $this->fileUrlGenerator->generateAbsoluteString($webpUri),
          'ancienne_image_url' => $this->fileUrlGenerator->generateAbsoluteString($originalUri),
          'statut_webp' => 'applied',
          'date_appliquee_webp' => time(),
        ])
        ->condition('shop_domain', $shopDomain)
        ->condition('id_image', (string) $originalFile->id())
        ->execute();
    } catch (\Exception $e) {}

    try {
      $image_style_manager = \Drupal::service('image.style.manager');
      $image_styles = $image_style_manager->getStyles();
      foreach ($image_styles as $style) {
        try {
          $style->flush();
        } catch (\Exception $e) {}
      }
    } catch (\Exception $e) {}

    return new JsonResponse([
      'success' => TRUE,
      'message' => 'WebP applied',
      'fileId' => $originalFile->id(),
      'newWebpUrl' => $this->fileUrlGenerator->generateAbsoluteString($webpUri),
    ]);
  }

  // ==================== MULTIPLE APPLY ====================

  public function applyTitleMultiple(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['items']) || !is_array($data['items'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing items array'], 400);
    }
    
    $shopDomain = $this->optimisationService->getShopDomain();
    $results = [];
    
    foreach ($data['items'] as $item) {
      if (empty($item['idPage']) || !isset($item['value'])) {
        $results[] = ['idPage' => $item['idPage'] ?? 'unknown', 'success' => FALSE];
        continue;
      }
      
      $optimisation = $this->database->select('capston_optimisations_meta', 'om')
        ->fields('om')
        ->condition('shop_domain', $shopDomain)
        ->condition('id_page', $item['idPage'])
        ->condition('meta_type', 'title')
        ->condition('statut', ['generated', 'restored'], 'IN')
        ->orderBy('date_creation', 'DESC')
        ->range(0, 1)
        ->execute()
        ->fetch();
      
      if ($optimisation) {
        $success = $this->optimisationService->applyMetaToDrupal($optimisation->id_page, $optimisation->meta_type, $item['value']);
        if ($success) {
          $this->database->update('capston_optimisations_meta')
            ->fields(['statut' => 'applied', 'date_appliquee' => time()])
            ->condition('id', $optimisation->id)
            ->execute();
          $results[] = ['idPage' => $item['idPage'], 'success' => TRUE];
        } else {
          $results[] = ['idPage' => $item['idPage'], 'success' => FALSE];
        }
      } else {
        $results[] = ['idPage' => $item['idPage'], 'success' => FALSE];
      }
    }
    
    return new JsonResponse(['success' => TRUE, 'results' => $results]);
  }

  public function applyDescriptionMultiple(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['items']) || !is_array($data['items'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing items array'], 400);
    }
    
    $shopDomain = $this->optimisationService->getShopDomain();
    $results = [];
    
    foreach ($data['items'] as $item) {
      if (empty($item['idPage']) || !isset($item['value'])) {
        $results[] = ['idPage' => $item['idPage'] ?? 'unknown', 'success' => FALSE];
        continue;
      }
      
      $optimisation = $this->database->select('capston_optimisations_meta', 'om')
        ->fields('om')
        ->condition('shop_domain', $shopDomain)
        ->condition('id_page', $item['idPage'])
        ->condition('meta_type', 'description')
        ->condition('statut', ['generated', 'restored'], 'IN')
        ->orderBy('date_creation', 'DESC')
        ->range(0, 1)
        ->execute()
        ->fetch();
      
      if ($optimisation) {
        $success = $this->optimisationService->applyMetaToDrupal($optimisation->id_page, $optimisation->meta_type, $item['value']);
        if ($success) {
          $this->database->update('capston_optimisations_meta')
            ->fields(['statut' => 'applied', 'date_appliquee' => time()])
            ->condition('id', $optimisation->id)
            ->execute();
          $results[] = ['idPage' => $item['idPage'], 'success' => TRUE];
        } else {
          $results[] = ['idPage' => $item['idPage'], 'success' => FALSE];
        }
      } else {
        $results[] = ['idPage' => $item['idPage'], 'success' => FALSE];
      }
    }
    
    return new JsonResponse(['success' => TRUE, 'results' => $results]);
  }

  public function applyKeywordMultiple(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['items']) || !is_array($data['items'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing items array'], 400);
    }
    
    $shopDomain = $this->optimisationService->getShopDomain();
    $results = [];
    
    foreach ($data['items'] as $item) {
      if (empty($item['idPage']) || !isset($item['value'])) {
        $results[] = ['idPage' => $item['idPage'] ?? 'unknown', 'success' => FALSE];
        continue;
      }
      
      $optimisation = $this->database->select('capston_optimisations_meta', 'om')
        ->fields('om')
        ->condition('shop_domain', $shopDomain)
        ->condition('id_page', $item['idPage'])
        ->condition('meta_type', 'keyword')
        ->condition('statut', ['generated', 'restored'], 'IN')
        ->orderBy('date_creation', 'DESC')
        ->range(0, 1)
        ->execute()
        ->fetch();
      
      if ($optimisation) {
        $success = $this->optimisationService->applyMetaToDrupal($optimisation->id_page, $optimisation->meta_type, $item['value']);
        if ($success) {
          $this->database->update('capston_optimisations_meta')
            ->fields(['statut' => 'applied', 'date_appliquee' => time()])
            ->condition('id', $optimisation->id)
            ->execute();
          $results[] = ['idPage' => $item['idPage'], 'success' => TRUE];
        } else {
          $results[] = ['idPage' => $item['idPage'], 'success' => FALSE];
        }
      } else {
        $results[] = ['idPage' => $item['idPage'], 'success' => FALSE];
      }
    }
    
    return new JsonResponse(['success' => TRUE, 'results' => $results]);
  }

  public function applyAltMultiple(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['items']) || !is_array($data['items'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing items array'], 400);
    }
    $shopDomain = $this->optimisationService->getShopDomain();
    $results = [];
    foreach ($data['items'] as $item) {
      if (empty($item['idImage']) || !array_key_exists('value', $item)) {
        $results[] = ['idImage' => $item['idImage'] ?? 'unknown', 'success' => FALSE];
        continue;
      }
      $success = $this->optimisationService->applyAltToDrupal($item['idImage'], $item['value']);
      if ($success) {
        $this->database->update('capston_optimisations_images')
          ->fields(['statut_alt' => 'applied', 'date_appliquee_alt' => time()])
          ->condition('shop_domain', $shopDomain)
          ->condition('id_image', $item['idImage'])
          ->execute();
        $results[] = ['idImage' => $item['idImage'], 'success' => TRUE];
      } else {
        $results[] = ['idImage' => $item['idImage'], 'success' => FALSE];
      }
    }
    return new JsonResponse(['success' => TRUE, 'results' => $results]);
  }

  public function applyWebpMultiple(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['items']) || !is_array($data['items'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing items array'], 400);
    }
    $results = [];
    foreach ($data['items'] as $item) {
      if (empty($item['idImage']) || empty($item['webpUrl'])) {
        $results[] = ['idImage' => $item['idImage'] ?? 'unknown', 'success' => FALSE, 'error' => 'Missing idImage or webpUrl'];
        continue;
      }
      $subRequest = new Request([], [], [], [], [], [], json_encode([
        'idImage' => $item['idImage'],
        'webpUrl' => $item['webpUrl'],
        'idPage'  => $item['idPage'] ?? 0,
      ]));
      $response = $this->applyWebp($subRequest);
      $responseData = json_decode($response->getContent(), TRUE);
      $results[] = [
        'idImage' => $item['idImage'],
        'success' => $responseData['success'] ?? FALSE,
      ];
    }
    return new JsonResponse(['success' => TRUE, 'results' => $results]);
  }

  // ==================== UNAPPLY ====================

  public function unapplyTitle(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing idPage'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();
    $applied = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_page', $data['idPage'])
      ->condition('meta_type', 'title')
      ->condition('statut', 'applied')
      ->orderBy('date_appliquee', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($applied) {
      $original = isset($applied->ancienne_valeur) ? $applied->ancienne_valeur : '';
      try {
        $this->optimisationService->applyMetaToDrupal($applied->id_page, $applied->meta_type, $original);
      } catch (\Exception $e) {}

      $this->database->update('capston_optimisations_meta')
        ->fields(['statut' => 'generated', 'date_appliquee' => NULL])
        ->condition('id', $applied->id)
        ->execute();

      return new JsonResponse(['success' => TRUE, 'message' => 'Title restored']);
    }

    return new JsonResponse(['success' => FALSE, 'error' => 'No applied optimisation found'], 404);
  }

  public function unapplyDescription(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing idPage'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();
    $applied = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_page', $data['idPage'])
      ->condition('meta_type', 'description')
      ->condition('statut', 'applied')
      ->orderBy('date_appliquee', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($applied) {
      $original = isset($applied->ancienne_valeur) ? $applied->ancienne_valeur : '';
      try {
        $this->optimisationService->applyMetaToDrupal($applied->id_page, $applied->meta_type, $original);
      } catch (\Exception $e) {}

      $this->database->update('capston_optimisations_meta')
        ->fields(['statut' => 'generated', 'date_appliquee' => NULL])
        ->condition('id', $applied->id)
        ->execute();

      return new JsonResponse(['success' => TRUE, 'message' => 'Description restored']);
    }
    return new JsonResponse(['success' => FALSE, 'error' => 'No applied optimisation found'], 404);
  }

  public function unapplyKeyword(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing idPage'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();
    $applied = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_page', $data['idPage'])
      ->condition('meta_type', 'keyword')
      ->condition('statut', 'applied')
      ->orderBy('date_appliquee', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($applied) {
      $original = isset($applied->ancienne_valeur) ? $applied->ancienne_valeur : '';
      try {
        $this->optimisationService->applyMetaToDrupal($applied->id_page, $applied->meta_type, $original);
      } catch (\Exception $e) {}

      $this->database->update('capston_optimisations_meta')
        ->fields(['statut' => 'generated', 'date_appliquee' => NULL])
        ->condition('id', $applied->id)
        ->execute();

      return new JsonResponse(['success' => TRUE, 'message' => 'Keyword restored']);
    }
    return new JsonResponse(['success' => FALSE, 'error' => 'No applied optimisation found'], 404);
  }

  public function unapplyAlt(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idImage'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing idImage'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();
    $applied = $this->database->select('capston_optimisations_images', 'oi')
      ->fields('oi')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_image', $data['idImage'])
      ->condition('statut_alt', 'applied')
      ->orderBy('date_appliquee_alt', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($applied) {
      $originalAlt = isset($applied->ancien_alt) ? $applied->ancien_alt : '';
      try {
        $this->optimisationService->applyAltToDrupal($applied->id_image, $originalAlt);
      } catch (\Exception $e) {}

      $this->database->update('capston_optimisations_images')
        ->fields(['statut_alt' => 'generated', 'date_appliquee_alt' => NULL])
        ->condition('id', $applied->id)
        ->execute();

      return new JsonResponse(['success' => TRUE, 'message' => 'ALT restored']);
    }
    return new JsonResponse(['success' => FALSE, 'error' => 'No applied ALT found'], 404);
  }

  public function unapplyWebp(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idImage'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing idImage'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();
    $applied = $this->database->select('capston_optimisations_images', 'oi')
      ->fields('oi')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_image', $data['idImage'])
      ->condition('statut_webp', 'applied')
      ->orderBy('date_appliquee_webp', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($applied) {
      $backupUri = isset($applied->ancienne_image_url) ? $applied->ancienne_image_url : NULL;
      if ($backupUri) {
        try {
          if (method_exists($this->optimisationService, 'restoreOriginalImageFromBackup')) {
            $this->optimisationService->restoreOriginalImageFromBackup($data['idImage'], $backupUri);
          }
        } catch (\Exception $e) {}
      }

      $this->database->update('capston_optimisations_images')
        ->fields(['statut_webp' => 'generated', 'date_appliquee_webp' => NULL])
        ->condition('id', $applied->id)
        ->execute();

      return new JsonResponse(['success' => TRUE, 'message' => 'WebP reverted']);
    }

    return new JsonResponse(['success' => FALSE, 'error' => 'No applied WebP optimisation found'], 404);
  }

  public function unapplyTitleMultiple(Request $request): JsonResponse {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['items']) || !is_array($data['items'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing items array'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();
    $results = [];

    foreach ($data['items'] as $item) {
      if (empty($item['idPage'])) {
        $results[] = ['idPage' => $item['idPage'] ?? 'unknown', 'success' => FALSE];
        continue;
      }

      $applied = $this->database->select('capston_optimisations_meta', 'om')
        ->fields('om')
        ->condition('shop_domain', $shopDomain)
        ->condition('id_page', $item['idPage'])
        ->condition('meta_type', 'title')
        ->condition('statut', 'applied')
        ->orderBy('date_appliquee', 'DESC')
        ->range(0, 1)
        ->execute()
        ->fetch();

      if ($applied) {
        $original = isset($applied->ancienne_valeur) ? $applied->ancienne_valeur : '';
        try {
          $this->optimisationService->applyMetaToDrupal($applied->id_page, $applied->meta_type, $original);
        } catch (\Exception $e) {}
        $this->database->update('capston_optimisations_meta')
          ->fields(['statut' => 'generated', 'date_appliquee' => NULL])
          ->condition('id', $applied->id)
          ->execute();
        $results[] = ['idPage' => $item['idPage'], 'success' => TRUE];
      } else {
        $results[] = ['idPage' => $item['idPage'], 'success' => FALSE];
      }
    }

    return new JsonResponse(['success' => TRUE, 'results' => $results]);
  }

  public function unapplyDescriptionMultiple(Request $request): JsonResponse {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['items']) || !is_array($data['items'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing items array'], 400);
    }
    
    $shopDomain = $this->optimisationService->getShopDomain();
    $results = [];
    
    foreach ($data['items'] as $item) {
      if (empty($item['idPage'])) {
        $results[] = ['idPage' => $item['idPage'] ?? 'unknown', 'success' => FALSE];
        continue;
      }
      
      $applied = $this->database->select('capston_optimisations_meta', 'om')
        ->fields('om')
        ->condition('shop_domain', $shopDomain)
        ->condition('id_page', $item['idPage'])
        ->condition('meta_type', 'description')
        ->condition('statut', 'applied')
        ->orderBy('date_appliquee', 'DESC')
        ->range(0, 1)
        ->execute()
        ->fetch();
      
      if ($applied) {
        $original = isset($applied->ancienne_valeur) ? $applied->ancienne_valeur : '';
        try {
          $this->optimisationService->applyMetaToDrupal($applied->id_page, $applied->meta_type, $original);
        } catch (\Exception $e) {}
        $this->database->update('capston_optimisations_meta')
          ->fields(['statut' => 'generated', 'date_appliquee' => NULL])
          ->condition('id', $applied->id)
          ->execute();
        $results[] = ['idPage' => $item['idPage'], 'success' => TRUE];
      } else {
        $results[] = ['idPage' => $item['idPage'], 'success' => FALSE];
      }
    }
    
    return new JsonResponse(['success' => TRUE, 'results' => $results]);
  }

  public function unapplyKeywordMultiple(Request $request): JsonResponse {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['items']) || !is_array($data['items'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing items array'], 400);
    }
    
    $shopDomain = $this->optimisationService->getShopDomain();
    $results = [];
    
    foreach ($data['items'] as $item) {
      if (empty($item['idPage'])) {
        $results[] = ['idPage' => $item['idPage'] ?? 'unknown', 'success' => FALSE];
        continue;
      }
      
      $applied = $this->database->select('capston_optimisations_meta', 'om')
        ->fields('om')
        ->condition('shop_domain', $shopDomain)
        ->condition('id_page', $item['idPage'])
        ->condition('meta_type', 'keyword')
        ->condition('statut', 'applied')
        ->orderBy('date_appliquee', 'DESC')
        ->range(0, 1)
        ->execute()
        ->fetch();
      
      if ($applied) {
        $original = isset($applied->ancienne_valeur) ? $applied->ancienne_valeur : '';
        try {
          $this->optimisationService->applyMetaToDrupal($applied->id_page, $applied->meta_type, $original);
        } catch (\Exception $e) {}
        $this->database->update('capston_optimisations_meta')
          ->fields(['statut' => 'generated', 'date_appliquee' => NULL])
          ->condition('id', $applied->id)
          ->execute();
        $results[] = ['idPage' => $item['idPage'], 'success' => TRUE];
      } else {
        $results[] = ['idPage' => $item['idPage'], 'success' => FALSE];
      }
    }
    
    return new JsonResponse(['success' => TRUE, 'results' => $results]);
  }

  public function unapplyAltMultiple(Request $request): JsonResponse {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['items']) || !is_array($data['items'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing items array'], 400);
    }
    
    $shopDomain = $this->optimisationService->getShopDomain();
    $results = [];
    
    foreach ($data['items'] as $item) {
      if (empty($item['idImage'])) {
        $results[] = ['idImage' => $item['idImage'] ?? 'unknown', 'success' => FALSE];
        continue;
      }
      
      $applied = $this->database->select('capston_optimisations_images', 'oi')
        ->fields('oi')
        ->condition('shop_domain', $shopDomain)
        ->condition('id_image', $item['idImage'])
        ->condition('statut_alt', 'applied')
        ->orderBy('date_appliquee_alt', 'DESC')
        ->range(0, 1)
        ->execute()
        ->fetch();
      
      if ($applied) {
        $originalAlt = isset($applied->ancien_alt) ? $applied->ancien_alt : '';
        try {
          $this->optimisationService->applyAltToDrupal($applied->id_image, $originalAlt);
        } catch (\Exception $e) {}
        $this->database->update('capston_optimisations_images')
          ->fields(['statut_alt' => 'generated', 'date_appliquee_alt' => NULL])
          ->condition('id', $applied->id)
          ->execute();
        $results[] = ['idImage' => $item['idImage'], 'success' => TRUE];
      } else {
        $results[] = ['idImage' => $item['idImage'], 'success' => FALSE];
      }
    }
    
    return new JsonResponse(['success' => TRUE, 'results' => $results]);
  }

  public function unapplyWebpMultiple(Request $request): JsonResponse {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['items']) || !is_array($data['items'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing items array'], 400);
    }
    
    $results = [];
    foreach ($data['items'] as $item) {
      if (empty($item['idImage'])) {
        $results[] = ['idImage' => $item['idImage'] ?? 'unknown', 'success' => FALSE];
        continue;
      }
      
      $subRequest = new Request([], [], [], [], [], [], json_encode(['idImage' => $item['idImage']]));
      $response = $this->unapplyWebp($subRequest);
      $responseData = json_decode($response->getContent(), TRUE);
      $results[] = [
        'idImage' => $item['idImage'],
        'success' => $responseData['success'] ?? FALSE
      ];
    }
    
    return new JsonResponse(['success' => TRUE, 'results' => $results]);
  }

}