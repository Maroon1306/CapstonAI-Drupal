<?php

namespace Drupal\capston\Controller;

use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\File\FileUrlGeneratorInterface;
use Drupal\Core\State\StateInterface;
use Drupal\Core\Database\Connection;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Drupal\Component\Serialization\Json;
use Drupal\Core\File\FileExists;
use Drupal\Core\File\FileSystemInterface;

class ApiController extends ControllerBase
{
  protected $entityTypeManager;
  protected $fileUrlGenerator;
  protected $state;
  protected $database;
  protected $optimisationService;

  public function __construct(
    EntityTypeManagerInterface $entity_type_manager,
    FileUrlGeneratorInterface $file_url_generator,
    StateInterface $state,
    Connection $database,
    $optimisation_service
  ) {
    $this->entityTypeManager = $entity_type_manager;
    $this->fileUrlGenerator = $file_url_generator;
    $this->state = $state;
    $this->database = $database;
    $this->optimisationService = $optimisation_service;
  }

  public static function create(ContainerInterface $container)
  {
    return new static(
      $container->get('entity_type.manager'),
      $container->get('file_url_generator'),
      $container->get('state'),
      $container->get('database'),
      $container->get('capston.optimisation_service')
    );
  }

  private function countNodes(string $type = ''): int
  {
    $query = $this->entityTypeManager->getStorage('node')->getQuery()
      ->accessCheck(FALSE)
      ->condition('status', 1)
      ->count();
    if ($type) {
      $query->condition('type', $type);
    }
    return (int) $query->execute();
  }

  private function countImages(): int
  {
    $query = $this->entityTypeManager->getStorage('file')->getQuery()
      ->accessCheck(FALSE)
      ->condition('status', 1)
      ->condition('filemime', 'image/%', 'LIKE')
      ->count();
    return (int) $query->execute();
  }

  private function getMetaValue($node, $key, $default = '')
  {
    if ($node->hasField('field_meta_tags') && !$node->get('field_meta_tags')->isEmpty()) {
      $metatagValue = $node->get('field_meta_tags')->getValue();
      if (!empty($metatagValue[0]['value'])) {
        $raw = $metatagValue[0]['value'];
        $metatags = $this->decodeMetaValue($raw);
        return $metatags[$key] ?? $default;
      }
    }
    $candidates = ($key === 'description')
      ? ['field_meta_description', 'field_description', 'field_seo_description']
      : ['field_meta_keywords', 'field_keywords', 'field_seo_keywords'];
    foreach ($candidates as $candidate) {
      if ($node->hasField($candidate) && !$node->get($candidate)->isEmpty()) {
        return $node->get($candidate)->value;
      }
    }
    $search = ($key === 'description') ? 'description' : 'keyword';
    $fields = $node->getFieldDefinitions();
    foreach ($fields as $fieldName => $fieldDef) {
      if (in_array($fieldDef->getType(), ['text_long', 'string_long', 'text']) && strpos(strtolower($fieldName), $search) !== false) {
        $value = $node->get($fieldName)->value;
        if (!empty($value)) return $value;
      }
    }
    return $default;
  }

  private function decodeMetaValue($raw): array
  {
    if ($raw === null || $raw === '') return [];
    try {
      $json = Json::decode($raw);
      if (is_array($json)) return $json;
    } catch (\Exception $e) {}
    $un = @unserialize($raw);
    if (is_array($un)) return $un;
    return [];
  }

  private function findMetaFieldOnNode($node, string $type): ?string
  {
    if ($node->hasField('field_meta_tags')) return 'field_meta_tags';
    $candidates = $type === 'description'
      ? ['field_meta_description', 'field_description', 'field_seo_description']
      : ['field_meta_keywords', 'field_keywords', 'field_seo_keywords'];
    foreach ($candidates as $candidate) {
      if ($node->hasField($candidate)) return $candidate;
    }
    $fields = $node->getFieldDefinitions();
    $search = $type === 'description' ? 'description' : 'keyword';
    foreach ($fields as $fieldName => $fieldDef) {
      if (in_array($fieldDef->getType(), ['text_long', 'string_long', 'text']) && strpos(strtolower($fieldName), $search) !== false) {
        return $fieldName;
      }
    }
    return null;
  }

