import {DeliverySlot, PaymentMethod} from '../models/Order';

export const PRICING_RULES = {
  FREE_DELIVERY_THRESHOLD: 35.0,
  STANDARD_DELIVERY_FEE: 4.99,
  EXPRESS_DELIVERY_SURCHARGE: 2.99,
  TAX_RATE: 0.06,
  PROMO_CODES: {
    FRESH10: 0.1,
    SMART15: 0.15,
  } as Record<string, number>,
} as const;

export const DELIVERY_SLOT_OPTIONS: readonly {
  readonly id: DeliverySlot;
  readonly label: string;
  readonly etaText: string;
  readonly extraFee: number;
}[] = [
  {
    id: 'express_30m',
    label: 'Express 30 mins',
    etaText: 'Arrives within 30 mins',
    extraFee: PRICING_RULES.EXPRESS_DELIVERY_SURCHARGE,
  },
  {
    id: 'morning_8_11',
    label: 'Morning (8 AM – 11 AM)',
    etaText: 'Scheduled morning window',
    extraFee: 0,
  },
  {
    id: 'afternoon_12_3',
    label: 'Afternoon (12 PM – 3 PM)',
    etaText: 'Scheduled afternoon window',
    extraFee: 0,
  },
  {
    id: 'evening_5_8',
    label: 'Evening (5 PM – 8 PM)',
    etaText: 'Scheduled evening window',
    extraFee: 0,
  },
];

export const PAYMENT_METHOD_OPTIONS: readonly {
  readonly id: PaymentMethod;
  readonly label: string;
  readonly subtitle: string;
}[] = [
  {
    id: 'card',
    label: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, Amex',
  },
  {
    id: 'apple_pay',
    label: 'Apple Pay / Wallet',
    subtitle: 'One-tap express payment',
  },
  {
    id: 'upi',
    label: 'Instant Bank / UPI',
    subtitle: 'Zero-fee instant transfer',
  },
  {
    id: 'cash_on_delivery',
    label: 'Cash on Delivery',
    subtitle: 'Pay when groceries arrive',
  },
];
