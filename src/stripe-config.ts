export interface StripeProduct {
  priceId: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  mode: 'payment' | 'subscription';
}

export const STRIPE_PRODUCTS: StripeProduct[] = [
  {
    priceId: 'price_1TB6ZOQ8YA71t8e3KRyxIqrl',
    name: 'NICET Fire Alarm Training',
    description: 'Bilingual training course for NICET Fire Alarm Systems Level I exam preparation.',
    price: 49.00,
    currency: 'usd',
    mode: 'payment'
  }
];

export const getProductByPriceId = (priceId: string): StripeProduct | undefined => {
  return STRIPE_PRODUCTS.find(product => product.priceId === priceId);
};