  private function doApplyMeta(int $id_page, string $field, string $value): array
  {
    $node = $this->entityTypeManager->getStorage('node')->load($id_page);
    if (!$node) {
      return ['error' => 'Node not found', 'code' => 404];
    }

    switch ($field) {
      case 'title':
        $node->setTitle($value);
        break;

      case 'description':
        $fieldName = $this->findMetaFieldOnNode($node, 'description');
        if (!$fieldName) return ['error' => 'No description field found', 'code' => 400];

        if ($fieldName === 'field_meta_tags') {
          $metaValue = $node->get($fieldName)->getValue();
          $metatags = !empty($metaValue[0]['value']) ? @unserialize($metaValue[0]['value']) : [];
          if (!is_array($metatags)) $metatags = [];
          $metatags['description'] = $value;
          $node->set($fieldName, [['value' => serialize($metatags)]]);
        } else {
          $node->set($fieldName, $value);
        }
        break;

      case 'keyword':
      case 'keywords':
        $firstKeyword = strtok($value, ',');
        $keyword = trim($firstKeyword);
        $fieldName = $this->findMetaFieldOnNode($node, 'keywords');
        if (!$fieldName) return ['error' => 'No keywords field found', 'code' => 400];

        if ($fieldName === 'field_meta_tags') {
          $metaValue = $node->get($fieldName)->getValue();
          $metatags = !empty($metaValue[0]['value']) ? @unserialize($metaValue[0]['value']) : [];
          if (!is_array($metatags)) $metatags = [];
          $metatags['keywords'] = $keyword;
          $node->set($fieldName, [['value' => serialize($metatags)]]);
        } else {
          $node->set($fieldName, $keyword);
        }
        break;

      default:
        return ['error' => 'Invalid field', 'code' => 400];
    }

    $node->save();
    return ['status' => 'ok', 'idPage' => $id_page, 'field' => $field];
  }

  public function stats(): JsonResponse
  {
    return new JsonResponse([
      'totalContent' => $this->countNodes('article') + $this->countNodes('page'),
      'totalPosts' => $this->countNodes('article'),
      'totalPages' => $this->countNodes('page'),
      'totalImages' => $this->countImages(),
      'totalJpgImages' => 0,
    ]);
  }

  public function count(): JsonResponse
  {
    $shopDomain = $this->optimisationService->getShopDomain();

    $titleCount = $this->database->select('capston_optimisations_meta', 'om')
      ->condition('shop_domain', $shopDomain)
      ->condition('meta_type', 'title')
      ->condition('statut', 'applied')
      ->countQuery()
      ->execute()
      ->fetchField();

    $descCount = $this->database->select('capston_optimisations_meta', 'om')
      ->condition('shop_domain', $shopDomain)
      ->condition('meta_type', 'description')
      ->condition('statut', 'applied')
      ->countQuery()
      ->execute()
      ->fetchField();

    $keywordCount = $this->database->select('capston_optimisations_meta', 'om')
      ->condition('shop_domain', $shopDomain)
      ->condition('meta_type', 'keyword')
      ->condition('statut', 'applied')
      ->countQuery()
      ->execute()
      ->fetchField();

    $altCount = $this->database->select('capston_optimisations_images', 'oi')
      ->condition('shop_domain', $shopDomain)
      ->condition('statut_alt', 'applied')
      ->countQuery()
      ->execute()
      ->fetchField();

    $webpCount = $this->database->select('capston_optimisations_images', 'oi')
      ->condition('shop_domain', $shopDomain)
      ->condition('statut_webp', 'applied')
      ->countQuery()
      ->execute()
      ->fetchField();

    $nodes = $this->entityTypeManager->getStorage('node')->getQuery()
      ->accessCheck(FALSE)
      ->condition('status', 1)
      ->count()
      ->execute();

    $files = $this->entityTypeManager->getStorage('file')->getQuery()
      ->accessCheck(FALSE)
      ->condition('filemime', 'image/%', 'LIKE')
      ->condition('status', 1)
      ->count()
      ->execute();

    return new JsonResponse([
      'totalNodes' => (int) $nodes,
      'totalImages' => (int) $files,
      'metaTitle' => (int) $titleCount,
      'metaDescription' => (int) $descCount,
      'metaKeyword' => (int) $keywordCount,
      'altImages' => (int) $altCount,
      'webpConversions' => (int) $webpCount,
    ]);
  }

