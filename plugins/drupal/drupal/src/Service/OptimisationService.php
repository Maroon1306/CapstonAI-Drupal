<?php

namespace Drupal\capston\Service;

use Drupal\Core\Database\Connection;
use Drupal\Core\State\StateInterface;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\File\FileUrlGeneratorInterface;
use GuzzleHttp\ClientInterface;
use Psr\Log\LoggerInterface;
use Drupal\Component\Serialization\Json;

class OptimisationService
{
    protected $database;
    protected $state;
    protected $httpClient;
    protected $logger;
    protected $entityTypeManager;
    protected $fileUrlGenerator;

    public function __construct(
        Connection $database,
        StateInterface $state,
        ClientInterface $http_client,
        $logger,
        EntityTypeManagerInterface $entity_type_manager,
        FileUrlGeneratorInterface $file_url_generator
    ) {
        $this->database = $database;
        $this->state = $state;
        $this->httpClient = $http_client;

        if ($logger instanceof LoggerInterface) {
            $this->logger = $logger;
        } else {
            $this->logger = \Drupal::logger('capston');
        }

        $this->entityTypeManager = $entity_type_manager;
        $this->fileUrlGenerator = $file_url_generator;
    }

    private function getApiBaseUrl()
    {
        return getenv('CAPSTON_API_URL') ?: 'https://plugins.capstn.dev';
    }

    private function getPluginId()
    {
        return $this->state->get('capston.plugin_id');
    }

    public function getShopDomain()
    {
        return \Drupal::request()->getSchemeAndHttpHost() . \Drupal::request()->getBasePath();
    }

    public function storeMetaOptimisation($idPage, $metaType, $ancienneValeur, $nouvelleValeur, $url, $pageType = 'node')
    {
        $pluginId = $this->getPluginId();
        $shopDomain = $this->getShopDomain();

        $existing = $this->database->select('capston_optimisations_meta', 'om')
            ->fields('om')
            ->condition('shop_domain', $shopDomain)
            ->condition('id_page', (string) $idPage)
            ->condition('meta_type', $metaType)
            ->orderBy('date_creation', 'DESC')
            ->range(0, 1)
            ->execute()
            ->fetch();

        if ($existing) {
            return $this->database->update('capston_optimisations_meta')
                ->fields([
                    'nouvelle_valeur' => $nouvelleValeur,
                    'ancienne_valeur' => $ancienneValeur,
                    'statut' => 'generated',
                    'date_creation' => time(),
                ])
                ->condition('id', $existing->id)
                ->execute();
        }

        return $this->database->insert('capston_optimisations_meta')
            ->fields([
                'plugin_id' => $pluginId,
                'shop_domain' => $shopDomain,
                'id_page' => (string) $idPage,
                'page_type' => $pageType,
                'url' => $url,
                'meta_type' => $metaType,
                'ancienne_valeur' => $ancienneValeur,
                'nouvelle_valeur' => $nouvelleValeur,
                'statut' => 'generated',
                'date_creation' => time(),
            ])
            ->execute();
    }

