import {
  CartItem,
  CartSummary,
  DeliverySlot,
  OrderPricing,
  PRICING_RULES,
} from '../../domain';

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateCartSummary(items: readonly CartItem[]): CartSummary {
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const uniqueItemCount = items.length;
  const subtotal = roundCurrency(
    items.reduce((acc, item) => acc + item.product.price * item.quantity, 0),
  );
  const discount = roundCurrency(
    items.reduce((acc, item) => {
      if (item.product.originalPrice && item.product.originalPrice > item.product.price) {
        return acc + (item.product.originalPrice - item.product.price) * item.quantity;
      }
      return acc;
    }, 0),
  );

  const deliveryFee =
    subtotal === 0 || subtotal >= PRICING_RULES.FREE_DELIVERY_THRESHOLD
      ? 0
      : PRICING_RULES.STANDARD_DELIVERY_FEE;
  const tax = roundCurrency(subtotal * PRICING_RULES.TAX_RATE);
  const total = roundCurrency(subtotal + deliveryFee + tax);
  const amountToFreeDelivery =
    subtotal >= PRICING_RULES.FREE_DELIVERY_THRESHOLD
      ? 0
      : roundCurrency(PRICING_RULES.FREE_DELIVERY_THRESHOLD - subtotal);

  return {
    itemCount,
    uniqueItemCount,
    subtotal,
    discount,
    deliveryFee,
    tax,
    total,
    freeDeliveryThreshold: PRICING_RULES.FREE_DELIVERY_THRESHOLD,
    amountToFreeDelivery,
  };
}

export function calculateOrderPricing(
  items: readonly CartItem[],
  deliverySlot: DeliverySlot,
  promoCode?: string,
): {pricing: OrderPricing; normalizedPromo: string | null} {
  const subtotal = roundCurrency(
    items.reduce((acc, item) => acc + item.product.price * item.quantity, 0),
  );

  const normalizedPromo = promoCode ? promoCode.trim().toUpperCase() : '';
  const promoRate = normalizedPromo ? PRICING_RULES.PROMO_CODES[normalizedPromo] ?? 0 : 0;
  const discount = roundCurrency(subtotal * promoRate);
  const discountedSubtotal = roundCurrency(Math.max(0, subtotal - discount));

  const baseDeliveryFee =
    discountedSubtotal >= PRICING_RULES.FREE_DELIVERY_THRESHOLD
      ? 0
      : PRICING_RULES.STANDARD_DELIVERY_FEE;
  const expressSurcharge =
    deliverySlot === 'express_30m' ? PRICING_RULES.EXPRESS_DELIVERY_SURCHARGE : 0;
  const deliveryFee = roundCurrency(baseDeliveryFee + expressSurcharge);

  const tax = roundCurrency(discountedSubtotal * PRICING_RULES.TAX_RATE);
  const total = roundCurrency(discountedSubtotal + deliveryFee + tax);

  return {
    pricing: {
      subtotal,
      discount,
      deliveryFee,
      tax,
      total,
    },
    normalizedPromo: promoRate > 0 ? normalizedPromo : null,
  };
}
