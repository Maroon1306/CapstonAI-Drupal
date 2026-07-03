export const currencies = [
  { name: 'USD', value: 'USD' }, // Dollar américain
  { name: 'CAD', value: 'CAD' }, // Dollar canadien
  { name: 'GBP', value: 'GBP' }, // Livre sterling
  { name: 'AUD', value: 'AUD' }, // Dollar australien
  { name: 'EUR', value: 'EUR' }, // Euro
  { name: 'CZK', value: 'CZK' }, // Couronne tchèque
  { name: 'DKK', value: 'DKK' }, // Couronne danoise
  { name: 'MYR', value: 'MYR' }, // Ringgit malaisien
  { name: 'NZD', value: 'NZD' }, // Dollar néo-zélandais
  { name: 'NOK', value: 'NOK' }, // Couronne norvégienne
  { name: 'PLN', value: 'PLN' }, // Zloty polonais
  { name: 'SGD', value: 'SGD' }, // Dollar de Singapour
  { name: 'SEK', value: 'SEK' }, // Couronne suédoise
  { name: 'CHF', value: 'CHF' }, // Franc suisse
];

export const paymentTypes = [
  { name: 'One time', value: 'one_time' },
  { name: 'Subscription', value: 'subscription' },
];

const currencySymbols: Record<string, string> = {
  USD: '$',
  CAD: 'CA$',
  GBP: '£',
  AUD: 'A$',
  EUR: '€',
  CZK: 'Kč',
  DKK: 'kr',
  MYR: 'RM',
  NZD: 'NZ$',
  NOK: 'kr',
  PLN: 'zł',
  SGD: 'S$',
  SEK: 'kr',
  CHF: 'CHF',
};

export const getCurrencySymbol = (currencyCode: string) =>
  currencySymbols[currencyCode.toUpperCase()] || currencyCode;
