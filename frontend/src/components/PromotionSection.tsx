import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

import { usePromotions } from "../context/PromotionContext";
import { getDiscountPercent } from "../utils/promotion";

function PromotionSection() {
  const { promotions } = usePromotions();

  // Only promotions linked to a product can be bought
  const offers = promotions.filter((promotion) => promotion.product);

  if (offers.length === 0) {
    return null;
  }

  const first = offers[0];

  const maxPercent = Math.max(
    0,
    ...offers.map((promotion) => getDiscountPercent(promotion.discount))
  );

  const title = offers.length === 1 ? first.title : "Special offers";

  const suffix =
    maxPercent > 0
      ? offers.length === 1
        ? `, −${maxPercent}%`
        : `, up to −${maxPercent}%`
      : "";

  const image = first.image || first.product?.image || null;

  return (
    <section
      id="promotions"
      className="mx-auto max-w-7xl scroll-mt-36 px-5 py-16 sm:px-8 lg:px-10"
    >
      <div className="grid overflow-hidden rounded-[28px] bg-winter md:grid-cols-[1.1fr_1fr]">
        {/* TEXT */}
        <div className="p-8 sm:p-12">
          <span className="inline-block rounded-full border border-espresso px-3.5 py-1.5 text-xs font-medium">
            Special offer
          </span>

          <h2 className="mt-5 font-serif text-4xl font-medium leading-[1.05] sm:text-5xl">
            {title}
            {suffix && <em>{suffix}</em>}
          </h2>

          <p className="mt-4 max-w-sm text-[15px] leading-7">
            Discover our latest offers and make every gift a little more
            special.
          </p>

          <p className="mt-3 text-sm text-espresso/70">
            {offers.length} {offers.length === 1 ? "gift" : "gifts"} on
            promotion
          </p>

          <Link
            to="/promotions"
            className="mt-7 inline-flex items-center gap-2.5 rounded-full bg-espresso px-7 py-3.5 text-sm font-semibold text-cream transition hover:opacity-85"
          >
            View promotions
            <ArrowRight size={16} strokeWidth={1.8} />
          </Link>
        </div>

        {/* IMAGE */}
        <div className="relative min-h-64 overflow-hidden bg-cream-deep">
          {image ? (
            <img
              src={image}
              alt={first.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <>
              <div className="absolute -right-16 -top-16 h-60 w-60 rounded-full border border-espresso/20" />
              <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full border border-espresso/20" />

              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles
                  size={30}
                  strokeWidth={1.2}
                  className="text-espresso/30"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default PromotionSection;
