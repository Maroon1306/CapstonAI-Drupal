<?php

namespace Drupal\capston\Controller;

use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\Language\LanguageManagerInterface;
use Drupal\Core\Access\CsrfTokenGenerator;
use Drupal\Core\State\StateInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\RequestStack;
use GuzzleHttp\ClientInterface;

class CapstonController extends ControllerBase {

  protected $requestStack;
  protected $csrfToken;
  protected $state;
  protected $httpClient;

  public function __construct(
    RequestStack $request_stack, 
    LanguageManagerInterface $language_manager, 
    CsrfTokenGenerator $csrf_token, 
    StateInterface $state,
    ClientInterface $http_client
  ) {
    $this->requestStack = $request_stack;
    $this->languageManager = $language_manager;
    $this->csrfToken = $csrf_token;
    $this->state = $state;
    $this->httpClient = $http_client;
  }

  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('request_stack'),
      $container->get('language_manager'),
      $container->get('csrf_token'),
      $container->get('state'),
      $container->get('http_client')
    );
  }

  /**
   * Vérifie le statut de la licence auprès de l'API distante
   */
  private function checkLicenseStatus() {
    $pluginId = $this->state->get('capston.plugin_id');
    
    if (!$pluginId) {
      return false;
    }

    $apiBaseUrl = getenv('CAPSTON_API_URL') ?: 'https://plugins.capstn.dev';
    $endpoint = $apiBaseUrl . '/customer/check/' . $pluginId;
    
    try {
      $response = $this->httpClient->get($endpoint, [
        'headers' => ['Accept' => 'application/json'],
        'timeout' => 10,
      ]);
      
      $responseData = json_decode($response->getBody()->getContents(), TRUE);
      
      if ($response->getStatusCode() >= 200 && $response->getStatusCode() < 300 &&
          isset($responseData['status']) && $responseData['status'] === 'success' &&
          isset($responseData['data'])) {
        
        $customerData = $responseData['data'];
        
        // Une licence est activée si priceToken n'est PAS null ET tokens > 0
        $isActivated = (
          isset($customerData['priceToken']) && 
          $customerData['priceToken'] !== null && 
          isset($customerData['tokens']) && 
          $customerData['tokens'] > 0
        );
        
        $this->state->set('capston.license_activated', $isActivated);
        if (isset($customerData['priceToken']) && $customerData['priceToken'] !== null) {
          $this->state->set('capston.license_price_token', $customerData['priceToken']);
        }
        
        return $isActivated;
      }
      
      return false;
      
    } catch (\Exception $e) {
      $this->logger('capston')->error('Check license status error: @error', ['@error' => $e->getMessage()]);
      return $this->state->get('capston.license_activated', FALSE);
    }
  }

  public function dashboard(): array {
    $request = $this->requestStack->getCurrentRequest();
    $site_url = $request->getSchemeAndHttpHost() . $request->getBasePath();
    $language = $this->languageManager->getCurrentLanguage()->getId();

    $plugin_id = $this->state->get('capston.plugin_id');
    if (!$plugin_id) {
      $plugin_id = md5($site_url . 'capston' . time());
      $this->state->set('capston.plugin_id', $plugin_id);
    }

    // Vérifier le statut de la licence auprès de l'API distante
    $license_activated = $this->checkLicenseStatus();
    $license_key = $this->state->get('capston.license_key', '');

    $api_base_url = getenv('CAPSTON_API_URL') ?: 'https://plugins.capstn.dev';

    return [
      '#type' => 'markup',
      '#markup' => '<div id="capston-root"></div>',
      '#attached' => [
        'library' => ['capston/app'],
        'drupalSettings' => [
          'capston' => [
            'siteUrl' => $site_url,
            'pluginId' => $plugin_id,
            'language' => $language,
            'apiBaseUrl' => $api_base_url,
            'csrfToken' => $this->csrfToken->get('capston'),
            'activated' => $license_activated,
            'licenseKey' => $license_key,
          ],
        ],
      ],
    ];
  }
}