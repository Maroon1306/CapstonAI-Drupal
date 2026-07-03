import { IsNotEmpty } from 'class-validator';

export class CreateSubscriptionDto {
  @IsNotEmpty()
  stripeAccountId: string;

  @IsNotEmpty()
  stripeSubscriptionId: string;

  @IsNotEmpty()
  status: string;

  currentPeriodStart?: Date;

  currentPeriodEnd?: Date;

  @IsNotEmpty()
  cancelAtPeriodEnd: boolean;

  canceledAt?: Date;

  @IsNotEmpty()
  priceId: string;
}
