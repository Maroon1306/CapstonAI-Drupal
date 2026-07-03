<?php

namespace Drupal\capston\Controller;

use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\File\FileUrlGeneratorInterface;
use Drupal\capston\Service\OptimisationService;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

class DashboardController extends ControllerBase {

  protected $optimisationService;
  protected $entityTypeManager;
  protected $fileUrlGenerator;

  public function __construct(
    OptimisationService $optimisationService,
    EntityTypeManagerInterface $entity_type_manager,
    FileUrlGeneratorInterface $file_url_generator
  ) {
    $this->optimisationService = $optimisationService;
    $this->entityTypeManager = $entity_type_manager;
    $this->fileUrlGenerator = $file_url_generator;
  }

  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('capston.optimisation_service'),
      $container->get('entity_type.manager'),
      $container->get('file_url_generator')
    );
  }

  /**
   * Boost de masse pour le Dashboard
   * POST /admin/capston/api/batch-boost
   */
  public function batchBoost(Request $request): JsonResponse {
    $data = json_decode($request->getContent(), TRUE);
    
    // Récupérer tous les nœuds
    $node_storage = $this->entityTypeManager->getStorage('node');
    $nids = $node_storage->getQuery()
      ->accessCheck(FALSE)
      ->condition('status', 1)
      ->execute();
    
    $nodes = $node_storage->loadMultiple($nids);
    
    // Préparer les items pour chaque type de boost
    $titles = [];
    $descriptions = [];
    $keywords = [];
    $altImages = [];
    $webpImages = [];
    
    foreach ($nodes as $node) {
      $url = $node->toUrl()->setAbsolute()->toString();
      $title = $node->getTitle();
      
      $desc = '';
      if ($node->hasField('field_meta_description') && !$node->get('field_meta_description')->isEmpty()) {
        $desc = $node->get('field_meta_description')->value;
      }
      
      $keyword = '';
      if ($node->hasField('field_meta_keywords') && !$node->get('field_meta_keywords')->isEmpty()) {
        $keyword = $node->get('field_meta_keywords')->value;
      }
      
      $titles[] = [
        'idPage' => $node->id(),
        'currentValue' => $title,
        'url' => $url,
        'pageType' => 'node',
      ];
      
      $descriptions[] = [
        'idPage' => $node->id(),
        'currentValue' => $desc,
        'url' => $url,
        'pageType' => 'node',
      ];
      
      $keywords[] = [
        'idPage' => $node->id(),
        'currentValue' => $keyword,
        'url' => $url,
        'pageType' => 'node',
      ];
    }
    
    // Récupérer les images
    $file_storage = $this->entityTypeManager->getStorage('file');
    $fids = $file_storage->getQuery()
      ->accessCheck(FALSE)
      ->condition('filemime', 'image/%', 'LIKE')
      ->condition('status', 1)
      ->execute();
    
    $files = $file_storage->loadMultiple($fids);
    
    foreach ($files as $file) {
      $imageUrl = $this->fileUrlGenerator->generateAbsoluteString($file->getFileUri());
      
      $altImages[] = [
        'idPage' => 0,
        'idImage' => $file->id(),
        'currentAlt' => $file->getFilename(),
        'imageUrl' => $imageUrl,
        'pageUrl' => '',
      ];
      
      $webpImages[] = [
        'idPage' => 0,
        'idImage' => $file->id(),
        'imageUrl' => $imageUrl,
        'pageUrl' => '',
      ];
    }
    
    // Exécuter les boosts par lots
    $results = [];
    
    if (!empty($titles)) {
      $results['titles'] = $this->optimisationService->boostMultipleMeta($titles, 'title');
    }
    
    if (!empty($descriptions)) {
      $results['descriptions'] = $this->optimisationService->boostMultipleMeta($descriptions, 'description');
    }
    
    if (!empty($keywords)) {
      $results['keywords'] = $this->optimisationService->boostMultipleMeta($keywords, 'keyword');
    }
    
    if (!empty($altImages)) {
      $results['alt'] = $this->optimisationService->boostMultipleAltImages($altImages);
    }
    
    if (!empty($webpImages)) {
      $results['webp'] = $this->optimisationService->convertMultipleImagesToWebP($webpImages);
    }
    
    return new JsonResponse([
      'success' => TRUE,
      'message' => 'Batch boost completed',
      'results' => $results,
      'stats' => [
        'titles' => count($titles),
        'descriptions' => count($descriptions),
        'keywords' => count($keywords),
        'alt' => count($altImages),
        'webp' => count($webpImages),
      ]
    ]);
  }
}