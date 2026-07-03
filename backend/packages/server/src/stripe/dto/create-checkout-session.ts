import { IsNotEmpty } from 'class-validator';

export class CreateCheckoutSessionDto {
  @IsNotEmpty()
  priceProductId: string;

  @IsNotEmpty()
  pluginId: string;
}
