import {
  BadRequestException,
  Controller,
  Get,
  Query,
  Res,
} from '@nestjs/common';
import { GscService } from './gsc.service';
import { Response } from 'express';
import { ApiOperation } from '@nestjs/swagger';

@Controller('gsc')
export class GscController {
  constructor(private readonly gscService: GscService) { }

  // ==================== ENDPOINTS EXISTANTS WORDPRESS ====================

  /**
   * Endpoint WordPress original - NE PAS MODIFIER
   */
  @Get('auth-url')
  @ApiOperation({
    summary: 'Retrieve GSC authentication link for WordPress',
  })
  getAuthUrl(@Query('pluginId') pluginId: string) {
    return { url: this.gscService.getAuthUrl(pluginId) };
  }

  @Get('callbacks')
  async oauthCallback(@Query('code') code: string) {
    const tokens = await this.gscService.exchangeCodeForTokens(code);
    return tokens;
  }

  @Get('sites')
  async getSites(
    @Query('accessToken') accessToken: string,
    @Query('refreshToken') refreshToken: string,
  ) {
    return this.gscService.getSites(accessToken, refreshToken);
  }

  // ==================== ENDPOINTS SHOPIFY ====================

  /**
   * NOUVEL endpoint pour Shopify
   */
  @Get('auth-url-enhanced')
  @ApiOperation({
    summary: 'Retrieve GSC auth link with Shopify support',
  })
  getAuthUrlWithShopify(
    @Query('pluginId') pluginId: string,
    @Query('shopifyAppUrl') shopifyAppUrl?: string,
  ) {
    const url = this.gscService.getAuthUrlWithShopify(pluginId, shopifyAppUrl);

    return {
      url: url,
      note: shopifyAppUrl ? `Shopify URL included in state` : 'Standard WordPress flow',
      stateFormat: shopifyAppUrl ? `Format: ${pluginId}|${shopifyAppUrl.substring(0, 50)}...` : `Format: ${pluginId}`
    };
  }

  // ==================== CALLBACK PRINCIPAL ====================

  /**
   * Callback principal - AMÉLIORÉ mais compatible WordPress
   */
  @Get('callback')
  async googleCallback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Res() res: Response,
  ) {
    if (!code) {
      throw new BadRequestException('Code OAuth manquant');
    }

    try {
      console.log(' GSC Callback reçu:', {
        codeLength: code.length,
        state: state,
        stateLength: state.length,
        timestamp: new Date().toISOString()
      });

      // 1. DÉTECTER si c'est Shopify ou WordPress
      const data = await this.gscService.isShopifyCustomer(state);
      const isShopifyCustomer = data.isShopify;

      console.log(' Type de client détecté:', isShopifyCustomer ? 'SHOPIFY' : 'WORDPRESS');

      // 2. TRAITER LE CALLBACK selon le type
      let callbackResult;

      if (isShopifyCustomer) {
        // SHOPIFY: Utiliser la NOUVELLE méthode
        console.log(' Traitement callback Shopify...');
        callbackResult = await this.gscService.handleShopifyCallback(code, state);
      } else {
        // WORDPRESS: Utiliser l'ANCIENNE méthode (inchangée)
        console.log(' Traitement callback WordPress...');
        callbackResult = await this.gscService.handleGoogleCallback(code, state);
      }

      console.log(' Tokens obtenus avec succès');

      // 3. REDIRIGER selon le type
      if (isShopifyCustomer) {
        // REDIRECTION SHOPIFY CORRIGÉE
        const shopifyAppUrl = await this.gscService.extractShopifyAppUrl(state);

        // URL CORRECTE sans duplication
        const cleanShopifyUrl = shopifyAppUrl.replace(/\/$/, '');

        const redirectUrl = `${cleanShopifyUrl}/api/gsc/callback?` +
          `connected=1` +
          `&access_token=${encodeURIComponent(callbackResult.access_token)}` +
          `&refresh_token=${encodeURIComponent(callbackResult.refresh_token)}` +
          `&expiry_date=${callbackResult.expiry_date}` +
          `&pluginId=${callbackResult.pluginId ? encodeURIComponent(callbackResult.pluginId) : ''}`;

        console.log(` [SHOPIFY] Redirection vers: ${redirectUrl.substring(0, 100)}...`);
        console.log(` Shopify App URL utilisée: ${cleanShopifyUrl}`);

        return res.redirect(redirectUrl);

      } else {
        // REDIRECTION WORDPRESS (INCHANGÉE)
        const customer = await this.gscService.verifyAndExtractSiteFromState(state);

        const redirectUrl = `${customer}/wp-admin/admin.php?page=gsc-dashboard&connected=1` +
          `&access_token=${encodeURIComponent(callbackResult.access_token)}` +
          `&refresh_token=${encodeURIComponent(callbackResult.refresh_token)}` +
          `&expiry_date=${callbackResult.expiry_date}`;

        console.log(` [WORDPRESS] Redirection vers: ${redirectUrl}`);
        return res.redirect(redirectUrl);
      }

    } catch (error) {
      console.error(' GSC callback error:', error.message);

      // Gestion d'erreur AMÉLIORÉE
      try {
        // Essayer Shopify d'abord
        if (state.includes('|')) {
          const parts = state.split('|');
          if (parts.length >= 2) {
            let shopifyAppUrl = parts[1];
            // Décoder l'URL si encodée
            if (shopifyAppUrl.includes('%')) {
              shopifyAppUrl = decodeURIComponent(shopifyAppUrl);
            }

            // Nettoyer l'URL
            shopifyAppUrl = shopifyAppUrl.replace(/\/shop=$/, '').replace(/\/$/, '');

            if (shopifyAppUrl.includes('trycloudflare.com') ||
              shopifyAppUrl.includes('.myshopify.com') ||
              shopifyAppUrl.includes('shopify.com')) {

              console.log(' Erreur Shopify détectée, redirection vers:', shopifyAppUrl);

              return res.redirect(
                `${shopifyAppUrl}/api/gsc/callback?error=gsc_auth_failed&message=${encodeURIComponent(error.message)}`,
              );
            }
          }
        }
      } catch (e) {
        console.error(' Erreur détection client pour erreur:', e);
      }

      // Fallback vers WordPress (comme avant)
      console.log(' Fallback vers WordPress pour erreur');
      return res.redirect(
        `https://ton-site-wp.com/wp-admin/admin.php?page=gsc-dashboard&error=1&message=${encodeURIComponent(error.message)}`,
      );
    }
  }
}