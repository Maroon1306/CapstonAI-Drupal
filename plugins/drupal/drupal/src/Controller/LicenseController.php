<?php

namespace Drupal\capston\Controller;

use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\State\StateInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use GuzzleHttp\ClientInterface;
use Psr\Log\LoggerInterface;

class LicenseController extends ControllerBase {

  protected $state;
  protected $httpClient;
  protected $logger;

  public function __construct(StateInterface $state, ClientInterface $http_client, LoggerInterface $logger) {
    $this->state = $state;
    $this->httpClient = $http_client;
    $this->logger = $logger;
  }

  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('state'),
      $container->get('http_client'),
      $container->get('logger.factory')->get('capston')
    );
  }

  /**
   * Vérifie le statut du client auprès de l'API distante
   * GET /admin/capston/api/customer/check
   */
  public function checkCustomerStatus(): JsonResponse {
    $pluginId = $this->state->get('capston.plugin_id');
    
    if (!$pluginId) {
      return new JsonResponse([
        'success' => false,
        'activated' => false,
        'error' => 'Plugin not initialized'
      ], 400);
    }

    $apiBaseUrl = getenv('CAPSTON_API_URL') ?: 'https://plugins.capstn.dev';
    $endpoint = $apiBaseUrl . '/customer/check/' . $pluginId;
    
    try {
      $response = $this->httpClient->get($endpoint, [
        'headers' => ['Accept' => 'application/json'],
        'timeout' => 30,
      ]);
      
      $responseData = json_decode($response->getBody()->getContents(), TRUE);
      
      if ($response->getStatusCode() >= 200 && $response->getStatusCode() < 300 &&
          isset($responseData['status']) && $responseData['status'] === 'success' &&
          isset($responseData['data'])) {
        
        $customerData = $responseData['data'];
        
        // Vérifier si la licence est activée
        // Une licence est activée si priceToken n'est PAS null ET tokens > 0
        $isActivated = (
          isset($customerData['priceToken']) && 
          $customerData['priceToken'] !== null && 
          isset($customerData['tokens']) && 
          $customerData['tokens'] > 0
        );
        
        // Stocker l'état dans state pour éviter trop d'appels API
        $this->state->set('capston.license_activated', $isActivated);
        if (isset($customerData['priceToken']) && $customerData['priceToken'] !== null) {
          $this->state->set('capston.license_price_token', $customerData['priceToken']);
        }
        if (isset($customerData['tokens'])) {
          $this->state->set('capston.license_tokens', $customerData['tokens']);
        }
        
        $this->logger->notice('Customer status checked for plugin @plugin_id: activated=@activated', [
          '@plugin_id' => $pluginId,
          '@activated' => $isActivated ? 'true' : 'false'
        ]);
        
        return new JsonResponse([
          'success' => true,
          'activated' => $isActivated,
          'pluginId' => $pluginId,
          'customerData' => $customerData
        ]);
      }
      
      return new JsonResponse([
        'success' => false,
        'activated' => false,
        'error' => $responseData['message'] ?? 'Unknown error'
      ], 400);
      
    } catch (\Exception $e) {
      $this->logger->error('Check customer status error: @error', ['@error' => $e->getMessage()]);
      return new JsonResponse([
        'success' => false,
        'activated' => false,
        'error' => 'Connection error: ' . $e->getMessage()
      ], 500);
    }
  }

  /**
   * POST /admin/capston/api/activate-license
   */
  public function activateLicense(Request $request): JsonResponse {
    $data = json_decode($request->getContent(), TRUE);
    
    if (!$data || empty($data['licenseKey'])) {
      return new JsonResponse(['success' => false, 'error' => 'Missing required field: licenseKey'], 400);
    }

    $licenseKey = $data['licenseKey'];
    $pluginId = $this->state->get('capston.plugin_id');
    
    if (!$pluginId) {
      $this->logger->error('No plugin_id found in state');
      return new JsonResponse(['success' => false, 'error' => 'Plugin not initialized. Please reinstall the module.'], 400);
    }

    $apiBaseUrl = getenv('CAPSTON_API_URL') ?: 'https://plugins.capstn.dev';
    $endpoint = $apiBaseUrl . '/customer/activate-license';
    $payload = ['pluginId' => $pluginId, 'licenseKey' => $licenseKey];
    
    try {
      $response = $this->httpClient->put($endpoint, [
        'json' => $payload,
        'headers' => ['Accept' => 'application/json', 'Content-Type' => 'application/json'],
        'timeout' => 30,
      ]);
      
      $responseData = json_decode($response->getBody()->getContents(), TRUE);
      
      if ($response->getStatusCode() >= 200 && $response->getStatusCode() < 300 && 
          isset($responseData['status']) && $responseData['status'] === 'success') {
        
        // Après activation, on vérifie le statut pour confirmer
        $checkResult = $this->checkCustomerStatus();
        $checkData = json_decode($checkResult->getContent(), TRUE);
        
        $isActivated = $checkData['activated'] ?? false;
        
        if ($isActivated) {
          $this->state->set('capston.license_key', $licenseKey);
          $this->state->set('capston.license_activated', TRUE);
          $this->state->set('capston.license_data', $responseData);
          
          $this->logger->notice('License activated successfully for plugin: @plugin_id', ['@plugin_id' => $pluginId]);
          
          return new JsonResponse([
            'success' => true,
            'message' => 'License activated successfully',
            'pluginId' => $pluginId,
            'licenseKey' => $licenseKey,
            'activated' => true
          ]);
        } else {
          return new JsonResponse([
            'success' => false,
            'error' => 'License activation pending. Please wait a moment and refresh.'
          ], 400);
        }
      }
      
      return new JsonResponse(['success' => false, 'error' => $responseData['message'] ?? 'Unknown error'], 400);
      
    } catch (\Exception $e) {
      $this->logger->error('License activation error: @error', ['@error' => $e->getMessage()]);
      return new JsonResponse(['success' => false, 'error' => 'Connection error: ' . $e->getMessage()], 500);
    }
  }

  /**
   * GET /admin/capston/api/license-status
   */
  public function getLicenseStatus(): JsonResponse {
    // Toujours vérifier auprès de l'API distante pour avoir le statut à jour
    $checkResult = $this->checkCustomerStatus();
    $checkData = json_decode($checkResult->getContent(), TRUE);
    
    return new JsonResponse([
      'success' => true,
      'activated' => $checkData['activated'] ?? false,
      'licenseKey' => $this->state->get('capston.license_key', ''),
      'pluginId' => $this->state->get('capston.plugin_id'),
    ]);
  }
}