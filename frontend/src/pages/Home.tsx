import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Search,
  Sparkles,
  Truck,
} from "lucide-react";
import { siFacebook, siInstagram, siTelegram, siTiktok } from "simple-icons";

import birthdayGift from "../assets/birthday-gift.jpg";
import anniversaryGift from "../assets/anniversary-gift.jpg";
import personalizedGift from "../assets/personalized-gift.jpg";
import promotionGift from "../assets/promotion-gift.jpg";

import { getCategories, type Category } from "../api/category.api";
import { getProducts, type Product } from "../api/product.api";
import { getHeroImages } from "../api/heroImage.api";

import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import PromotionSection from "../components/PromotionSection";
import "./Home.css";

const SLIDE_INTERVAL = 6000;

function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [heroImages, setHeroImages] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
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

      // Hero images are optional: fall back to local images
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
  // EVENTS FROM NAVBAR (search + category)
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
    () => [
      {
        eyebrow: "Welcome to Chiro shop",
        title: "Something a little",
        italicTitle: "special.",
        description:
          "Discover thoughtful gifts for the people and moments that mean the most.",
        image: heroImages.birthday || birthdayGift,
      },
      {
        eyebrow: "Anniversary collection",
        title: "Gifts that say",
        italicTitle: "I love you.",
        description:
          "Beautiful pieces made for the moments, memories, and people you love.",
        image: heroImages.anniversary || anniversaryGift,
      },
      {
        eyebrow: "Personalized collection",
        title: "Make it",
        italicTitle: "personal.",
        description:
          "Add a personal touch with gifts created especially for someone special.",
        image: heroImages.personalized || personalizedGift,
      },
      {
        eyebrow: "Special offer",
        title: "Something a little",
        italicTitle: "special.",
        description:
          "A little something from us to make your Chiro experience special.",
        image: heroImages.promotion || promotionGift,
      },
    ],
    [heroImages]
  );

  const slide = slides[currentSlide];

  const nextSlide = () =>
    setCurrentSlide((prev) => (prev + 1) % slides.length);

  const previousSlide = () =>
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  // Auto slide (restarts whenever the slide changes)
  useEffect(() => {
    const timer = window.setTimeout(
      () =>
        setCurrentSlide((prev) => (prev + 1) % slides.length),
      SLIDE_INTERVAL
    );
    return () => window.clearTimeout(timer);
  }, [currentSlide, slides.length]);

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

  const selectedCategoryName =
    categories.find((category) => category.id === selectedCategory)?.name ||
    null;

  const scrollToSection = (id: string) => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    document.getElementById(id)?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const goToProducts = () => {
    scrollToSection("products");
  };

  const goToPromotions = () => {
    scrollToSection("promotions");
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory(null);
  };
  const features = [
    {
      title: "Premium Quality",
      description: "Thoughtfully selected gifts, made to be treasured.",
      Icon: Sparkles,
    },
    {
      title: "Fast Delivery",
      description: "A little joy delivered right to their door.",
      Icon: Truck,
    },
    {
      title: "With Love",
      description: "Every detail prepared with someone special in mind.",
      Icon: Heart,
    },
  ];

  return (
    <div className="home-page min-h-screen bg-cream text-espresso">
      <Navbar />
{/* =========================
    HERO
========================= */}
<section className="lg:relative">
  <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 lg:mx-0 lg:max-w-none lg:px-0 lg:pt-0">
    <div className="relative overflow-hidden rounded-[1.75rem] sm:rounded-[2.25rem] lg:rounded-none">
      {/* IMAGE — wider aspect ratio so nothing gets cut */}
      <div className="relative aspect-video w-full sm:aspect-2/1 lg:aspect-21/9">
        <img
          key={slide.image}
          src={slide.image}
          alt={slide.italicTitle}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Light gradient only — keeps text readable without darkening the image */}
        <div className="absolute inset-0 bg-linear-to-r from-espresso/40 via-espresso/10 to-transparent lg:block" />

        {/* badge — mobile only */}
        <div className="absolute bottom-4 left-4 rounded-full border border-white/60 bg-cream/90 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-espresso shadow-md backdrop-blur-sm sm:bottom-6 sm:left-6 sm:text-[11px] lg:hidden">
          Thoughtfully chosen
        </div>

        {/* TEXT + BUTTONS — LAPTOP ONLY, overlaid on the image */}
        <div className="absolute inset-0 hidden flex-col justify-center px-14 lg:flex xl:px-24">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-cream/40 bg-cream/10 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-cream backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-cream/70" />
            {slide.eyebrow}
          </p>

          <h1
            key={slide.title}
            className="home-heading mt-6 max-w-2xl font-serif text-6xl font-medium leading-[0.98] tracking-[-0.035em] text-cream xl:text-7xl"
          >
            {slide.title}
            <br />
            <span className="italic text-cream/90">{slide.italicTitle}</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-8 text-cream/90">
            {slide.description}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={goToProducts}
              className="rounded-full bg-cream px-7 py-3.5 text-sm font-medium text-espresso shadow-[0_8px_24px_rgba(0,0,0,0.15)] transition duration-300 hover:-translate-y-0.5"
            >
              Shop Gifts
            </button>

            <button
              type="button"
              onClick={goToPromotions}
              className="rounded-full border border-cream/50 bg-cream/10 px-7 py-3.5 text-sm font-medium text-cream backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:bg-cream hover:text-espresso"
            >
              View Promotions
            </button>
          </div>
        </div>

        {/* ARROWS — laptop only */}
        <button
          type="button"
          onClick={previousSlide}
          aria-label="Previous slide"
          className="absolute left-6 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-cream/40 bg-cream/10 text-cream backdrop-blur-sm transition hover:bg-cream hover:text-espresso lg:flex"
        >
          <ArrowLeft size={18} />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-6 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-cream/40 bg-cream/10 text-cream backdrop-blur-sm transition hover:bg-cream hover:text-espresso lg:flex"
        >
          <ArrowRight size={18} />
        </button>

        {/* DOTS — laptop only */}
        <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-2 lg:flex">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrentSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                currentSlide === index
                  ? "w-8 bg-cream"
                  : "w-2 bg-cream/50 hover:bg-cream/80"
              }`}
            />
          ))}
        </div>
      </div>
    </div>

    {/* BUTTONS — MOBILE ONLY */}
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:hidden">
      <button
        type="button"
        onClick={goToProducts}
        className="rounded-full bg-espresso px-5 py-3 text-sm font-medium text-cream shadow-[0_8px_24px_rgba(52,31,26,0.12)] transition duration-300 hover:-translate-y-0.5 sm:px-7 sm:py-3.5"
      >
        Shop Gifts
      </button>

      <button
        type="button"
        onClick={goToPromotions}
        className="rounded-full border border-espresso/30 bg-white/50 px-5 py-3 text-sm font-medium text-espresso shadow-[0_8px_24px_rgba(52,31,26,0.06)] transition duration-300 hover:-translate-y-0.5 hover:bg-espresso hover:text-cream sm:px-7 sm:py-3.5"
      >
        View Promotions
      </button>
    </div>

    {/* CONTROLS — MOBILE ONLY */}
    <div className="mt-7 flex items-center justify-between pb-14 sm:pb-20 lg:hidden">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={previousSlide}
          aria-label="Previous slide"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white transition hover:bg-espresso hover:text-cream"
        >
          <ArrowLeft size={16} />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white transition hover:bg-espresso hover:text-cream"
        >
          <ArrowRight size={16} />
        </button>
      </div>

      <div className="flex items-center gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setCurrentSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              currentSlide === index
                ? "w-8 bg-espresso"
                : "w-1.5 bg-espresso/25"
            }`}
          />
        ))}
      </div>
    </div>
  </div>
