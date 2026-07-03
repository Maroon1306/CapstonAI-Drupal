import { IsEnum, IsOptional } from 'class-validator';
import { CustomerType } from '../../_typeorm/migrations/1743281079737-customers';

export class CreateCustomerDto {
  @IsOptional()
  @IsEnum(CustomerType)
  status: CustomerType;
}