  public function nodes(Request $request): JsonResponse
  {
    $offset = (int) $request->query->get('offset', 0);
    $limit = min((int) $request->query->get('limit', 10), 50);

    $node_storage = $this->entityTypeManager->getStorage('node');
    $nids = $node_storage->getQuery()
      ->accessCheck(FALSE)
      ->condition('status', 1)
      ->sort('nid', 'ASC')
      ->range($offset, $limit)
      ->execute();

    $nodes = $node_storage->loadMultiple($nids);
    $items = [];

    foreach ($nodes as $node) {
      $url = $node->toUrl()->setAbsolute()->toString();
      $items[] = [
        'id' => 'n' . $node->id(),
        'idPage' => (int) $node->id(),
        'urlPage' => $url,
        'title' => $node->getTitle(),
        'description' => $this->getMetaValue($node, 'description'),
        'keywords' => $this->getMetaValue($node, 'keywords'),
      ];
    }

    return new JsonResponse($items);
  }

  public function images(Request $request): JsonResponse
  {
    $offset = (int) $request->query->get('offset', 0);
    $limit = min((int) $request->query->get('limit', 5), 50);

    $file_storage = $this->entityTypeManager->getStorage('file');
    $fids = $file_storage->getQuery()
      ->accessCheck(FALSE)
      ->condition('filemime', 'image/%', 'LIKE')
      ->condition('status', 1)
      ->sort('fid', 'ASC')
      ->range($offset, $limit)
      ->execute();

    $files = $file_storage->loadMultiple($fids);
    $items = [];

    foreach ($files as $file) {
      $uri = $file->getFileUri();
      $url = $this->fileUrlGenerator->generateAbsoluteString($uri);

      $items[] = [
        'id' => 'i' . $file->id(),
        'idPage' => 0,
        'idImage' => (int) $file->id(),
        'urlPage' => '',
        'imageUrl' => $url,
        'altText' => $file->get('filename')->value,
        'fileSize' => (int) $file->getSize(),
      ];
    }

    return new JsonResponse($items);
  }

  public function titles(): JsonResponse
  {
    $shopDomain = $this->optimisationService->getShopDomain();

    $optimisations = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('meta_type', 'title')
      ->orderBy('date_creation', 'DESC')
      ->execute()
      ->fetchAll();

    $optMap = [];
    foreach ($optimisations as $opt) {
      if (!isset($optMap[$opt->id_page])) {
        $optMap[$opt->id_page] = [
          'suggestion' => $opt->nouvelle_valeur,
          'status' => $opt->statut
        ];
      }
    }

    $node_storage = $this->entityTypeManager->getStorage('node');
    $nodes = $node_storage->loadMultiple();
    $items = [];

    foreach ($nodes as $node) {
      if (!$node->isPublished()) continue;

      $pageId = (string) $node->id();
      $opt = $optMap[$pageId] ?? null;

      if ($opt && $opt['status'] === 'applied') {
        $frontendStatus = 'Applied';
      } elseif ($opt && $opt['status'] === 'generated') {
        $frontendStatus = 'Boosted';
      } elseif ($opt && $opt['status'] === 'pending') {
        $frontendStatus = 'Pending';
      } else {
        $frontendStatus = 'NotBoosted';
      }

      $items[] = [
        'id' => 't' . $node->id(),
        'idPage' => (int) $node->id(),
        'urlPage' => $node->toUrl()->setAbsolute()->toString(),
        'oldTitle' => $node->getTitle(),
        'newTitle' => $opt['suggestion'] ?? '',
        'status' => $frontendStatus,
      ];
    }

    return new JsonResponse(array_values($items));
  }