</section>
      {/* =========================
          PROMOTIONS
      ========================= */}
      <div className="home-reveal scroll-mt-24">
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
            <p className="text-[11px] uppercase tracking-[0.3em] text-muted">
              A little something for everyone
            </p>

            <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-5xl">
              {selectedCategoryName || "Popular Gifts"}
            </h2>

            {!search && selectedCategory === null && (
              <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
                Thoughtful little treasures, chosen to make their day.
              </p>
            )}

            {search && (
              <p className="mt-3 text-sm text-muted">
                Showing results for{" "}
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
              Clear filters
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
                  We couldn’t load the gifts
                </h3>

                <p className="mt-2 text-sm text-muted">
                  Please check your connection and try again.
                </p>

                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-6 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-cream transition hover:opacity-85"
                >
                  Try again
                </button>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="home-product-grid grid grid-cols-2 items-stretch gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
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
            ) : (
              <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-line bg-white px-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream-deep">
                  <Search size={22} className="text-muted" />
                </div>

                <h3 className="mt-5 font-serif text-2xl">No gifts found</h3>

                <p className="mt-2 text-sm text-muted">
                  Try another search or category.
                </p>

                {(search || selectedCategory !== null) && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-6 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-cream transition hover:opacity-85"
                  >
                    Show all gifts
                  </button>
                )}
              </div>
            )}
        </div>
      </section>

    <div className="grid grid-cols-3 divide-x divide-line">
  {features.map(({ title, Icon }) => (
    <article
      key={title}
      className="group flex flex-col items-center px-2 py-8 text-center sm:px-6 sm:py-12"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-espresso shadow-sm transition duration-300 group-hover:-translate-y-0.5 group-hover:border-espresso group-hover:bg-espresso group-hover:text-cream sm:h-16 sm:w-16">
        <Icon size={16} strokeWidth={1.5} className="sm:size-5.5" />
      </div>

      <h3 className="mt-2.5 font-serif text-sm font-medium tracking-tight sm:mt-5 sm:text-2xl">
        {title}
      </h3>
    </article>
  ))}
