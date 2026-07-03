import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CustomerModule } from '../customer/customer.module';
import config from '../config';
import { SubscriptionModule } from '../subscription/subscription.module';
import { ScraperModule } from '../scraper/scraper.module';
import { ImageModule } from '../image/image.module';
import { AuthenticationModule } from 'src/authentication/authentication.module';
import { JwtModule } from '@nestjs/jwt';
import { StripeModule } from 'src/stripe/stripe.module';
import { LicenseModule } from 'src/license/license.module';
import { PaymentIntentModule } from 'src/payment-intent/payment-intent.module';
import { EmailModule } from 'src/email/email.module';
import { GscModule } from 'src/gsc/gsc.module';
import { TokenHistoryModule } from 'src/token-history/token-history.module';
import { NotificationsModule } from 'src/notifications/notifications.module';

@Module({
  imports: [
    JwtModule.register(config.jwt),
    TypeOrmModule.forRoot(config.typeorm),
    NotificationsModule,
    AuthenticationModule,
    CustomerModule,
    EmailModule,
    GscModule,
    ImageModule,
    LicenseModule,
    PaymentIntentModule,
    ScraperModule,
    StripeModule,
    SubscriptionModule,
    TokenHistoryModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
