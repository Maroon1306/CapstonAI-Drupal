import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PaymentIntent } from 'src/_typeorm/entities';
import { Repository } from 'typeorm';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';

@Injectable()
export class PaymentIntentService {
  constructor(
    @InjectRepository(PaymentIntent)
    private paymentIntentRepo: Repository<PaymentIntent>,
  ) {}

  findOne(id: string) {
    if (!id) {
      return null;
    }
    return this.paymentIntentRepo.findOne({ where: { id } });
  }

  findOneByStripeId(stripePaymentIntentId: string) {
    if (!stripePaymentIntentId) {
      return null;
    }
    return this.paymentIntentRepo.findOne({ where: { stripePaymentIntentId } });
  }

  async create(data: CreatePaymentIntentDto) {
    try {
      const subscription = this.paymentIntentRepo.create(data);
      await this.paymentIntentRepo.save(subscription);

      return {
        status: 'success',
        message: 'PaymentIntent_created',
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'PaymentIntent_created_error',
      };
    }
  }
}
