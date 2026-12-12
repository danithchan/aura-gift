import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

import { usePromotions } from "../context/PromotionContext";
import { getDiscountPercent } from "../utils/promotion";

const AUTO_PLAY_MS = 5000;

function PromotionSection() {
  const { promotions } = usePromotions();

  // Only promotions linked to a product can be bought
  const offers = promotions.filter((promotion) => promotion.product);
  const count = offers.length;

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  // Auto-play
  useEffect(() => {
    if (count < 2 || paused) return;

    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, AUTO_PLAY_MS);

    return () => clearInterval(timer);
  }, [count, paused]);

  if (count === 0) {
    return null;
  }

  const current = index % count;
  const goTo = (i: number) => setIndex((i + count) % count);

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) < 50) return;
    goTo(diff < 0 ? current + 1 : current - 1);
  };

  return (
    <section
      id="promotions"
      className="mx-auto max-w-7xl scroll-mt-36 px-5 py-16 sm:px-8 lg:px-10"
    >
      <div
        className="relative overflow-hidden rounded-[28px] bg-winter"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={handleTouchEnd}
      >
        {/* SLIDES */}
        <div className="relative min-h-95 sm:min-h-110 md:min-h-120">
          {offers.map((promotion, i) => {
            const image = promotion.image || promotion.product?.image || null;
            const onImage = !!image;
            const percent = getDiscountPercent(promotion.discount);
            const active = i === current;

            return (
              <div
                key={promotion.id}
                aria-hidden={!active}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  active ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
               {/* Background image */}
<div className="absolute inset-0 overflow-hidden bg-cream-deep">
  {image ? (
    <>
      {/* Blurred fill: laptop only (covers empty sides) */}
      <img
        src={image}
        alt=""
        aria-hidden
        className="absolute inset-0 hidden h-full w-full scale-110 object-cover blur-4xl md:block"
      />

      {/* Phone: cover (full) / Laptop: contain (not cropped) */}
      <img
        src={image}
        alt={promotion.title}
        loading="lazy"
        className="relative h-full w-full object-cover md:object-contain"
      />

      <div className="absolute inset-0 bg-espresso/55" />
    </>
  ) : (
    <div className="absolute inset-0 flex items-center justify-center">
      <Sparkles
        size={30}
        strokeWidth={1.2}
        className="text-espresso/30"
      />
    </div>
  )}
</div>

                {/* Text */}
                <div
                  className={`relative z-10 mx-auto flex h-full max-w-2xl flex-col items-center justify-center px-8 pb-14 pt-8 text-center sm:px-12 ${
                    onImage ? "text-cream" : "text-espresso"
                  }`}
                >
                  <span
                    className={`inline-block rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                      onImage ? "border-cream" : "border-espresso"
                    }`}
                  >
                    Special offer
                  </span>

                  <h2 className="mt-5 font-serif text-4xl font-medium leading-[1.05] sm:text-5xl md:text-6xl">
                    {promotion.title}
                    {percent > 0 && <em>, −{percent}%</em>}
                  </h2>

                  <p className="mx-auto mt-4 max-w-md text-[15px] leading-7">
                    Discover our latest offers and make every gift a little
                    more special.
                  </p>

                  <Link
                    to="/promotions"
                    tabIndex={active ? 0 : -1}
                    className={`mt-7 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold transition ${
                      onImage
                        ? "border border-cream text-cream hover:bg-cream hover:text-espresso"
                        : "bg-espresso text-cream hover:opacity-85"
                    }`}
                  >
                    View promotions
                    <ArrowRight size={16} strokeWidth={1.8} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* CONTROLS (only when more than 1 slide) */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              aria-label="Previous offer"
              className="absolute left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 text-espresso transition hover:bg-cream sm:flex"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={() => goTo(current + 1)}
              aria-label="Next offer"
              className="absolute right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 text-espresso transition hover:bg-cream sm:flex"
            >
              <ChevronRight size={18} />
            </button>

            <div className="absolute inset-x-0 bottom-5 z-20 flex justify-center gap-2">
              {offers.map((promotion, i) => (
                <button
                  key={promotion.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to offer ${i + 1}`}
                  aria-current={i === current}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === current ? "w-6 bg-cream" : "w-2 bg-cream/50"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default PromotionSection;