    public function storeImageOptimisation($idPage, $idImage, $imageUrl, $pageUrl, $ancienAlt, $nouvelAlt, $newWebpUrl = NULL)
    {
        $pluginId = $this->getPluginId();
        $shopDomain = $this->getShopDomain();

        $existing = $this->database->select('capston_optimisations_images', 'oi')
            ->fields('oi')
            ->condition('shop_domain', $shopDomain)
            ->condition('id_image', (string) $idImage)
            ->orderBy('date_creation', 'DESC')
            ->range(0, 1)
            ->execute()
            ->fetch();

        if ($existing) {
            $fields = [];
            $updateAlt = !empty($nouvelAlt);
            $updateWebp = !empty($newWebpUrl);
            
            if ($updateAlt) {
                $fields['nouvel_alt'] = $nouvelAlt;
                $fields['ancien_alt'] = $ancienAlt;
                $fields['statut_alt'] = 'generated';
            }
            if ($updateWebp) {
                $fields['new_webp_url'] = $newWebpUrl;
                $fields['ancienne_image_url'] = $imageUrl;
                $fields['statut_webp'] = 'generated';
            }
            
            if (empty($existing->image_url) && $imageUrl) {
                $fields['image_url'] = $imageUrl;
            }
            if (empty($existing->page_url) && $pageUrl) {
                $fields['page_url'] = $pageUrl;
            }
            if (empty($existing->id_page) || $existing->id_page == '0') {
                $fields['id_page'] = (string) $idPage;
            }

            if (!empty($fields)) {
                return $this->database->update('capston_optimisations_images')
                    ->fields($fields)
                    ->condition('id', $existing->id)
                    ->execute();
            }
            return 0;
        }

        return $this->database->insert('capston_optimisations_images')
            ->fields([
                'plugin_id'          => $pluginId,
                'shop_domain'        => $shopDomain,
                'id_page'            => (string) $idPage,
                'id_image'           => (string) $idImage,
                'image_url'          => $imageUrl,
                'page_url'           => $pageUrl,
                'ancien_alt'         => $ancienAlt,
                'nouvel_alt'         => $nouvelAlt,
                'new_webp_url'       => $newWebpUrl,
                'ancienne_image_url' => $imageUrl,
                'statut'             => 'generated',
                'statut_alt'         => !empty($nouvelAlt) ? 'generated' : 'pending',
                'statut_webp'        => !empty($newWebpUrl) ? 'generated' : 'pending',
                'date_creation'      => time(),
            ])
            ->execute();
    }

    public function getPendingMetaOptimisations($metaType = NULL, $limit = 100)
    {
        $shopDomain = $this->getShopDomain();

        $query = $this->database->select('capston_optimisations_meta', 'om')
            ->fields('om')
            ->condition('shop_domain', $shopDomain)
            ->condition('statut', 'generated')
            ->orderBy('date_creation', 'DESC')
            ->range(0, $limit);

        if ($metaType) {
            $query->condition('meta_type', $metaType);
        }

        return $query->execute()->fetchAll();
    }

    public function getPendingImageOptimisations($type = NULL, $limit = 100)
    {
        $shopDomain = $this->getShopDomain();

        $query = $this->database->select('capston_optimisations_images', 'oi')
            ->fields('oi')
            ->condition('shop_domain', $shopDomain)
            ->condition('statut', 'generated')
            ->orderBy('date_creation', 'DESC')
            ->range(0, $limit);

        if ($type === 'alt') {
            $query->isNotNull('nouvel_alt');
            $query->condition('nouvel_alt', '', '<>');
        } elseif ($type === 'webp') {
            $query->isNotNull('new_webp_url');
            $query->condition('new_webp_url', '', '<>');
        }

        return $query->execute()->fetchAll();
    }

    public function updateMetaStatus($id, $status)
    {
        return $this->database->update('capston_optimisations_meta')
            ->fields([
                'statut' => $status,
                'date_appliquee' => $status === 'applied' ? time() : NULL,
            ])
            ->condition('id', $id)
            ->execute();
    }

    public function updateImageStatus($id, $status, $type = NULL)
    {
        $fields = ['statut' => $status];

        if ($type === 'alt') {
            $fields['statut_alt'] = $status;
            $fields['date_appliquee_alt'] = $status === 'applied' ? time() : NULL;
        } elseif ($type === 'webp') {
            $fields['statut_webp'] = $status;
            $fields['date_appliquee_webp'] = $status === 'applied' ? time() : NULL;
        } else {
            $fields['date_appliquee'] = $status === 'applied' ? time() : NULL;
        }

        return $this->database->update('capston_optimisations_images')
            ->fields($fields)
            ->condition('id', $id)
            ->execute();
    }

