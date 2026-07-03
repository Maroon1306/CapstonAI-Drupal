import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Subscription } from 'src/_typeorm/entities';
import Stripe from 'stripe';
import { Repository } from 'typeorm';
import { getSubscriptionPeriodEnd } from 'src/utils/subscription';
import { ProductService } from 'src/product/product.service';
import { SubscriptionService } from 'src/subscription/subscription.service';
import { PaymentIntentService } from 'src/payment-intent/payment-intent.service';
import { LicenseService } from 'src/license/license.service';
import { EmailService } from 'src/email/email.service';
import { SlackNotificationService } from 'src/notifications/slack.service';
import { SlackCategory, SlackEvent } from 'src/notifications/slack.types';

@Injectable()
export class StripeService {
  private stripe: Stripe;

  constructor(
    @InjectRepository(Subscription)
    private subscriptionRepo: Repository<Subscription>,

    private productService: ProductService,
    private subscriptionService: SubscriptionService,
    private paymentIntentService: PaymentIntentService,
    private licenseService: LicenseService,
    private emailService: EmailService,
    private readonly slackNotificationService: SlackNotificationService,
  ) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: process.env.STRIPE_API_VERSION as any,
    });
  }

  async handleSubscriptionUpdated(stripeSubscription: Stripe.Subscription) {
    await this.subscriptionRepo.update(
      { stripeSubscriptionId: stripeSubscription.id },
      {
        cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
        canceledAt: new Date(stripeSubscription.cancel_at * 1000),
        status: stripeSubscription.status,
      },
    );
  }

  async handleSubscriptionDeleted(stripeSubscription: Stripe.Subscription) {
    const canceledAt = stripeSubscription.canceled_at
      ? new Date(stripeSubscription.canceled_at * 1000)
      : new Date();

    await this.subscriptionRepo.update(
      { stripeSubscriptionId: stripeSubscription.id },
      {
        status: stripeSubscription.status,
        canceledAt,
      },
    );

    this.slackNotificationService.notify(
      SlackCategory.BUSINESS,
      SlackEvent.SUBSCRIPTION_CANCELED,
      {
        subscriptionId: stripeSubscription.id,
        customer: String(stripeSubscription.customer ?? ''),
        status: stripeSubscription.status,
      },
    );
  }

  async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    this.slackNotificationService.notify(
      SlackCategory.CRITICAL,
      SlackEvent.PAYMENT_FAILED,
      {
        paymentIntentId: paymentIntent.id,
        customer: String(paymentIntent.customer ?? ''),
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        error: paymentIntent.last_payment_error?.message ?? 'unknown',
      },
    );
  }

  async receivePayment(event) {
    const session = event.data.object as Stripe.Checkout.Session;

    console.log({ session });
    const customerEmail = session.customer_details?.email;

    const lineItems = await this.stripe.checkout.sessions.listLineItems(
      session.id,
      {
        limit: 1,
      },
    );

    const priceId = lineItems.data[0]?.price?.id;

    const price = await this.productService.getPriceByStripePriceId(priceId);

    if (session.mode === 'subscription') {
      const subscriptionId = session.subscription as string;

      const stripeSubcription = await this.stripe.subscriptions.retrieve(
        subscriptionId,
        {
          expand: ['latest_invoice', 'items.data.price.product'],
        },
      );

      const periodEnd = getSubscriptionPeriodEnd({
        billingCycleAnchor: stripeSubcription.billing_cycle_anchor,
        interval: stripeSubcription.items.data[0].plan.interval,
        intervalCount: stripeSubcription.items.data[0].plan.interval_count,
      });

      await this.subscriptionService.create({
        stripeAccountId: customerEmail,
        stripeSubscriptionId: session.subscription as string,
        status: session.payment_status,
        cancelAtPeriodEnd: stripeSubcription.cancel_at_period_end,
        priceId: price.id,
        currentPeriodStart: new Date(stripeSubcription.start_date * 1000),
        currentPeriodEnd: periodEnd,
        canceledAt: stripeSubcription.canceled_at
          ? new Date(stripeSubcription.canceled_at * 1000)
          : null,
      });

      this.slackNotificationService.notify(
        SlackCategory.BUSINESS,
        SlackEvent.SUBSCRIPTION_CREATED,
        {
          customer: customerEmail,
          subscriptionId: session.subscription as string,
          priceId: price.id,
          status: session.payment_status,
        },
      );
    }

    if (session.mode === 'payment') {
      const paymentIntentId = session.payment_intent as string;

      const stripePaymentIntent =
        await this.stripe.paymentIntents.retrieve(paymentIntentId);

      console.log({ stripePaymentIntent });

      await this.paymentIntentService.create({
        stripeAccountId: customerEmail,
        stripePaymentIntentId: session.payment_intent as string,
        status: session.payment_status,
        paidAt: new Date(session.created * 1000),
        isRefunded: session.status === 'complete',
        priceId: price.id,
      });
    }

    // 🧾 Génère une licence unique (encore non activée)
    const licenseKey = await this.licenseService.generateLicense({
      priceId: price.id,
      email: customerEmail,
      stripeSubscriptionId: session.subscription as string,
      stripePaymentIntentId: session.payment_intent as string,
    });

    this.slackNotificationService.notify(
      SlackCategory.BUSINESS,
      SlackEvent.LICENSE_GENERATED,
      {
        email: customerEmail,
        licenseKey,
        priceId: price.id,
        mode: session.mode,
      },
    );

    // // 📧 Envoie la licence par email
    await this.emailService.sendActivationKey(customerEmail, licenseKey);
  }

  async generateLicenseWithoutStripe(data: {
    priceId: string;
    email: string;
    stripeSubscriptionId?: string;
    stripePaymentIntentId?: string;
  }) {
    const price = await this.productService.getPriceByStripePriceId(data.priceId);

    // 🧾 Génère une licence unique (encore non activée)
    const licenseKey = await this.licenseService.generateLicense({
      priceId: price.id,
      email: data.email,
      stripeSubscriptionId: null,
      stripePaymentIntentId: null,
    });

    // // 📧 Envoie la licence par email
    await this.emailService.sendActivationKey(data.email, licenseKey);
  }

  async checkAllProducts() {
    const products = await this.stripe.products.list({ limit: 100 });

    if (products.data.length === 0) {
      return {
        status: 'error',
        message: 'No products found',
      };
    }

    for (const product of products.data) {
      await this.productService.handleProduct(product as Stripe.Product);
    }

    return {
      status: 'success',
      message: 'Products checked',
    };
  }

  async checkAllPrices() {
    const prices = await this.stripe.prices.list({ limit: 100 });

    if (prices.data.length === 0) {
      return {
        status: 'error',
        message: 'No prices found',
      };
    }

    for (const price of prices.data) {
      const priceId = price.id;

      const existed = await this.productService.getPriceByStripePriceId(
        priceId,
      );

      if (!existed) {
        await this.productService.handlePrice(price);
      }
    }

    return {
      status: 'success',
      message: 'Prices checked',
    };
  }

  async checkEmail(email: string) {
    await this.emailService.sendActivationKey(email, "XXXXX-XXXXX-XXXXX-XXXXX");
  }
}
