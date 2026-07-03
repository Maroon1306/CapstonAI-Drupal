import { Injectable } from '@nestjs/common';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Subscription } from '../_typeorm/entities';
import { Repository } from 'typeorm';
import Stripe from 'stripe';

@Injectable()
export class SubscriptionService {
  private stripe: Stripe;

  constructor(
    @InjectRepository(Subscription)
    private subscriptionRepo: Repository<Subscription>,
  ) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: process.env.STRIPE_API_VERSION as any,
    });
  }

  async create(data: CreateSubscriptionDto) {
    try {
      const subscription = this.subscriptionRepo.create(data);
      await this.subscriptionRepo.save(subscription);

      return {
        status: 'success',
        message: 'Subscription_created',
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Subscription_created_error',
      };
    }
  }

  // findAll() {
  //   return this.subscriptionRepo.find({ where: { sta: true } });
  // }

  findOne(id: string) {
    if (!id) {
      return null;
    }
    return this.subscriptionRepo.findOne({ where: { id } });
  }

  findOneByStripeId(stripeSubscriptionId: string) {
    if (!stripeSubscriptionId) {
      return null;
    }
    return this.subscriptionRepo.findOne({ where: { stripeSubscriptionId } });
  }

  async deactivationSubscription(id: string) {
    if (!id) {
      return null;
    }

    const subscription = await this.subscriptionRepo.findOne({ where: { id } });
    if (!subscription) {
      throw new Error('Subscription not found');
    }
    try {
      await this.stripe.subscriptions.update(
        subscription.stripeSubscriptionId,
        {
          cancel_at_period_end: true,
        },
      );

      return {
        status: 'success',
        message: 'Subscription_deactivated',
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Subscription_deactivated_error',
      };
    }
  }
}
