import { Injectable, UnauthorizedException } from '@nestjs/common';
import { google } from 'googleapis';
import { CustomerService } from 'src/customer/customer.service';

@Injectable()
export class GscService {
  constructor(private readonly customerService: CustomerService) { }

  // ==================== PARTIE WORDPRESS (INCHANGÉE) ====================

  /**
   * Méthode ORIGINALE WordPress - NE PAS MODIFIER
   */
  private getOAuthClient() {
    return new google.auth.OAuth2(
      process.env.GSC_CLIENT_ID,
      process.env.GSC_CLIENT_SECRET,
      process.env.GSC_REDIRECT_URI,
    );
  }

  /**
   * Génère l'URL d'auth WordPress - NE PAS MODIFIER
   */
  getAuthUrl(pluginId: string) {
    const oauth2Client = this.getOAuthClient();
    return oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: ['https://www.googleapis.com/auth/webmasters.readonly'],
      state: pluginId,
    });
  }

  /**
   * Échange code contre tokens - NE PAS MODIFIER
   */
  async exchangeCodeForTokens(code: string) {
    const oauth2Client = this.getOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);
    return tokens;
  }

  /**
   * Récupère les sites - NE PAS MODIFIER
   */
  async getSites(accessToken: string, refreshToken: string) {
    const oauth2Client = this.getOAuthClient();
    oauth2Client.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    const webmasters = google.webmasters({ version: 'v3', auth: oauth2Client });
    const res = await webmasters.sites.list({});
    return res.data;
  }

  /**
   * Callback original WordPress - NE PAS MODIFIER
   */
  async handleGoogleCallback(code: string, state: string) {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GSC_CLIENT_ID,
      process.env.GSC_CLIENT_SECRET,
      process.env.GSC_REDIRECT_URI,
    );

    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.access_token || !tokens.refresh_token) {
      throw new Error('Impossible d\'obtenir les tokens');
    }

    console.log(' Tokens GSC obtenus avec succès');

    return {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expiry_date: tokens.expiry_date || Date.now() + (3600 * 1000),
    };
  }

  /**
   * Vérifie et extrait le site WordPress - NE PAS MODIFIER
   */
  async verifyAndExtractSiteFromState(state: string): Promise<string> {
    try {
      const cleanState = state.split('|')[0];
      const customer = await this.customerService.checkPluginId(cleanState);

      console.log(' Customer trouvé:', {
        website: customer.data.website,
        appType: customer.data.appType,
        pluginId: cleanState
      });

      return customer.data.website || `${process.env.SERVER_URL || 'https://ton-site-wp.com'}`;
    } catch (error) {
      console.error(' Erreur extraction site from state:', error);
      throw new UnauthorizedException('State invalide');
    }
  }

  // ==================== PARTIE SHOPIFY (NOUVELLE) ====================

  /**
   * NOUVELLE: Client OAuth2 pour Shopify avec redirect_uri dynamique
   */
  private getOAuthClientForShopify(shopifyAppUrl: string) {
    // Nettoyer l'URL Shopify
    const cleanUrl = shopifyAppUrl.replace(/\/$/, '');
    const shopifyRedirectUri = `${cleanUrl}/api/gsc/callback`;

    console.log(`[SHOPIFY] Création client avec redirect_uri: ${shopifyRedirectUri}`);

    return new google.auth.OAuth2(
      process.env.GSC_CLIENT_ID,
      process.env.GSC_CLIENT_SECRET,
      shopifyRedirectUri,
    );
  }

  /**
   * NOUVELLE: Génère l'URL d'auth Shopify
   */
  getAuthUrlWithShopify(pluginId: string, shopifyAppUrl?: string): string {
    // Si pas d'URL Shopify, utiliser le flux WordPress
    if (!shopifyAppUrl) {
      console.log(`[SHOPIFY] Pas d'URL Shopify, fallback WordPress pour ${pluginId}`);
      return this.getAuthUrl(pluginId);
    }

    // Créer client avec redirect_uri Shopify
    const oauth2Client = this.getOAuthClientForShopify(shopifyAppUrl);

    // State format: pluginId|encodedShopifyAppUrl
    const encodedShopifyUrl = encodeURIComponent(shopifyAppUrl);
    const state = `${pluginId}|${encodedShopifyUrl}`;

    console.log(`[SHOPIFY] Génération URL auth avec state: ${state.substring(0, 80)}...`);

    return oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: ['https://www.googleapis.com/auth/webmasters.readonly'],
      state: state,
    });
  }

  /**
   * NOUVELLE: Callback Shopify (sépare de WordPress)
   */
  async handleShopifyCallback(code: string, state: string) {
    console.log(`[SHOPIFY] Callback Shopify avec state: ${state}`);

    // Extraire l'URL Shopify du state
    const parts = state.split('|');
    if (parts.length < 2) {
      throw new Error('State Shopify invalide');
    }

    const pluginId = parts[0];
    const shopifyAppUrl = decodeURIComponent(parts[1]);

    // Créer client avec le redirect_uri Shopify
    const oauth2Client = this.getOAuthClientForShopify(shopifyAppUrl);

    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.access_token || !tokens.refresh_token) {
      throw new Error('Impossible d\'obtenir les tokens Shopify');
    }

    console.log(' Tokens Shopify obtenus avec succès');

    return {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expiry_date: tokens.expiry_date || Date.now() + (3600 * 1000),
      pluginId: pluginId,
      shopifyAppUrl: shopifyAppUrl
    };
  }

  /**
   * EXISTANT: Vérifie si c'est un client Shopify (AMÉLIORÉ)
   */
  async isShopifyCustomer(state: string): Promise<{ isShopify: boolean, shopifyAppUrl: string }> {
    try {
      const cleanState = state.split('|')[0];
      const customer = await this.customerService.checkPluginId(cleanState);

      console.log(' Vérification type client:', {
        website: customer.data.website,
        appType: customer.data.appType,
        stateOriginal: state,
        stateClean: cleanState
      });

      // 1. Vérifier par l'URL du site
      if (customer.data.website && (
        customer.data.website.includes('.myshopify.com') ||
        customer.data.website.includes('myshopify.io') ||
        customer.data.website.includes('shopify.com')
      )) {
        console.log(' Détecté Shopify par URL du site');
        return { isShopify: true, shopifyAppUrl: customer.data.website };
      }

      // 2. Vérifier par le champ appType
      if (customer.data.appType && (
        customer.data.appType.toLowerCase() === 'shopify' ||
        customer.data.appType.toLowerCase() === 'shopify_app'
      )) {
        console.log(' Détecté Shopify par appType');
        return { isShopify: true, shopifyAppUrl: customer.data.website };
      }

      // 3. Vérifier si le state contient une URL Shopify (NOUVEAU: meilleure détection)
      if (state.includes('|')) {
        const parts = state.split('|');
        if (parts.length >= 2) {
          let shopifyUrlPart = parts[1];

          // Décoder si encodé
          if (shopifyUrlPart.includes('%')) {
            try {
              shopifyUrlPart = decodeURIComponent(shopifyUrlPart);
            } catch (e) {
              console.warn(' Erreur décodage URL:', e);
            }
          }

          // Vérifier plusieurs formats d'URL Shopify
          const isShopifyUrl =
            shopifyUrlPart.includes('.myshopify.com') ||
            shopifyUrlPart.includes('shopify.com') ||
            shopifyUrlPart.includes('trycloudflare.com') ||
            shopifyUrlPart.startsWith('http');

          if (isShopifyUrl) {
            console.log(' Détecté Shopify par format du state');
            console.log('   URL détectée:', shopifyUrlPart.substring(0, 80));
            return { isShopify: true, shopifyAppUrl: shopifyUrlPart };
          }
        }
      }

      console.log(' Client non-Shopify détecté (WordPress par défaut)');
      return { isShopify: false, shopifyAppUrl: customer.data.website };

    } catch (error) {
      console.warn(' Erreur vérification Shopify:', error.message);
      return { isShopify: false, shopifyAppUrl: '' };
    }
  }

  /**
   * EXISTANT: Extrait l'URL Shopify (AMÉLIORÉ)
   */
  async extractShopifyAppUrl(state: string): Promise<string> {
    try {
      console.log(' Extraction URL Shopify depuis state:', state);

      // 1. Essayer depuis le state (format: pluginId|shopifyAppUrl)
      const parts = state.split('|');
      if (parts.length >= 2) {
        let extractedUrl = parts[1];

        console.log(' URL brute extraite:', extractedUrl);

        // Décoder l'URL si elle est encodée
        if (extractedUrl.includes('%')) {
          try {
            extractedUrl = decodeURIComponent(extractedUrl);
            console.log(' URL décodée:', extractedUrl);
          } catch (e) {
            console.warn(' Erreur décodage URL:', e);
          }
        }

        // Nettoyer et valider l'URL
        if (extractedUrl) {
          // Supprimer les éventuels caractères spéciaux
          extractedUrl = extractedUrl.trim();

          // Ajouter https:// si manquant
          if (!extractedUrl.startsWith('http')) {
            extractedUrl = 'https://' + extractedUrl.replace(/^(https?:\/\/)?/, '');
          }

          // Supprimer le "/shop=" à la fin s'il existe (BUG FIX)
          extractedUrl = extractedUrl.replace(/\/shop=$/, '').replace(/\/$/, '');

          // S'assurer que c'est une URL valide
          if (extractedUrl.includes('://') &&
            (extractedUrl.includes('trycloudflare.com') ||
              extractedUrl.includes('.myshopify.com') ||
              extractedUrl.includes('shopify.com') ||
              extractedUrl.includes('localhost'))) {

            console.log(' URL Shopify finale:', extractedUrl);
            return extractedUrl;
          }
        }
      }

      // 2. Fallback: depuis les données customer
      const cleanState = parts[0];
      const customer = await this.customerService.checkPluginId(cleanState);

      if (customer.data.website) {
        console.log(' URL Shopify depuis customer.website:', customer.data.website);
        return customer.data.website.replace(/\/shop=$/, '').replace(/\/$/, '');
      }

      // 3. Fallback absolu (pour tests seulement)
      console.log(' Aucune URL Shopify valide trouvée, utilisation fallback');
      return 'https://buddy-components-copies-exotic.trycloudflare.com';

    } catch (error) {
      console.error(' Erreur extraction URL Shopify:', error);
      return 'https://buddy-components-copies-exotic.trycloudflare.com';
    }
  }
}