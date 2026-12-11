export type DeliveryArea = "PHNOM_PENH" | "PROVINCE";

// IMPORTANT: keep these values the same as backend/src/utils/shipping.ts
// The backend calculates the real fee. This copy is only for display.
export const SHIPPING_FEES: Record<DeliveryArea, number> = {
  PHNOM_PENH: 1.5,
  PROVINCE: 2,
};

export const FREE_SHIPPING_THRESHOLD = 50;

export function calculateShippingFee(
  deliveryArea: DeliveryArea,
  subtotalAfterDiscount: number
): number {
  const subtotal = Math.round(subtotalAfterDiscount * 100) / 100;

  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }

  return SHIPPING_FEES[deliveryArea];
}