  public function descriptions(): JsonResponse
  {
    $shopDomain = $this->optimisationService->getShopDomain();

    $optimisations = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('meta_type', 'description')
      ->execute()
      ->fetchAll();

    $optMap = [];
    foreach ($optimisations as $opt) {
      $optMap[$opt->id_page] = [
        'suggestion' => $opt->nouvelle_valeur,
        'status' => $opt->statut
      ];
    }

    $node_storage = $this->entityTypeManager->getStorage('node');
    $nodes = $node_storage->loadMultiple();
    $items = [];

    foreach ($nodes as $node) {
      if (!$node->isPublished()) continue;

      $pageId = (string) $node->id();
      $opt = $optMap[$pageId] ?? null;

      if ($opt && $opt['status'] === 'applied') {
        $frontendStatus = 'Applied';
      } elseif ($opt && $opt['status'] === 'generated') {
        $frontendStatus = 'Boosted';
      } elseif ($opt && $opt['status'] === 'pending') {
        $frontendStatus = 'Pending';
      } else {
        $frontendStatus = 'NotBoosted';
      }

      $currentDesc = $this->getMetaValue($node, 'description');

      $items[] = [
        'id' => 'd' . $node->id(),
        'idPage' => (int) $node->id(),
        'urlPage' => $node->toUrl()->setAbsolute()->toString(),
        'oldDescription' => $currentDesc,
        'newDescription' => $opt['suggestion'] ?? '',
        'status' => $frontendStatus,
      ];
    }

    return new JsonResponse(array_values($items));
  }

  public function keywords(): JsonResponse
  {
    $shopDomain = $this->optimisationService->getShopDomain();

    $optimisations = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('meta_type', 'keyword')
      ->orderBy('date_creation', 'DESC')
      ->execute()
      ->fetchAll();

    $optMap = [];
    foreach ($optimisations as $opt) {
      if (!isset($optMap[$opt->id_page])) {
        $optMap[$opt->id_page] = [
          'suggestion' => $opt->nouvelle_valeur,
          'status' => $opt->statut
        ];
      }
    }

    $node_storage = $this->entityTypeManager->getStorage('node');
    $nodes = $node_storage->loadMultiple();
    $items = [];

    foreach ($nodes as $node) {
      if (!$node->isPublished()) continue;

      $pageId = (string) $node->id();
      $opt = $optMap[$pageId] ?? null;

      if ($opt && $opt['status'] === 'applied') {
        $frontendStatus = 'Applied';
      } elseif ($opt && $opt['status'] === 'generated') {
        $frontendStatus = 'Boosted';
      } elseif ($opt && $opt['status'] === 'pending') {
        $frontendStatus = 'Pending';
      } else {
        $frontendStatus = 'NotBoosted';
      }

      $currentKeywords = $this->getMetaValue($node, 'keywords');

      $items[] = [
        'id' => 'k' . $node->id(),
        'idPage' => (int) $node->id(),
        'urlPage' => $node->toUrl()->setAbsolute()->toString(),
        'oldKeyword' => $currentKeywords,
        'newKeyword' => $opt['suggestion'] ?? '',
        'status' => $frontendStatus,
      ];
    }

    return new JsonResponse(array_values($items));
  }

  public function altImages(): JsonResponse
  {
    $shopDomain = $this->optimisationService->getShopDomain();

    $optimisations = $this->database->select('capston_optimisations_images', 'oi')
      ->fields('oi')
      ->condition('shop_domain', $shopDomain)
      ->execute()
      ->fetchAll();

    $optMap = [];
    foreach ($optimisations as $opt) {
      $optMap[$opt->id_image] = [
        'suggestion' => $opt->nouvel_alt,
        'status' => $opt->statut_alt
      ];
    }

    $file_storage = $this->entityTypeManager->getStorage('file');
    $files = $file_storage->loadMultiple();
    $items = [];

    foreach ($files as $file) {
      if (strpos($file->getMimeType(), 'image/') !== 0) continue;

      $imageId = (string) $file->id();
      $opt = $optMap[$imageId] ?? null;

      if ($opt && $opt['status'] === 'applied') {
        $frontendStatus = 'Applied';
      } elseif ($opt && $opt['status'] === 'generated') {
        $frontendStatus = 'Boosted';
      } else {
        $frontendStatus = 'NotBoosted';
      }

      $items[] = [
        'id' => 'a' . $file->id(),
        'idPage' => 0,
        'urlPage' => '',
        'imageUrl' => $this->fileUrlGenerator->generateAbsoluteString($file->getFileUri()),
        'oldAltImage' => $file->getFilename(),
        'newAltImage' => $opt['suggestion'] ?? '',
        'status' => $frontendStatus,
      ];
    }

    return new JsonResponse(array_values($items));
  }

