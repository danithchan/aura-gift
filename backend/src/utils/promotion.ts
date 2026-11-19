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

  return price * (1 - discountPercent / 100);
}