    private function findMetaField($node, $type)
    {
        $possible_names = [
            'metatag',
            'field_meta_tags',
            'field_metatag',
            'field_metatags',
        ];
        foreach ($possible_names as $name) {
            if ($node->hasField($name)) {
                return $name;
            }
        }

        $candidates = $type === 'description'
            ? ['field_meta_description', 'field_description', 'field_seo_description']
            : ['field_meta_keywords', 'field_keywords', 'field_seo_keywords'];

        foreach ($candidates as $candidate) {
            if ($node->hasField($candidate)) {
                return $candidate;
            }
        }

        $fields = $node->getFieldDefinitions();
        $search = $type === 'description' ? 'description' : 'keyword';
        foreach ($fields as $fieldName => $fieldDef) {
            $typeName = $fieldDef->getType();
            if (in_array($typeName, ['text_long', 'string_long', 'text', 'string']) && strpos(strtolower($fieldName), $search) !== false) {
                return $fieldName;
            }
        }

        return null;
    }

    public function getCurrentMetaValues($idPage)
    {
        try {
            $node = $this->entityTypeManager->getStorage('node')->load($idPage);
            if (!$node) {
                return ['title' => '', 'description' => '', 'keywords' => ''];
            }

            $title = $node->getTitle();
            $description = '';
            $keywords = '';

            if ($node->hasField('field_meta_tags') && !$node->get('field_meta_tags')->isEmpty()) {
                $metaValue = $node->get('field_meta_tags')->getValue();
                if (!empty($metaValue[0]['value'])) {
                    $metatags = unserialize($metaValue[0]['value']);
                    $description = $metatags['description'] ?? '';
                    $keywords = $metatags['keywords'] ?? '';
                }
            } else {
                $descField = $this->findMetaField($node, 'description');
                if ($descField && !$node->get($descField)->isEmpty()) {
                    $description = $node->get($descField)->value;
                }
                $kwField = $this->findMetaField($node, 'keywords');
                if ($kwField && !$node->get($kwField)->isEmpty()) {
                    $keywords = $node->get($kwField)->value;
                }
            }

            return ['title' => $title, 'description' => $description, 'keywords' => $keywords];
        } catch (\Exception $e) {
            $this->logger->error('Get meta error: @error', ['@error' => $e->getMessage()]);
            return ['title' => '', 'description' => '', 'keywords' => ''];
        }
    }