  public function convertedImages(): JsonResponse
  {
    $shopDomain = $this->optimisationService->getShopDomain();

    $optimisations = $this->database->select('capston_optimisations_images', 'oi')
      ->fields('oi')
      ->condition('shop_domain', $shopDomain)
      ->orderBy('date_creation', 'DESC')
      ->execute()
      ->fetchAll();

    $optMap = [];
    foreach ($optimisations as $opt) {
      if (!isset($optMap[$opt->id_image])) {
        $optMap[$opt->id_image] = [
          'webp_url' => $opt->new_webp_url,
          'status' => $opt->statut_webp
        ];
      }
    }

    $file_storage = $this->entityTypeManager->getStorage('file');
    $files = $file_storage->loadMultiple();
    $items = [];

    foreach ($files as $file) {
      if (strpos($file->getMimeType(), 'image/') !== 0) continue;

      $imageId = (string) $file->id();
      $opt = $optMap[$imageId] ?? null;

      if ($opt && $opt['status'] === 'applied') {
        $frontendStatus = 'Applied';
      } elseif ($opt && $opt['status'] === 'generated') {
        $frontendStatus = 'Boosted';
      } else {
        $frontendStatus = 'NotBoosted';
      }

      $items[] = [
        'id' => 'w' . $file->id(),
        'idPage' => 0,
        'urlPage' => '',
        'oldPath' => $this->fileUrlGenerator->generateAbsoluteString($file->getFileUri()),
        'newPath' => $opt['webp_url'] ?? '',
        'originalSize' => (int) $file->getSize(),
        'compressedSize' => null,
        'status' => $frontendStatus,
      ];
    }

    return new JsonResponse(array_values($items));
  }

  public function applyMeta(Request $request): JsonResponse
  {
    $data = json_decode($request->getContent(), TRUE);
    if (!$data || empty($data['idPage']) || empty($data['field']) || !isset($data['value'])) {
      return new JsonResponse(['error' => 'Missing required fields'], 400);
    }

    $result = $this->doApplyMeta((int) $data['idPage'], $data['field'], $data['value']);

    if (isset($result['status']) && $result['status'] === 'ok') {
      $shopDomain = $this->optimisationService->getShopDomain();
      $this->database->update('capston_optimisations_meta')
        ->fields(['statut' => 'applied', 'date_appliquee' => time()])
        ->condition('shop_domain', $shopDomain)
        ->condition('id_page', $data['idPage'])
        ->condition('meta_type', $data['field'])
        ->execute();
    }

    return new JsonResponse($result, $result['code'] ?? 200);
  }