</div>
{/* =========================
    FOOTER
========================= */}
<footer className="bg-white text-espresso">
  <div className="mx-auto max-w-7xl px-5 pt-16 pb-8 sm:px-8 sm:pt-20 lg:px-10">
    <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr] lg:gap-16">
      {/* LEFT — Brand + Socials */}
      <div className="flex flex-col">
        <p className="font-serif text-5xl font-medium tracking-tight">
          Chiro<span className="text-espresso/60">.</span>
        </p>

        <p className="mt-4 max-w-xs text-sm leading-6 text-muted">
          Thoughtful gifts for the people and moments that mean the most.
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
        {/* PAGES */}
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
            Pages
          </h3>
          <ul className="mt-4 space-y-3">
            <li>
              <a href="/" className="text-sm text-muted transition hover:text-espresso">
                Home
              </a>
            </li>
            <li>
              <a href="#products" className="text-sm text-muted transition hover:text-espresso">
                All Products
              </a>
            </li>
            <li>
              <a href="#promotions" className="text-sm text-muted transition hover:text-espresso">
                Promotions
              </a>
            </li>
          </ul>
        </div>

        {/* ACCOUNT */}
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
            Account
          </h3>
          <ul className="mt-4 space-y-3">
            <li>
              <a href="/profile" className="text-sm text-muted transition hover:text-espresso">
                Profile
              </a>
            </li>
            <li>
              <a href="/orders" className="text-sm text-muted transition hover:text-espresso">
                My Orders
              </a>
            </li>
            <li>
              <a href="/address" className="text-sm text-muted transition hover:text-espresso">
                My Address
              </a>
            </li>
          </ul>
        </div>

        {/* CONTACT */}
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
            Contact
          </h3>
          <ul className="mt-4 space-y-3">
            <li>
              <a href="tel:+85592916500" className="text-sm text-muted transition hover:text-espresso">
                +855 92 916 500
              </a>
            </li>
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

        {/* ADDRESS */}
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
            Address
          </h3>
          <p className="mt-4 text-sm leading-6 text-muted">
            Phnom Penh, Cambodia
          </p>
        </div>
      </div>
    </div>
  </div>

  {/* BOTTOM BAR */}
  <div className="border-t border-line">
    <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-5 py-6 sm:flex-row sm:items-center sm:px-8 lg:px-10">
      <p className="text-sm text-muted">
        © {new Date().getFullYear()} Chiro. All rights reserved.
      </p>

      <p className="text-xs text-muted/70">
        Made with care for someone special.
      </p>
    </div>
  </div>
</footer>
    </div>
  );
}

export default Home;