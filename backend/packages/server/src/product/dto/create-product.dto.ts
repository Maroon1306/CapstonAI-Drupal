import { IsNotEmpty } from 'class-validator';
import { TypeProduct } from 'src/_typeorm/migrations/1753817439009-prices-products';

export class CreateProductDto {
  @IsNotEmpty()
  cardData: string;

  @IsNotEmpty()
  stripeProductId: string;

  @IsNotEmpty()
  name: string;

  description?: string;

  @IsNotEmpty()
  type: TypeProduct;
}