  public function unapplyMeta(Request $request): JsonResponse {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage']) || empty($data['metaType'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing required fields: idPage and metaType'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();

    $applied = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_page', $data['idPage'])
      ->condition('meta_type', $data['metaType'])
      ->condition('statut', 'applied')
      ->orderBy('date_appliquee', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($applied) {
      $original = isset($applied->ancienne_valeur) ? $applied->ancienne_valeur : '';

      // Try to inject the original value (may be empty). Ignore apply errors but still restore DB state.
      try {
        $this->optimisationService->applyMetaToDrupal($applied->id_page, $applied->meta_type, $original);
      } catch (\Exception $e) {
        // silent
      }

      // Return item to 'generated' so UI shows Boosted + suggestion (not NotBoosted).
      $this->database->update('capston_optimisations_meta')
        ->fields(['statut' => 'generated', 'date_appliquee' => NULL])
        ->condition('id', $applied->id)
        ->execute();

      return new JsonResponse(['success' => TRUE, 'message' => 'Meta unapply: original injected (or empty) and status set to generated']);
    }

    return new JsonResponse(['success' => FALSE, 'error' => 'No applied optimisation found'], 404);
  }

  public function applyAlt(Request $request): JsonResponse
  {
    $data = json_decode($request->getContent(), TRUE);

    if (!$data || empty($data['idImage']) || !isset($data['value'])) {
      return new JsonResponse(['error' => 'Missing required fields: idImage and value'], 400);
    }

    $success = $this->optimisationService->applyAltToDrupal($data['idImage'], $data['value']);
    
    if ($success) {
      $shopDomain = $this->optimisationService->getShopDomain();
      $this->database->update('capston_optimisations_images')
        ->fields(['statut_alt' => 'applied', 'date_appliquee_alt' => time()])
        ->condition('shop_domain', $shopDomain)
        ->condition('id_image', $data['idImage'])
        ->execute();
      
      return new JsonResponse(['status' => 'ok', 'idImage' => $data['idImage']]);
    }

    return new JsonResponse(['error' => 'Failed to apply ALT'], 500);
  }

  public function unapplyAlt(Request $request): JsonResponse {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idImage'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing required field: idImage'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();

    $applied = $this->database->select('capston_optimisations_images', 'oi')
      ->fields('oi')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_image', $data['idImage'])
      ->condition('statut_alt', 'applied')
      ->orderBy('date_appliquee_alt', 'DESC')
      ->range(0,1)
      ->execute()
      ->fetch();

    if ($applied) {
      $originalAlt = isset($applied->ancien_alt) ? $applied->ancien_alt : '';

      try {
        $this->optimisationService->applyAltToDrupal($applied->id_image, $originalAlt);
      } catch (\Exception $e) {
        // silent
      }

      $this->database->update('capston_optimisations_images')
        ->fields(['statut_alt' => 'generated', 'date_appliquee_alt' => NULL])
        ->condition('id', $applied->id)
        ->execute();

      return new JsonResponse(['success' => TRUE, 'message' => 'ALT unapply: original injected (or empty) and status set to generated']);
    }

    return new JsonResponse(['success' => FALSE, 'error' => 'No applied ALT found'], 404);
  }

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
      ->condition('statut', 'generated')
      ->orderBy('date_creation', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($optimisation) {
      $success = $this->optimisationService->applyMetaToDrupal($optimisation->id_page, $optimisation->meta_type, $data['value']);
      if ($success) {
        $this->optimisationService->updateMetaStatus($optimisation->id, 'applied');
        return new JsonResponse(['success' => TRUE, 'message' => 'Title applied']);
      }
      return new JsonResponse(['success' => FALSE, 'error' => 'Failed to apply'], 500);
    }

    return new JsonResponse(['success' => FALSE, 'error' => 'No pending optimisation found'], 404);
  }

  public function unapplyTitle(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing idPage'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();

    $optimisation = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_page', $data['idPage'])
      ->condition('meta_type', 'title')
      ->condition('statut', 'applied')
      ->orderBy('date_appliquee', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($optimisation && $optimisation->ancienne_valeur) {
      $success = $this->optimisationService->applyMetaToDrupal($optimisation->id_page, $optimisation->meta_type, $optimisation->ancienne_valeur);
      if ($success) {
        $this->optimisationService->updateMetaStatus($optimisation->id, 'restored');
        return new JsonResponse(['success' => TRUE, 'message' => 'Title restored']);
      }
    }

    return new JsonResponse(['success' => FALSE, 'error' => 'No applied title found'], 404);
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
      ->condition('statut', 'generated')
      ->orderBy('date_creation', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($optimisation) {
      $success = $this->optimisationService->applyMetaToDrupal($optimisation->id_page, $optimisation->meta_type, $data['value']);
      if ($success) {
        $this->optimisationService->updateMetaStatus($optimisation->id, 'applied');
        return new JsonResponse(['success' => TRUE, 'message' => 'Description applied']);
      }
      return new JsonResponse(['success' => FALSE, 'error' => 'Failed to apply'], 500);
    }

    return new JsonResponse(['success' => FALSE, 'error' => 'No pending optimisation found'], 404);
  }

  public function unapplyDescription(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing idPage'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();

    $optimisation = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_page', $data['idPage'])
      ->condition('meta_type', 'description')
      ->condition('statut', 'applied')
      ->orderBy('date_appliquee', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($optimisation && $optimisation->ancienne_valeur) {
      $success = $this->optimisationService->applyMetaToDrupal($optimisation->id_page, $optimisation->meta_type, $optimisation->ancienne_valeur);
      if ($success) {
        $this->optimisationService->updateMetaStatus($optimisation->id, 'restored');
        return new JsonResponse(['success' => TRUE, 'message' => 'Description restored']);
      }
    }

    return new JsonResponse(['success' => FALSE, 'error' => 'No applied description found'], 404);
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
      ->condition('statut', 'generated')
      ->orderBy('date_creation', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($optimisation) {
      $success = $this->optimisationService->applyMetaToDrupal($optimisation->id_page, $optimisation->meta_type, $data['value']);
      if ($success) {
        $this->optimisationService->updateMetaStatus($optimisation->id, 'applied');
        return new JsonResponse(['success' => TRUE, 'message' => 'Keywords applied']);
      }
      return new JsonResponse(['success' => FALSE, 'error' => 'Failed to apply'], 500);
    }

    return new JsonResponse(['success' => FALSE, 'error' => 'No pending optimisation found'], 404);
  }

  public function unapplyKeyword(Request $request) {
    $data = json_decode($request->getContent(), TRUE);
    if (empty($data['idPage'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing idPage'], 400);
    }

    $shopDomain = $this->optimisationService->getShopDomain();

    $optimisation = $this->database->select('capston_optimisations_meta', 'om')
      ->fields('om')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_page', $data['idPage'])
      ->condition('meta_type', 'keyword')
      ->condition('statut', 'applied')
      ->orderBy('date_appliquee', 'DESC')
      ->range(0, 1)
      ->execute()
      ->fetch();

    if ($optimisation && $optimisation->ancienne_valeur) {
      $success = $this->optimisationService->applyMetaToDrupal($optimisation->id_page, $optimisation->meta_type, $optimisation->ancienne_valeur);
      if ($success) {
        $this->optimisationService->updateMetaStatus($optimisation->id, 'restored');
        return new JsonResponse(['success' => TRUE, 'message' => 'Keywords restored']);
      }
    }

    return new JsonResponse(['success' => FALSE, 'error' => 'No applied keywords found'], 404);
  }

  // ==================== APPLY WEBP ====================
  public function applyWebp(Request $request) {
    $data = json_decode($request->getContent(), TRUE);

    if (empty($data['idImage']) || empty($data['webpUrl'])) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Missing required fields'], 400);
    }

    $file_storage = $this->entityTypeManager->getStorage('file');
    $originalFile = $file_storage->load($data['idImage']);
    if (!$originalFile) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Original file not found'], 404);
    }

    $webpUrl = trim((string) ($data['webpUrl'] ?? ''));
    $api_base = getenv('CAPSTON_API_URL') ?: 'https://plugins.capstn.dev';
    if (strpos($webpUrl, '//') === 0) {
      $webpUrl = 'https:' . $webpUrl;
    }
    $parsed = @parse_url($webpUrl);
    if (empty($parsed['scheme']) || empty($parsed['host'])) {
      $path = ltrim($parsed['path'] ?? $webpUrl, '/');
      $webpUrl = rtrim($api_base, '/') . '/' . $path;
    }

    // Télécharger le WebP
    try {
      $http_client = \Drupal::httpClient();
      $response = $http_client->get($webpUrl, ['timeout' => 30]);
      $webpContent = $response->getBody()->getContents();
    } catch (\Exception $e) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Failed to download WebP'], 500);
    }

    $originalUri = $originalFile->getFileUri();
    $file_system = \Drupal::service('file_system');
    
    // Sauvegarder l'original dans private
    $private_path = 'private://capston_originals/';
    $file_system->prepareDirectory($private_path, FileSystemInterface::CREATE_DIRECTORY | FileSystemInterface::MODIFY_PERMISSIONS);
    $backupUri = $private_path . basename($originalUri);
    $file_repository = \Drupal::service('file.repository');
    $originalContent = file_get_contents($file_system->realpath($originalUri));
    $file_repository->writeData($originalContent, $backupUri, FileExists::Replace);
    
    // Remplacer l'original par le WebP
    try {
      $webpFile = $file_repository->writeData($webpContent, $originalUri, FileExists::Replace);
      $webpFile->setMimeType('image/webp');
      $webpFile->setFilename(preg_replace('/\.(jpe?g|png|gif)$/i', '.webp', $webpFile->getFilename()));
      $webpFile->setPermanent();
      $webpFile->save();
    } catch (\Exception $e) {
      return new JsonResponse(['success' => FALSE, 'error' => 'Failed to save WebP'], 500);
    }

    // Mettre à jour la base de données
    $shopDomain = $this->optimisationService->getShopDomain();
    $existing = $this->database->select('capston_optimisations_images', 'oi')
      ->fields('oi')
      ->condition('shop_domain', $shopDomain)
      ->condition('id_image', $originalFile->id())
      ->execute()
      ->fetch();
    
    if ($existing) {
      $this->database->update('capston_optimisations_images')
        ->fields([
          'new_webp_url' => $this->fileUrlGenerator->generateAbsoluteString($webpFile->getFileUri()),
          'ancienne_image_url' => $backupUri,
          'statut_webp' => 'applied',
          'date_appliquee_webp' => time(),
        ])
        ->condition('id', $existing->id)
        ->execute();
    } else {
      $this->database->insert('capston_optimisations_images')
        ->fields([
          'plugin_id' => $this->optimisationService->getPluginId(),
          'shop_domain' => $shopDomain,
          'id_page' => $data['idPage'] ?? 0,
          'id_image' => $originalFile->id(),
          'image_url' => $this->fileUrlGenerator->generateAbsoluteString($originalUri),
          'ancienne_image_url' => $backupUri,
          'new_webp_url' => $this->fileUrlGenerator->generateAbsoluteString($webpFile->getFileUri()),
          'statut' => 'generated',
          'statut_webp' => 'applied',
          'date_creation' => time(),
          'date_appliquee_webp' => time(),
        ])
        ->execute();
    }

    return new JsonResponse(['success' => TRUE, 'newImageId' => $webpFile->id()]);
  }

  // ==================== UNAPPLY WEBP ====================
  public function unapplyWebp(Request $request): JsonResponse
  {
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
      ->range(0,1)
      ->execute()
      ->fetch();

    if ($applied) {
      $backupUri = isset($applied->ancienne_image_url) ? $applied->ancienne_image_url : NULL;
      if ($backupUri) {
        try {
          if (method_exists($this->optimisationService, 'restoreOriginalImageFromBackup')) {
            $this->optimisationService->restoreOriginalImageFromBackup($data['idImage'], $backupUri);
          }
        } catch (\Exception $e) {
          // silent
        }
      }

      // Always return to generated so suggestion remains visible (not NotBoosted).
      $this->database->update('capston_optimisations_images')
        ->fields(['statut_webp' => 'generated', 'date_appliquee_webp' => NULL])
        ->condition('id', $applied->id)
        ->execute();

      return new JsonResponse(['success' => TRUE, 'message' => 'WebP unapply: restored (if backup) and status set to generated']);
    }

    return new JsonResponse(['success' => FALSE, 'error' => 'No applied WebP optimisation found'], 404);
  }

  public function applyBatch(Request $request): JsonResponse
  {
    $data = json_decode($request->getContent(), TRUE);
    if (!$data || empty($data['items']) || !is_array($data['items'])) {
      return new JsonResponse(['error' => 'Missing required field: items (array)'], 400);
    }

    $results = [];
    foreach ($data['items'] as $item) {
      if (empty($item['idPage']) || empty($item['field']) || !isset($item['value'])) {
        $results[] = ['error' => 'Missing required fields in item'];
        continue;
      }
      $results[] = $this->doApplyMeta((int) $item['idPage'], $item['field'], $item['value']);
    }

    return new JsonResponse(['status' => 'ok', 'results' => $results]);
  }
}