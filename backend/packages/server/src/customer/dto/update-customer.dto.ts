import { IsNotEmpty } from 'class-validator';
import { CustomerType } from '../../_typeorm/migrations/1743281079737-customers';

export class UpdateCustomerDto {
  @IsNotEmpty()
  id: string;

  status?: CustomerType;
}
