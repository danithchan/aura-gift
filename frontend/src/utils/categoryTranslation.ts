export const translateCategory = (
  name: string | undefined | null,
  t: any
): string => {
  if (!name) return "";
  const trimmed = name.trim();
  const lower = trimmed.toLowerCase().replace(/[-_]/g, " ");

  let lookupKey = trimmed;
  if (
    lower === "for him" ||
    lower === "for-him" ||
    lower === "gifts for him"
  ) {
    lookupKey = "Gifts for Him";
  } else if (
    lower === "for her" ||
    lower === "for-her" ||
    lower === "gifts for her"
  ) {
    lookupKey = "Gifts for Her";
  } else if (
    lower === "jewelry" ||
    lower === "jewelry & accessories" ||
    lower === "jewelry and accessories"
  ) {
    lookupKey = "Jewelry & Accessories";
  } else if (lower === "holiday gift" || lower === "holiday gifts") {
    lookupKey = "Holiday Gifts";
  } else if (
    lower === "personalized gift" ||
    lower === "personalized gifts"
  ) {
    lookupKey = "Personalized Gifts";
  } else if (
    lower === "anniversary gift" ||
    lower === "anniversary gifts"
  ) {
    lookupKey = "Anniversary Gifts";
  } else if (lower === "birthday gift" || lower === "birthday gifts") {
    lookupKey = "Birthday Gifts";
  }

  const translated = t(`categories.${lookupKey}`, { defaultValue: trimmed });
  if (translated && translated !== `categories.${lookupKey}`) {
    return translated;
  }
  const translatedDirect = t(`categories.${trimmed}`, { defaultValue: trimmed });
  return translatedDirect !== `categories.${trimmed}`
    ? translatedDirect
    : trimmed;
};
