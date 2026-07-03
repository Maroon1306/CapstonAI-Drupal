import { Module } from '@nestjs/common';
import { StripeService } from './stripe.service';
import { StripeController } from './stripe.controller';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subscription } from 'src/_typeorm/entities';
import { ProductModule } from 'src/product/product.module';
import { AccountModule } from 'src/account/account.module';
import { CustomerModule } from 'src/customer/customer.module';
import { LicenseModule } from 'src/license/license.module';
import { SubscriptionModule } from 'src/subscription/subscription.module';
import { PaymentIntentModule } from 'src/payment-intent/payment-intent.module';
import { EmailModule } from 'src/email/email.module';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([Subscription]),
    ProductModule,
    AccountModule,
    CustomerModule,
    LicenseModule,
    SubscriptionModule,
    PaymentIntentModule,
    EmailModule,
  ],
  controllers: [StripeController],
  providers: [StripeService],
  exports: [StripeService],
})
export class StripeModule {}