    public function applyMetaToDrupal($idPage, $metaType, $value)
    {
        try {
            $node = $this->entityTypeManager->getStorage('node')->load($idPage);
            if (!$node) {
                $this->logger->warning('Node @id not found', ['@id' => $idPage]);
                return FALSE;
            }

            if ($metaType === 'title') {
                $node->setTitle($value);
            } else {
                $metaKey = ($metaType === 'keyword') ? 'keywords' : $metaType;
                $field = $this->findMetaField($node, $metaKey);

                if ($field) {
                    $field_def = $node->get($field)->getFieldDefinition();
                    $field_type = $field_def ? $field_def->getType() : null;

                    if (in_array($field, ['metatag', 'field_meta_tags', 'field_metatag', 'field_metatags']) || $field_type === 'metatag') {
                        $existing = $node->get($field)->getValue();
                        $meta = [];

                        if (!empty($existing[0]['value'])) {
                            $raw = $existing[0]['value'];
                            $un = @unserialize($raw);
                            if (is_array($un)) {
                                $meta = $un;
                            } else {
                                try {
                                    $decoded = Json::decode($raw);
                                    if (is_array($decoded)) {
                                        $meta = $decoded;
                                    }
                                } catch (\Exception $e) {
                                    $meta = [];
                                }
                            }
                        }

                        $key = $metaKey === 'description' ? 'description' : 'keywords';
                        $meta[$key] = $value;
                        $node->set($field, [['value' => serialize($meta)]]);

                        if ($key === 'description') {
                            if ($node->hasField('field_meta_description')) {
                                $node->set('field_meta_description', $value);
                            }
                            foreach (['field_description', 'field_seo_description'] as $f) {
                                if ($node->hasField($f)) {
                                    $node->set($f, $value);
                                }
                            }

                            if ($node->hasField('body')) {
                                try {
                                    $raw = strip_tags((string) $value);
                                    $raw = preg_replace('/\s+/', ' ', $raw);
                                    $max = 160;
                                    if (mb_strlen($raw) > $max) {
                                        $raw = mb_substr($raw, 0, $max - 3) . '...';
                                    }
                                    $body_field = $node->get('body');
                                    $existing_value = $body_field->value ?? '';
                                    $existing_format = $body_field->format ?? NULL;
                                    $node->set('body', [
                                        'value' => $existing_value,
                                        'summary' => $raw,
                                        'format' => $existing_format,
                                    ]);
                                } catch (\Exception $e) {
                                    $this->logger->warning('Failed to set body summary for node @nid: @err', [
                                        '@nid' => $node->id(),
                                        '@err' => $e->getMessage(),
                                    ]);
                                }
                            }
                        } else {
                            if ($node->hasField('field_meta_keywords')) {
                                $node->set('field_meta_keywords', $value);
                            }
                            foreach (['field_keywords', 'field_seo_keywords'] as $f) {
                                if ($node->hasField($f)) {
                                    $node->set($f, $value);
                                }
                            }
                        }
                    } else {
                        $node->set($field, $value);
                    }
                } else {
                    if ($metaKey === 'description' && $node->hasField('field_meta_description')) {
                        $node->set('field_meta_description', $value);
                    } elseif ($metaKey === 'keywords' && $node->hasField('field_meta_keywords')) {
                        $node->set('field_meta_keywords', $value);
                    } else {
                        $available = array_keys($node->getFieldDefinitions());
                        $this->logger->warning('No meta field found on node @id for type @type. Available fields: @fields', [
                            '@id' => $idPage,
                            '@type' => $metaType,
                            '@fields' => implode(', ', $available),
                        ]);
                    }
                }
            }

            $node->save();

            try {
                \Drupal::service('cache_tags.invalidator')->invalidateTags([
                    'node:' . $node->id(),
                    'metatag:' . $node->id(),
                ]);
            } catch (\Exception $e) {
                $this->logger->warning('Cache invalidation failed for node @nid: @err', [
                    '@nid' => $node->id(),
                    '@err' => $e->getMessage(),
                ]);
            }

            $shopDomain = $this->getShopDomain();
            $opt = $this->database->select('capston_optimisations_meta', 'om')
                ->fields('om')
                ->condition('shop_domain', $shopDomain)
                ->condition('id_page', (string) $idPage)
                ->condition('meta_type', $metaType)
                ->orderBy('date_creation', 'DESC')
                ->range(0, 1)
                ->execute()
                ->fetch();

            if ($opt) {
                $this->updateMetaStatus($opt->id, 'applied');
            }

            $this->logger->notice('Applied meta @type on node @id', ['@type' => $metaType, '@id' => $idPage]);
            return TRUE;
        } catch (\Exception $e) {
            $this->logger->error('Apply meta error: @error', ['@error' => $e->getMessage()]);
            return FALSE;
        }
    }

