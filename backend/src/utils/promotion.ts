export function getDiscountPercent(
  discount?: string | null
): number {
  if (!discount) return 0;

  const match = discount.match(
    /(\d+(?:\.\d+)?)\s*%/
  );

  if (!match) return 0;

  const percent = Number(match[1]);

  if (percent < 0 || percent > 100) {
    return 0;
  }

  return percent;
}

export function getDiscountedPrice(
  price: number,
  discount?: string | null
): number {
  const discountPercent =
    getDiscountPercent(discount);

  if (discountPercent <= 0) {
    return price;
  }

  // Round to cents per unit so the total always matches OrderItem.price (Decimal 10,2)
  return Math.round(price * (1 - discountPercent / 100) * 100) / 100;
}

export function buildPromotionMap<
  T extends {
    id: number;
    title: string;
    discount: string | null;
    productId: number | null;
  }
>(promotions: T[]): Map<number, T> {
  const promotionMap = new Map<number, T>();

  for (const promotion of promotions) {
    if (promotion.productId === null) continue;

    const current = promotionMap.get(promotion.productId);

    if (
      !current ||
      getDiscountPercent(promotion.discount) >
        getDiscountPercent(current.discount)
    ) {
      promotionMap.set(promotion.productId, promotion);
    }
  }

  return promotionMap;
}