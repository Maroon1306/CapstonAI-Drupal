import { IsNotEmpty } from 'class-validator';

export class CreatePaymentIntentDto {
  @IsNotEmpty()
  stripeAccountId: string;

  @IsNotEmpty()
  stripePaymentIntentId: string;

  @IsNotEmpty()
  status: string;

  paidAt?: Date;

  @IsNotEmpty()
  isRefunded: boolean;

  @IsNotEmpty()
  priceId: string;
}
