import { Module } from '@nestjs/common';
import { GscService } from './gsc.service';
import { GscController } from './gsc.controller';
import { CustomerModule } from 'src/customer/customer.module';

@Module({
  imports: [CustomerModule],
  controllers: [GscController],
  providers: [GscService],
})
export class GscModule {}
