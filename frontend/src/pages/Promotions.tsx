import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";

import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import { getActivePromotions, type Promotion } from "../api/promotionApi";

function Promotions() {
  const { t } = useTranslation();

  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    getActivePromotions()
      .then((data) => {
        if (isMounted) setPromotions(data);
      })
      .catch((error) => {
        console.error("Failed to load promotions:", error);
        if (isMounted) setLoadError(true);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // One card per product (the newest promotion wins)
  const items = useMemo(() => {
    const seen = new Set<number>();
    const result: Promotion[] = [];

    for (const promotion of promotions) {
      const product = promotion.product;

      if (!product || seen.has(product.id)) continue;

      seen.add(product.id);
      result.push(promotion);
    }

    return result;
  }, [promotions]);

  return (
    <div className="min-h-screen bg-cream text-espresso">
      <Navbar />

      <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-espresso"
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
          {t("productDetails.backHome")}
        </Link>

        <p className="mt-8 text-[11px] uppercase tracking-[0.3em] text-muted">
          {t("promotionsPage.badge")}
        </p>

        <h1 className="mt-3 font-serif text-5xl font-medium sm:text-6xl">
          {t("promotionsPage.titleStart")}{" "}
          <span className="italic">{t("promotionsPage.titleItalic")}</span>
        </h1>

        {!loading && !loadError && items.length > 0 && (
          <p className="mt-4 text-sm text-muted">
            {t("promotionsPage.giftsOnPromotion", { count: items.length })}
          </p>
        )}

        <div className="mt-10">
          {loading ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border border-line bg-white"
                >
                  <div className="aspect-square animate-pulse bg-line" />

                  <div className="space-y-3 p-4">
                    <div className="h-5 w-3/4 animate-pulse rounded bg-line" />
                    <div className="h-4 w-1/3 animate-pulse rounded bg-line" />
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-line bg-white px-6 text-center">
              <h2 className="font-serif text-2xl">
                {t("promotionsPage.loadErrorTitle")}
              </h2>

              <p className="mt-2 text-sm text-muted">
                {t("home.loadErrorText")}
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-6 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-cream transition hover:opacity-85"
              >
                {t("home.tryAgain")}
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-line bg-white px-6 text-center">
              <h2 className="font-serif text-2xl">
                {t("promotionsPage.emptyTitle")}
              </h2>

              <p className="mt-2 text-sm text-muted">
                {t("promotionsPage.emptyText")}
              </p>

              <Link
                to="/"
                className="mt-6 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-cream transition hover:opacity-85"
              >
                {t("checkout.continueShopping")}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 items-stretch gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((promotion) => (
                <ProductCard
                  key={promotion.id}
                  product={{
                    ...promotion.product!,
                    image: promotion.product!.image ?? undefined,
                  }}
                  discount={promotion.discount}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Promotions;