    public function applyAltToDrupal($idImage, $alt)
    {
        try {
            $node_storage = $this->entityTypeManager->getStorage('node');
            $all_nodes = $node_storage->loadMultiple();
            $updated = FALSE;

            foreach ($all_nodes as $node) {
                $fields = $node->getFields();
                foreach ($fields as $field_name => $field) {
                    $field_definition = $field->getFieldDefinition();
                    $field_type = $field_definition->getType();

                    if ($field_type === 'image' || $field_type === 'entity_reference') {
                        foreach ($field as $delta => $item) {
                            if (isset($item->target_id) && (int)$item->target_id === (int)$idImage) {
                                $item->alt = $alt;
                                $node->save();
                                $updated = TRUE;
                                $this->logger->notice('✅ ALT updated for image @id to "@alt" on node @nid, field @field', [
                                    '@id' => $idImage,
                                    '@alt' => $alt,
                                    '@nid' => $node->id(),
                                    '@field' => $field_name
                                ]);
                                break 3;
                            }
                        }
                    }
                }
            }

            if (!$updated) {
                $media_storage = $this->entityTypeManager->getStorage('media');
                $media_items = $media_storage->loadMultiple();

                foreach ($media_items as $media) {
                    if ($media->hasField('field_media_image')) {
                        $field = $media->get('field_media_image');
                        if ($field->target_id == $idImage) {
                            $field->alt = $alt;
                            $media->save();
                            $updated = TRUE;
                            $this->logger->notice('✅ ALT updated for image in media @mid', ['@mid' => $media->id()]);
                            break;
                        }
                    }
                }
            }

            return $updated;
        } catch (\Exception $e) {
            $this->logger->error('Apply ALT error: @error', ['@error' => $e->getMessage()]);
            return FALSE;
        }
    }

    public function boostMeta($idPage, $url, $currentValue, $metaType, $pageType = 'node')
    {
        $pluginId = $this->getPluginId();
        $apiBaseUrl = $this->getApiBaseUrl();

        $endpoints = [
            'title' => '/scraper/meta/title/single',
            'description' => '/scraper/meta/description/single',
            'keyword' => '/scraper/meta/keyword/single',
        ];

        $currentKey = $metaType === 'title' ? 'currentTitle' : ($metaType === 'description' ? 'currentDescription' : 'currentKeyword');

        $payload = [
            'pluginId' => $pluginId,
            'idPage' => (int) $idPage,
            $currentKey => $currentValue,
            'url' => $url,
        ];

        try {
            $response = $this->httpClient->post($apiBaseUrl . $endpoints[$metaType], [
                'json' => $payload,
                'headers' => ['Content-Type' => 'application/json'],
                'timeout' => 30,
            ]);

            $data = json_decode($response->getBody(), TRUE);

            if ($data['status'] === 'success' && isset($data['data'][$metaType])) {
                $nouvelleValeur = $data['data'][$metaType];

                if ($metaType === 'keyword') {
                    $firstKeyword = strtok($nouvelleValeur, ',');
                    $nouvelleValeur = trim($firstKeyword);
                }

                $this->storeMetaOptimisation(
                    $idPage,
                    $metaType,
                    $currentValue,
                    $nouvelleValeur,
                    $url,
                    $pageType
                );

                return [
                    'success' => TRUE,
                    'suggestedValue' => $nouvelleValeur,
                    'message' => ucfirst($metaType) . ' généré avec succès',
                ];
            }

            return ['success' => FALSE, 'error' => $data['message'] ?? 'Erreur API'];
        } catch (\Exception $e) {
            $this->logger->error('Boost meta error: @error', ['@error' => $e->getMessage()]);
            return ['success' => FALSE, 'error' => $e->getMessage()];
        }
    }

