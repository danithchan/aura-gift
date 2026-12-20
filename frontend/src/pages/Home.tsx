import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { siFacebook, siInstagram, siTelegram, siTiktok } from "simple-icons";
import { useTranslation } from "react-i18next";

import { getCategories, type Category } from "../api/category.api";
import { getProducts, type Product } from "../api/product.api";
import { getHeroImages } from "../api/heroImage.api";

import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import PromotionSection from "../components/PromotionSection";
import "./Home.css";
import NewArrivals from "../components/NewArrivals";
import { translateCategory } from "../utils/categoryTranslation";
const SLIDE_INTERVAL = 5000;
const MOBILE_ROW_SIZE = 5;

function Home() {
  const { t, i18n } = useTranslation();
  const isKm = i18n.language?.startsWith("km") ?? false;

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [heroImages, setHeroImages] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const dragStart = useRef(0);
  const heroRef = useRef<HTMLDivElement>(null);

  // ==========================================
  // LOAD DATA
  // ==========================================
  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      const [categoriesResult, productsResult, heroResult] =
        await Promise.allSettled([
          getCategories(),
          getProducts(),
          getHeroImages(),
        ]);

      if (!isMounted) return;

      if (categoriesResult.status === "fulfilled") {
        setCategories(categoriesResult.value);
      }
      if (productsResult.status === "fulfilled") {
        setProducts(productsResult.value);
      } else {
        console.error("Failed to load products:", productsResult.reason);
        setLoadError(true);
      }

      setLoading(false);

      if (heroResult.status === "fulfilled") {
        const map: Record<string, string> = {};
        heroResult.value.forEach((hero) => {
          if (hero.key && hero.image) {
            map[hero.key] = hero.image;
          }
        });
        setHeroImages(map);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================
  // EVENTS FROM NAVBAR
  // ==========================================
  useEffect(() => {
    const onSearch = (event: Event) => {
      const query = (event as CustomEvent<string>).detail || "";
      setSearch(query);
      setSelectedCategory(null);
    };

    const onCategory = (event: Event) => {
      const id = (event as CustomEvent<number | null>).detail;
      setSelectedCategory(id ?? null);
      setSearch("");
    };

    window.addEventListener("chiro-search", onSearch);
    window.addEventListener("chiro-category", onCategory);

    return () => {
      window.removeEventListener("chiro-search", onSearch);
      window.removeEventListener("chiro-category", onCategory);
    };
  }, []);

  useEffect(() => {
    const revealTargets =
      document.querySelectorAll<HTMLElement>(".home-page .home-reveal");

    if (!("IntersectionObserver" in window)) {
      revealTargets.forEach((target) => target.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    revealTargets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [loading, search, selectedCategory]);

  // ==========================================
  // HERO SLIDES
  // ==========================================
  const slides = useMemo(
    () =>
      [
        { alt: "Birthday gifts", image: heroImages.birthday || "" },
        { alt: "Anniversary gifts", image: heroImages.anniversary || "" },
        { alt: "Personalized gifts", image: heroImages.personalized || "" },
        { alt: "Special offer", image: heroImages.promotion || "" },
      ].filter((s) => s.image),
    [heroImages]
  );

  // ==========================================
  // DRAG / SLIDE CONTROLS (must be AFTER slides)
  // ==========================================
  const slideCount = slides.length || 1;

  const nextSlide = () =>
    setCurrentSlide((p) => (p + 1) % slideCount);

  const previousSlide = () =>
    setCurrentSlide((p) => (p - 1 + slideCount) % slideCount);

  const onDragStart = (e: React.PointerEvent) => {
    dragStart.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onDragMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    setDragX(e.clientX - dragStart.current);
  };

  const onDragEnd = () => {
    if (!dragging) return;
    const width = heroRef.current?.offsetWidth || 1;
    if (dragX < -width * 0.15 && currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else if (dragX > width * 0.15 && currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
    setDragX(0);
    setDragging(false);
  };

  // Auto slide
  useEffect(() => {
    if (dragging || slides.length === 0) return;
    const timer = window.setTimeout(
      () => setCurrentSlide((prev) => (prev + 1) % slides.length),
      SLIDE_INTERVAL
    );
    return () => window.clearTimeout(timer);
  }, [currentSlide, slides.length, dragging]);

  // ==========================================
  // FILTER PRODUCTS
  // ==========================================
  const filteredProducts = products.filter((product) => {
    const matchesSearch = (product.name || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === null || product.categoryId === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const selectedCategoryName = (() => {
    const name = categories.find(
      (category) => category.id === selectedCategory
    )?.name;

    return name ? translateCategory(name, t) : null;
  })();

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory(null);
  };

  // ==========================================
  // MOBILE: chunk products into rows of 5
  // ==========================================
  const productRows: Product[][] = useMemo(() => {
    const rows: Product[][] = [];
    for (let i = 0; i < filteredProducts.length; i += MOBILE_ROW_SIZE) {
      rows.push(filteredProducts.slice(i, i + MOBILE_ROW_SIZE));
    }
    return rows;
  }, [filteredProducts]);

  return (
    <div className="home-page min-h-screen bg-cream text-espresso">
      <Navbar />

      {/* =========================
          HERO — full width banner + cool vibe
      ========================= */}
      {slides.length > 0 && (
        <section className="group w-full">
          <div className="relative aspect-4/3 w-full overflow-hidden bg-line sm:aspect-video lg:aspect-21/9">
            {/* TRACK (drag/swipe) */}
            <div
              ref={heroRef}
              onPointerDown={onDragStart}
              onPointerMove={onDragMove}
              onPointerUp={onDragEnd}
              onPointerCancel={onDragEnd}
              className="absolute inset-0 touch-pan-y select-none"
            >
              <div
                className={`absolute inset-0 flex ${dragging ? "" : "home-hero-track"}`}
                style={{
                  transform: `translateX(calc(-${currentSlide * 100}% + ${dragX}px))`,
                }}
              >
                {slides.map((s, index) => (
                  <img
                    key={index}
                    src={s.image}
                    alt={s.alt}
                    draggable={false}
                    className="h-full w-full shrink-0 object-cover object-center"
                  />
                ))}
              </div>
            </div>

            {/* 1. Progress bar */}
            <div className="absolute left-0 right-0 top-0 z-10 h-0.5 bg-white/10">
              <div
                key={`progress-${currentSlide}`}
                className="h-full bg-cream"
                style={{
                  animation: `hero-progress ${SLIDE_INTERVAL}ms linear forwards`,
                }}
              />
            </div>

            {/* 2. Gradient overlays */}
            <div className="pointer-events-none absolute inset-0 z-1 bg-linear-to-t from-espresso/50 via-espresso/10 to-transparent" />
            <div className="pointer-events-none absolute inset-0 z-1 bg-linear-to-r from-espresso/30 via-transparent to-transparent" />

            {/* 5. Dots */}
            <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 sm:bottom-10">
              {slides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    currentSlide === index
                      ? "w-8 bg-cream"
                      : "w-1.5 bg-cream/40 hover:bg-cream/70"
                  }`}
                />
              ))}
            </div>

            {/* 6. Arrows — show on hover */}
            <button
              type="button"
              onClick={previousSlide}
              aria-label="Previous slide"
              className="absolute left-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/10 text-cream opacity-0 backdrop-blur-sm transition-all duration-300 hover:bg-cream hover:text-espresso group-hover:opacity-100 sm:left-8 sm:h-12 sm:w-12"
            >
              <ArrowLeft size={18} />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="absolute right-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/10 text-cream opacity-0 backdrop-blur-sm transition-all duration-300 hover:bg-cream hover:text-espresso group-hover:opacity-100 sm:right-8 sm:h-12 sm:w-12"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </section>
      )}
<div className="home-reveal">
  <NewArrivals products={products} loading={loading} />
</div>
      {/* =========================
          PROMOTIONS
      ========================= */}
      <div className="home-reveal scroll-mt-24" id="promotions">
        <PromotionSection />
      </div>

      {/* =========================
          POPULAR GIFTS
      ========================= */}
      <section
        id="products"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-20 sm:px-8 sm:pb-24 lg:px-10"
      >
        <div className="home-reveal flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
           <p
  className={`text-muted ${
    isKm
      ? "text-sm tracking-normal"
      : "text-[11px] uppercase tracking-[0.3em]"
  }`}
>
  {t("home.eyebrow")}
</p>
            <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-5xl">
              {selectedCategoryName || t("home.popularGifts")}
            </h2>

            {!search && selectedCategory === null && (
              <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
                {t("home.tagline")}
              </p>
            )}

            {search && (
              <p className="mt-3 text-sm text-muted">
                {t("home.showingResults")}{" "}
                <span className="font-medium text-espresso">“{search}”</span>
              </p>
            )}
          </div>
          {(search || selectedCategory !== null) && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm text-muted underline underline-offset-4 transition hover:text-espresso"
            >
              {t("home.clearFilters")}
            </button>
          )}
        </div>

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
            <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-line bg-white px-6 text-center">
              <h3 className="font-serif text-2xl">
                {t("home.loadErrorTitle")}
              </h3>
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
          ) : filteredProducts.length > 0 ? (
            <>
              {/* MOBILE (< sm): rows of 5, each row swipes left */}
              <div className="space-y-5 sm:hidden">
                {productRows.map((row: Product[], rowIndex: number) => (
                  <div
                    key={rowIndex}
                    className="hide-scrollbar flex snap-x snap-proximity gap-3 overflow-x-auto px-5 pb-1"
                  >
                    {row.map((product: Product) => (
                      <div
                        key={product.id}
                        className="w-[46%] max-w-47.5 shrink-0 snap-start"
                      >
                        <ProductCard
                          product={{
                            ...product,
                            description: product.description ?? undefined,
                            image: product.image ?? undefined,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* DESKTOP (≥ sm): grid */}
              <div className="home-product-grid hidden grid-cols-2 items-stretch gap-x-3 gap-y-6 sm:grid sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="home-reveal">
                    <ProductCard
                      product={{
                        ...product,
                        description: product.description ?? undefined,
                        image: product.image ?? undefined,
                      }}
                    />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-line bg-white px-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream-deep">
                <Search size={22} className="text-muted" />
              </div>
              <h3 className="mt-5 font-serif text-2xl">
                {t("home.noGiftsTitle")}
              </h3>
              <p className="mt-2 text-sm text-muted">
                {t("home.noGiftsText")}
              </p>
              {(search || selectedCategory !== null) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-cream transition hover:opacity-85"
                >
                  {t("home.showAll")}
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* =========================
          FOOTER
      ========================= */}
      <footer id="contact" className="bg-white text-espresso">
        <div className="mx-auto max-w-7xl px-5 pt-16 pb-8 sm:px-8 sm:pt-20 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr] lg:gap-16">
            {/* LEFT — Brand + Socials */}
            <div className="flex flex-col">
              <p className="font-serif text-5xl font-medium tracking-tight">
                Chiro<span className="text-espresso/60">.</span>
              </p>
              <p className="mt-4 max-w-xs text-sm leading-6 text-muted">
                {t("footer.tagline")}
              </p>

              <div className="mt-6 flex items-center gap-3">
                <a
                  href="https://www.instagram.com/chan_danith_?avpt=MXA3bHQzZjVkNzlkZQ%3D%3D&utm_source=qr"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-espresso transition duration-300 hover:-translate-y-0.5 hover:border-espresso hover:bg-espresso hover:text-cream"
                >
                  <svg role="img" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                    <path d={siInstagram.path} />
                  </svg>
                </a>
                <a
                  href="https://www.facebook.com/share/1CTmaDFCao/?mibextid=wwXIfr"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-espresso transition duration-300 hover:-translate-y-0.5 hover:border-espresso hover:bg-espresso hover:text-cream"
                >
                  <svg role="img" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                    <path d={siFacebook.path} />
                  </svg>
                </a>
                <a
                  href="https://www.tiktok.com/@nikkieandpanha06?_r=1&_t=ZS-9BteUwIOjiB"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-espresso transition duration-300 hover:-translate-y-0.5 hover:border-espresso hover:bg-espresso hover:text-cream"
                >
                  <svg role="img" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                    <path d={siTiktok.path} />
                  </svg>
                </a>
                <a
                  href="https://t.me/sreynithki16"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Telegram"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-espresso transition duration-300 hover:-translate-y-0.5 hover:border-espresso hover:bg-espresso hover:text-cream"
                >
                  <svg role="img" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                    <path d={siTelegram.path} />
                  </svg>
                </a>
              </div>
            </div>

            {/* RIGHT — Link columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 sm:gap-6">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
                  {t("footer.pages")}
                </h3>
                <ul className="mt-4 space-y-3">
                  <li><a href="/" className="text-sm text-muted transition hover:text-espresso">{t("footer.home")}</a></li>
                  <li><a href="#products" className="text-sm text-muted transition hover:text-espresso">{t("footer.allProducts")}</a></li>
                  <li><a href="#promotions" className="text-sm text-muted transition hover:text-espresso">{t("footer.promotions")}</a></li>
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
                  {t("footer.account")}
                </h3>
                <ul className="mt-4 space-y-3">
                  <li><a href="/profile" className="text-sm text-muted transition hover:text-espresso">{t("footer.profile")}</a></li>
                  <li><a href="/orders" className="text-sm text-muted transition hover:text-espresso">{t("footer.myOrders")}</a></li>
                  <li><a href="/address" className="text-sm text-muted transition hover:text-espresso">{t("footer.myAddress")}</a></li>
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
                  {t("footer.contact")}
                </h3>
                <ul className="mt-4 space-y-3">
                  <li><a href="tel:+85592916500" className="text-sm text-muted transition hover:text-espresso">+855 92 916 500</a></li>
                  <li>
                    <a
                      href="https://mail.google.com/mail/?view=cm&fs=1&to=danithchan99@gmail.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-muted transition hover:text-espresso"
                    >
                      danithchan99@gmail.com
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
                  {t("footer.address")}
                </h3>
                <p className="mt-4 text-sm leading-6 text-muted">
                  {t("footer.addressValue")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-line">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-5 py-6 sm:flex-row sm:items-center sm:px-8 lg:px-10">
            <p className="text-sm text-muted">
              © {new Date().getFullYear()} Chiro. {t("footer.rights")}
            </p>
            <p className="text-xs text-muted/70">
              {t("footer.madeWith")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;