import { addDays, addWeeks, addMonths, addYears } from 'date-fns';

interface ISubscriptionPeriodParams {
  billingCycleAnchor: number;
  interval: 'day' | 'week' | 'month' | 'year';
  intervalCount?: number;
}

export const getSubscriptionPeriodEnd = ({
  billingCycleAnchor,
  interval,
  intervalCount = 1,
}: ISubscriptionPeriodParams): Date => {
  const startDate = new Date(billingCycleAnchor * 1000);

  switch (interval) {
    case 'day':
      return addDays(startDate, intervalCount);
    case 'week':
      return addWeeks(startDate, intervalCount);
    case 'month':
      return addMonths(startDate, intervalCount);
    case 'year':
      return addYears(startDate, intervalCount);
    default:
      throw new Error(`Unsupported interval: ${interval}`);
  }
};

const prices = [
  {
    createdAt: '2025-08-03T14:54:58.957Z',
    currency: 'usd',
    id: '40afb8b5-ec65-4bb0-b88e-9471a11a4c10',
    interval: null,
    isActive: true,
    products: {
      cardData:
        '{"name":"OFFRE TEST 1","description":"3 boosts SEO gratuits !","currency":"USD","paymentType":"one_time","monthlyPrice":null,"monthlyToken":null,"annualPrice":null,"annualToken":null,"price":12000,"priceToken":200,"priceDetail":"50 TOKENS","buttonLabel":"BOOSTEZ","actionsTitle":"","notes":"","features":[],"color":"#001D80","backgroundColor":"#ffffff"}',
      createdAt: '2025-08-03T14:54:58.941Z',
      description: '3 boosts SEO gratuits !',
      id: '488db51f-7301-44b3-a2bd-6e2925761fd8',
      isActive: true,
      name: 'OFFRE TEST 1',
      stripeProductId: 'prod_SnecD9Ao8aJjtH',
      type: 'one_time',
      updatedAt: '2025-08-03T14:54:58.941Z',
    },
    productId: '488db51f-7301-44b3-a2bd-6e2925761fd8',
    stripePriceId: 'price_1Rs3JORNBL51aomx1d9op5XZ',
    token: 200,
    unitAmount: 12000,
    updatedAt: '2025-08-03T14:54:58.957Z',
  },
];
