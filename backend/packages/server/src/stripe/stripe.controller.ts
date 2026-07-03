import { Controller, Post, Req, Res, Body, Put } from '@nestjs/common';
import { StripeService } from './stripe.service';
import Stripe from 'stripe';
import { Request, Response } from 'express';
import { ProductService } from 'src/product/product.service';
import { ApiOperation } from '@nestjs/swagger';
import { SlackNotificationService } from 'src/notifications/slack.service';
import { SlackCategory, SlackEvent } from 'src/notifications/slack.types';

@Controller('stripe')
export class StripeController {
  private stripe: Stripe;

  constructor(
    private readonly stripeService: StripeService,
    private productService: ProductService,
    private readonly slackNotificationService: SlackNotificationService,
  ) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: process.env.STRIPE_API_VERSION as any,
    });
  }

  @Post('/webhook')
  @ApiOperation({ summary: 'Manage Stripe webhooks' })
  async handleStripeWebhook(@Req() req: Request, @Res() res: Response) {
    console.log('📨 Webhook endpoint hit'); // Vérifie que ce message s'affiche

    const sig = req.headers['stripe-signature'];
    const rawBody = (req as any).body; // car express.raw() est utilisé

    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET,
      );
    } catch (err: any) {
      console.error('❌ Webhook signature error:', err.message);
      this.slackNotificationService.notify(
        SlackCategory.CRITICAL,
        SlackEvent.WEBHOOK_SIGNATURE_INVALID,
        {
          source: 'stripe',
          error: err.message,
          ip: req.ip,
        },
      );
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // ✅ Utilisation de event pour éviter le warning
    console.log('📦 Stripe event received:', event.type);

    console.log({ event });
    console.log('=====> ', event.data.object);
    const session = event.data.object as Stripe.Checkout.Session;
    // const paymentId = session.metadata.paymentId;

    // switch (event.type) {

    //   case 'checkout.session.expired':
    //     // Paiement non finalisé → update DB (status = expired)
    //     await this.paymentService.updatePaymentStatus(
    //       paymentId,
    //       StatusType.cancel,
    //     );
    //     break;

    //   case 'payment_intent.payment_failed':
    //     const paymentIntent = event.data.object;
    //     console.error(
    //       '⚠️ Paiement échoué :',
    //       paymentIntent.last_payment_error?.message,
    //     );

    //     // Update DB avec status = "failed" si nécessaire
    //     await this.paymentService.updatePaymentStatus(
    //       paymentId,
    //       StatusType.failed,
    //     );
    //     break;

    //     case 'customer.subscription.deleted':
    //       // ➤ Marque l’abonnement comme annulé dans ta base
    //       break;
    //   }

    //   default:
    //     console.log(`Unhandled event type ${event.type}`);
    // }

    switch (event.type) {
      case 'product.created':
      case 'product.updated':
        await this.productService.handleProduct(
          event.data.object as Stripe.Product,
        );
        break;

      case 'price.created':
      case 'price.updated':
        await this.productService.handlePrice(
          event.data.object as Stripe.Price,
        );
        break;

      case 'payment_link.created':
      case 'payment_link.updated':
        await this.productService.handlePaymentLink(event.data.object);
        break;

      case 'checkout.session.completed':
        await this.stripeService.receivePayment(event);
        break;

      case 'refund.created':
        break;

      case 'customer.subscription.updated':
        await this.stripeService.handleSubscriptionUpdated(
          event.data.object as Stripe.Subscription,
        );
        break;

      case 'customer.subscription.deleted':
        await this.stripeService.handleSubscriptionDeleted(
          event.data.object as Stripe.Subscription,
        );
        break;

      case 'payment_intent.payment_failed':
        await this.stripeService.handlePaymentFailed(
          event.data.object as Stripe.PaymentIntent,
        );
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.status(200).send('✅ Webhook processed');
  }

  @Post('/generate')
  @ApiOperation({ summary: 'Generate License' })
  generateLicense(
    @Body()
    data: {
      priceId: string;
      email: string;
      stripeSubscriptionId?: string;
      stripePaymentIntentId?: string;
    }
  ) {
    return this.stripeService.generateLicenseWithoutStripe(data);
  }

  @Put('/check-product')
  @ApiOperation({ summary: 'Check all products' })
  checkAllProducts() {
    return this.stripeService.checkAllProducts();
  }

  @Put('/check-prices')
  @ApiOperation({ summary: 'Check all prices' })
  checkAllPrices() {
    return this.stripeService.checkAllPrices();
  }

  @Post('/check-mail')
  @ApiOperation({ summary: 'Check email' })
  async checkMail(
    @Body()
    data: {
      email: string;
    }) {
    return this.stripeService.checkEmail(data.email);
  }
}
