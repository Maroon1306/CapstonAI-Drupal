import { IsNotEmpty } from 'class-validator';

export class CreatePaymentIntentDto {
  @IsNotEmpty()
  idProduct: string;

  @IsNotEmpty()
  pluginId: string;
}