    public function boostMultipleMeta($items, $metaType)
    {
        $pluginId = $this->getPluginId();
        $apiBaseUrl = $this->getApiBaseUrl();

        $endpoints = [
            'title' => '/scraper/meta/title/multiple',
            'description' => '/scraper/meta/description/multiple',
            'keyword' => '/scraper/meta/keyword/multiple',
        ];

        $currentKey = $metaType === 'title' ? 'currentTitle' : ($metaType === 'description' ? 'currentDescription' : 'currentKeyword');

        $pages = [];
        foreach ($items as $item) {
            $pages[] = [
                'idPage' => (int) $item['idPage'],
                $currentKey => $item['currentValue'],
                'url' => $item['url'],
            ];
        }

        $payload = ['pluginId' => $pluginId, 'pages' => $pages];

        try {
            $response = $this->httpClient->post($apiBaseUrl . $endpoints[$metaType], [
                'json' => $payload,
                'headers' => ['Content-Type' => 'application/json'],
                'timeout' => 60,
            ]);

            $data = json_decode($response->getBody(), TRUE);
            $results = [];

            if ($data['status'] === 'success' && isset($data['data'])) {
                foreach ($data['data'] as $result) {
                    $originalItem = null;
                    foreach ($items as $item) {
                        if ((int) $item['idPage'] === $result['idPage']) {
                            $originalItem = $item;
                            break;
                        }
                    }

                    if ($originalItem && isset($result[$metaType])) {
                        $nouvelleValeur = $result[$metaType];
                        if ($metaType === 'keyword') {
                            $firstKeyword = strtok($nouvelleValeur, ',');
                            $nouvelleValeur = trim($firstKeyword);
                        }

                        $this->storeMetaOptimisation(
                            $originalItem['idPage'],
                            $metaType,
                            $originalItem['currentValue'],
                            $nouvelleValeur,
                            $originalItem['url'],
                            $originalItem['pageType'] ?? 'node'
                        );

                        $results[] = [
                            'idPage' => $result['idPage'],
                            'success' => TRUE,
                            'suggestedValue' => $nouvelleValeur,
                        ];
                    }
                }
            }

            return ['success' => TRUE, 'results' => $results];
        } catch (\Exception $e) {
            $this->logger->error('Boost multiple meta error: @error', ['@error' => $e->getMessage()]);
            return ['success' => FALSE, 'error' => $e->getMessage()];
        }
    }

    public function boostAltImage($idPage, $idImage, $currentAlt, $imageUrl, $pageUrl)
    {
        $pluginId = $this->getPluginId();
        $apiBaseUrl = $this->getApiBaseUrl();

        $payload = [
            'pluginId' => $pluginId,
            'idPage' => (int) $idPage,
            'idImage' => (int) $idImage,
            'currentAlt' => $currentAlt,
            'imageUrl' => $imageUrl,
        ];

        try {
            $response = $this->httpClient->post($apiBaseUrl . '/image/audit/single', [
                'json' => $payload,
                'headers' => ['Content-Type' => 'application/json'],
                'timeout' => 30,
            ]);

            $data = json_decode($response->getBody(), TRUE);

            if ($data['status'] === 'success' && isset($data['data']['altSuggested'])) {
                $nouvelAlt = $data['data']['altSuggested'];

                $this->storeImageOptimisation(
                    $idPage,
                    $idImage,
                    $imageUrl,
                    $pageUrl,
                    $currentAlt,
                    $nouvelAlt,
                    NULL
                );

                return [
                    'success' => TRUE,
                    'suggestedValue' => $nouvelAlt,
                    'message' => 'ALT généré avec succès',
                ];
            }

            return ['success' => FALSE, 'error' => $data['message'] ?? 'Erreur API'];
        } catch (\Exception $e) {
            $this->logger->error('Boost ALT error: @error', ['@error' => $e->getMessage()]);
            return ['success' => FALSE, 'error' => $e->getMessage()];
        }
    }

