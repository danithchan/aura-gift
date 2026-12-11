// IMPORTANT: keep this the same as backend/src/utils/promotion.ts.
// The backend calculates the real price. This copy is only for display.
export function getDiscountPercent(discount?: string | null): number {
  if (!discount) return 0;

  const match = discount.match(/(\d+(?:\.\d+)?)\s*%/);

  if (!match) return 0;

  const percent = Number(match[1]);

  if (percent < 0 || percent > 100) return 0;

  return percent;
}

export function getDiscountedPrice(
  price: number,
  discount?: string | null
): number {
  const percent = getDiscountPercent(discount);

  if (percent <= 0) return price;

  // Round to cents per unit, same as the backend
  return Math.round(price * (1 - percent / 100) * 100) / 100;
}
// Picks the best (highest %) promotion for every product.
// Keep this rule the same as frontend/src/context/PromotionContext.tsx
export function buildPromotionMap<
  T extends { productId: number | null; discount: string | null }
>(promotions: T[]): Map<number, T> {
  const map = new Map<number, T>();

  for (const promotion of promotions) {
    if (!promotion.productId) continue;

    const current = map.get(promotion.productId);

    if (
      !current ||
      getDiscountPercent(promotion.discount) >
        getDiscountPercent(current.discount)
    ) {
      map.set(promotion.productId, promotion);
    }
  }

  return map;
}