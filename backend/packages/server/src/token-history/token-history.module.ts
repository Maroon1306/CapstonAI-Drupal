import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TokenHistory } from 'src/_typeorm/entities/token.entity';
import { TokenHistoryController } from './token-history.controller';
import { TokenHistoryService } from './token-history.service';
import { LicenseModule } from 'src/license/license.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TokenHistory]),
    LicenseModule,
  ],
  controllers: [TokenHistoryController],
  providers: [TokenHistoryService],
  exports: [TokenHistoryService],
})
export class TokenHistoryModule {}