    public function convertImageToWebP($idPage, $idImage, $imageUrl, $pageUrl)
    {
        $pluginId = $this->getPluginId();
        $apiBaseUrl = $this->getApiBaseUrl();

        $payload = [
            'pluginId' => $pluginId,
            'data' => [[
                'idPage' => (int) $idPage,
                'idImage' => (int) $idImage,
                'imageUrl' => $imageUrl,
                'pageUrl' => $pageUrl
            ]]
        ];

        try {
            $response = $this->httpClient->post($apiBaseUrl . '/image/converter/multiple', [
                'json' => $payload,
                'headers' => ['Content-Type' => 'application/json'],
                'timeout' => 60,
            ]);

            $data = json_decode($response->getBody(), TRUE);

            if ($data['status'] === 'success' && isset($data['data'][0]['imageUrlWebp'])) {
                $webpUrl = $data['data'][0]['imageUrlWebp'];

                if (strpos($webpUrl, 'http') !== 0 && strpos($webpUrl, '//') !== 0) {
                    $apiBase = rtrim($this->getApiBaseUrl(), '/');
                    $webpUrl = $apiBase . '/' . ltrim($webpUrl, '/');
                }

                $this->storeImageOptimisation(
                    $idPage,
                    $idImage,
                    $imageUrl,
                    $pageUrl,
                    '',
                    '',
                    $webpUrl
                );

                return [
                    'success' => TRUE,
                    'webpUrl' => $webpUrl,
                    'suggestedValue' => $webpUrl,
                    'message' => 'Conversion WebP réussie',
                ];
            }

            return ['success' => FALSE, 'error' => $data['message'] ?? 'Erreur API'];
        } catch (\Exception $e) {
            $this->logger->error('Convert WebP error: @error', ['@error' => $e->getMessage()]);
            return ['success' => FALSE, 'error' => $e->getMessage()];
        }
    }

    public function convertMultipleImagesToWebP($images)
    {
        $pluginId = $this->getPluginId();
        $apiBaseUrl = $this->getApiBaseUrl();

        $dataPayload = [];
        foreach ($images as $img) {
            $dataPayload[] = [
                'idPage' => (int) ($img['idPage'] ?? 0),
                'idImage' => (int) ($img['idImage'] ?? 0),
                'imageUrl' => $img['imageUrl'],
                'pageUrl' => $img['pageUrl'] ?? '',
            ];
        }

        $payload = ['pluginId' => $pluginId, 'data' => $dataPayload];

        try {
            $response = $this->httpClient->post($apiBaseUrl . '/image/converter/multiple', [
                'json' => $payload,
                'headers' => ['Content-Type' => 'application/json'],
                'timeout' => 120,
            ]);

            $data = json_decode($response->getBody(), TRUE);
            $results = [];

            if ($data['status'] === 'success' && isset($data['data'])) {
                foreach ($data['data'] as $result) {
                    $originalImg = null;
                    foreach ($images as $img) {
                        if ((int) ($img['idImage'] ?? 0) === $result['idImage']) {
                            $originalImg = $img;
                            break;
                        }
                    }

                    if ($originalImg && isset($result['imageUrlWebp'])) {
                        $webpUrl = $result['imageUrlWebp'];
                        if (strpos($webpUrl, 'http') !== 0 && strpos($webpUrl, '//') !== 0) {
                            $apiBase = rtrim($this->getApiBaseUrl(), '/');
                            $webpUrl = $apiBase . '/' . ltrim($webpUrl, '/');
                        }

                        $this->storeImageOptimisation(
                            $originalImg['idPage'] ?? 0,
                            $originalImg['idImage'],
                            $originalImg['imageUrl'],
                            $originalImg['pageUrl'] ?? '',
                            '',
                            '',
                            $webpUrl
                        );

                        $results[] = [
                            'idImage' => $result['idImage'],
                            'success' => TRUE,
                            'webpUrl' => $webpUrl,
                            'suggestedValue' => $webpUrl,
                        ];
                    }
                }
            }

            return ['success' => TRUE, 'results' => $results];
        } catch (\Exception $e) {
            $this->logger->error('Convert multiple WebP error: @error', ['@error' => $e->getMessage()]);
            return ['success' => FALSE, 'error' => $e->getMessage()];
        }
    }

