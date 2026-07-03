import { forwardRef, Module } from '@nestjs/common';
import { ImageService } from './image.service';
import { ImageController } from './image.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AltImage, ConversionImage } from '../_typeorm/entities';
import { CustomerModule } from '../customer/customer.module';
import { TokenHistoryModule } from 'src/token-history/token-history.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AltImage, ConversionImage]),
    forwardRef(() => CustomerModule),
    TokenHistoryModule,
  ],
  controllers: [ImageController],
  providers: [ImageService],
  exports: [ImageService],
})
export class ImageModule {}
