import { forwardRef, Module } from '@nestjs/common';
import { ScraperService } from './scraper.service';
import { ScraperController } from './scraper.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerModule } from '../customer/customer.module';
import { MetaDescription, MetaKeyword, MetaTitle } from '../_typeorm/entities';
import { ImageModule } from 'src/image/image.module';
import { ScraperTitleService } from './scraper-title.service';
import { TokenHistoryModule } from 'src/token-history/token-history.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([MetaTitle, MetaDescription, MetaKeyword]),
    forwardRef(() => CustomerModule),
    ImageModule,
    TokenHistoryModule,
  ],
  controllers: [ScraperController],
  providers: [ScraperService, ScraperTitleService],
  exports: [ScraperService, ScraperTitleService],
})
export class ScraperModule {}
