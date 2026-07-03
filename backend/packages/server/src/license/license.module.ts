import { Module } from '@nestjs/common';
import { LicenseService } from './license.service';
import { LicenseController } from './license.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer, License } from 'src/_typeorm/entities';
import { SubscriptionModule } from 'src/subscription/subscription.module';
import { PaymentIntentModule } from 'src/payment-intent/payment-intent.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([License, Customer]),
    SubscriptionModule,
    PaymentIntentModule,
  ],
  controllers: [LicenseController],
  providers: [LicenseService],
  exports: [LicenseService],
})
export class LicenseModule {}