    public function boostMultipleAltImages(array $images)
    {
        $pluginId = $this->getPluginId();
        $apiBaseUrl = $this->getApiBaseUrl();

        $payloadImages = [];
        foreach ($images as $img) {
            $payloadImages[] = [
                'idPage' => (int) ($img['idPage'] ?? 0),
                'idImage' => (int) ($img['idImage'] ?? 0),
                'currentAlt' => $img['currentAlt'] ?? $img['ancien_alt'] ?? '',
                'imageUrl' => $img['imageUrl'] ?? '',
                'pageUrl' => $img['pageUrl'] ?? '',
            ];
        }

        $payload = ['pluginId' => $pluginId, 'images' => $payloadImages];

        try {
            $response = $this->httpClient->post($apiBaseUrl . '/image/audit/multiple', [
                'json' => $payload,
                'timeout' => 120,
            ]);

            $body = (string) $response->getBody();
            $data = json_decode($body, TRUE);
            $results = [];

            if (!empty($data['status']) && $data['status'] === 'success' && isset($data['data'])) {
                foreach ($data['data'] as $r) {
                    $results[] = $r;
                    try {
                        if (!empty($r['idImage'])) {
                            $this->storeImageOptimisation(
                                $r['idPage'] ?? 0,
                                $r['idImage'],
                                $r['imageUrl'] ?? '',
                                $r['pageUrl'] ?? '',
                                $r['oldAlt'] ?? '',
                                $r['newAlt'] ?? '',
                                $r['imageUrlWebp'] ?? NULL
                            );
                        }
                    } catch (\Exception $e) {
                        $this->logger->warning('Failed storing image optimisation for fid @fid: @err', ['@fid' => $r['idImage'] ?? '?', '@err' => $e->getMessage()]);
                    }
                }
            }

            return ['success' => TRUE, 'results' => $results];
        } catch (\Exception $e) {
            $this->logger->error('Boost multiple alt images error: @error', ['@error' => $e->getMessage()]);
            return ['success' => FALSE, 'error' => $e->getMessage()];
        }
    }

    public function restoreOriginalValues()
    {
        $shopDomain = $this->getShopDomain();

        $metas = $this->database->select('capston_optimisations_meta', 'om')
            ->fields('om')
            ->condition('shop_domain', $shopDomain)
            ->condition('statut', 'applied')
            ->execute()
            ->fetchAll();

        $restored = 0;
        foreach ($metas as $opt) {
            if ($this->applyMetaToDrupal($opt->id_page, $opt->meta_type, $opt->ancienne_valeur)) {
                $this->updateMetaStatus($opt->id, 'restored');
                $restored++;
            }
        }

        $this->logger->notice('Restored @count original values', ['@count' => $restored]);
        return $restored;
    }

    public function getAllMetaOptimisations($metaType = NULL, $status = NULL)
    {
        $shopDomain = $this->getShopDomain();

        $query = $this->database->select('capston_optimisations_meta', 'om')
            ->fields('om')
            ->condition('shop_domain', $shopDomain);

        if ($metaType) {
            $query->condition('meta_type', $metaType);
        }

        if ($status) {
            $query->condition('statut', $status);
        }

        $query->orderBy('date_creation', 'DESC');

        return $query->execute()->fetchAll();
    }

    public function getAllImageOptimisations($type = NULL, $status = NULL)
    {
        $shopDomain = $this->getShopDomain();

        $query = $this->database->select('capston_optimisations_images', 'oi')
            ->fields('oi')
            ->condition('shop_domain', $shopDomain);

        if ($type === 'alt') {
            $query->isNotNull('nouvel_alt');
            $query->condition('nouvel_alt', '', '<>');
        } elseif ($type === 'webp') {
            $query->isNotNull('new_webp_url');
            $query->condition('new_webp_url', '', '<>');
        }

        if ($status) {
            if ($type === 'alt') {
                $query->condition('statut_alt', $status);
            } elseif ($type === 'webp') {
                $query->condition('statut_webp', $status);
            } else {
                $query->condition('statut', $status);
            }
        }

        $query->orderBy('date_creation', 'DESC');

        return $query->execute()->fetchAll();
    }
}