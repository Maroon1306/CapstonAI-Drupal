import { IsNotEmpty } from 'class-validator';

export class CreateSubscriptionDto {
  @IsNotEmpty()
  idProduct: string;

  @IsNotEmpty()
  pluginId: string;
}
