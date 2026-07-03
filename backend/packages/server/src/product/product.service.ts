import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Price, Product } from 'src/_typeorm/entities';
import { TypeProduct } from 'src/_typeorm/migrations/1753817439009-prices-products';
import Stripe from 'stripe';
import { Repository } from 'typeorm';

@Injectable()
export class ProductService {
  private stripe: Stripe;

  constructor(
    @InjectRepository(Product) private productRepo: Repository<Product>,
    @InjectRepository(Price) private priceRepo: Repository<Price>,
  ) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: process.env.STRIPE_API_VERSION as any,
    });
  }

  async getByProductId(id: string) {
    return this.productRepo.findOne({ where: { id } });
  }

  async getProducts() {
    return this.productRepo.find({ where: { isActive: true } });
  }

  async getPrices() {
    return this.priceRepo.find({
      where: { isActive: true },
      relations: ['product'],
    });
  }

  async getPrice(priceId: string) {
    if (!priceId) {
      return null;
    }
    return this.priceRepo.findOne({
      where: { id: priceId },
      relations: ['product'],
    });
  }

  async getPriceByStripePriceId(stripePriceId: string) {
    if (!stripePriceId) {
      return null;
    }
    return this.priceRepo.findOne({
      where: { stripePriceId },
    });
  }

  async handleProduct(product: Stripe.Product) {
    const existingProduct = await this.productRepo.findOne({
      where: { stripeProductId: product.id },
    });

    if (existingProduct) {
      // Mise à jour
      await this.productRepo.update(
        { stripeProductId: product.id },
        {
          name: product.name,
          description: product.description ?? '',
          isActive: product.active,
        },
      );
    } else {
      // Création
      await this.productRepo.save({
        stripeProductId: product.id,
        name: product.name,
        description: product.description ?? '',
        isActive: product.active,
      });
    }
  }

  async handlePrice(price: Stripe.Price) {
    console.log({ price });

    const product = await this.productRepo.findOneBy({
      stripeProductId:
        typeof price.product === 'string' ? price.product : price.product.id,
    });

    if (!product) {
      throw new Error(
        `Product not found for Stripe Product ID ${price.product}`,
      );
    }

    const existingPrice = await this.priceRepo.findOne({
      where: { stripePriceId: price.id },
    });

    if (existingPrice) {
      // Mise à jour
      await this.priceRepo.update(
        { stripePriceId: price.id },
        {
          currency: price.currency,
          unitAmount: price.unit_amount / 100,
          interval: price.recurring?.interval ?? null,
          token: Number(price.metadata?.token ?? 0),
          type:
            price.type === 'recurring'
              ? TypeProduct.recurring
              : TypeProduct.one_time,
          product,
        },
      );
    } else {
      // Création
      await this.priceRepo.save({
        productId: product.id,
        stripePriceId: price.id,
        unitAmount: price.unit_amount / 100,
        token: 0,
        currency: price.currency,
        type:
          price.type === 'recurring'
            ? TypeProduct.recurring
            : TypeProduct.one_time,
        interval: price.recurring?.interval ?? null,
        isActive: price.active,
      });
    }
  }

  async handlePaymentLink(paymentLink: Stripe.PaymentLink) {
    console.log({ paymentLink });

    if (!paymentLink.active) {
      return;
    }

    const retrieved = await this.stripe.paymentLinks.retrieve(paymentLink.id, {
      expand: ['line_items.data.price'],
    });
    const firstItem = retrieved.line_items?.data[0];
    const stripePriceId = firstItem?.price?.id;

    const price = await this.priceRepo.findOne({
      where: { stripePriceId },
    });

    if (!price) {
      throw new Error(`Price not found for Stripe Price ID`);
    }

    await this.priceRepo.update(
      { id: price.id },
      {
        paymentLinkUrl: paymentLink.url,
      },
    );
  }
}
