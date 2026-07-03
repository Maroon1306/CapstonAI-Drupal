import { IsNotEmpty } from 'class-validator';

export class UpdateSubscriptionDto {
  @IsNotEmpty()
  id: string;

  stripeAccountId?: string;

  stripeSubscriptionId?: string;

  stripePriceId?: string;

  status?: string;

  currentPeriodStart?: string;

  currentPeriodEnd?: string;

  cancelAtPeriodEnd?: string;

  canceledAt?: string;
}
