import { forwardRef, Module } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CustomerController } from './customer.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from '../_typeorm/entities';
import { ScraperModule } from 'src/scraper/scraper.module';
import { LicenseModule } from 'src/license/license.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Customer]),
    LicenseModule,
    forwardRef(() => ScraperModule),
  ],
  controllers: [CustomerController],
  exports: [CustomerService],
  providers: [CustomerService],
})
export class CustomerModule {}
