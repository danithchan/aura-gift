export type DeliveryArea = "PHNOM_PENH" | "PROVINCE";

// Shipping fees in USD
export const SHIPPING_FEES: Record<DeliveryArea, number> = {
  PHNOM_PENH: 1.5,
  PROVINCE: 2,
};

// Orders with a subtotal (after discounts) of this amount or more ship free
export const FREE_SHIPPING_THRESHOLD = 50;

export function calculateShippingFee(
  deliveryArea: DeliveryArea,
  subtotalAfterDiscount: number
): number {
  // Round to cents first so floating point errors never decide free shipping
  const subtotal = Math.round(subtotalAfterDiscount * 100) / 100;

  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }

  return SHIPPING_FEES[deliveryArea];
}