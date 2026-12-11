import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Mail,
  MapPin,
  Phone,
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

  const socialLinkClass =
    "group flex h-12 w-12 items-center justify-center rounded-full border border-line bg-espresso transition duration-300 hover:-translate-y-1 hover:border-espresso hover:bg-espresso hover:text-cream";

  const socialIconClass =
    "h-5 w-5 fill-cream transition duration-300 group-hover:fill-cream";

  const contactCardClass =
    "group rounded-3xl border border-line bg-cream-deep p-7 transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(52,31,26,0.1)]";

  const contactIconClass =
    "flex h-11 w-11 items-center justify-center rounded-full bg-espresso text-cream transition duration-300 group-hover:bg-espresso group-hover:text-cream";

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
      <section className="mx-auto max-w-7xl px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-14 lg:px-10 lg:pb-24 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          {/* TEXT */}
          <div className="home-fade-in text-center lg:text-left">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-4 py-2 text-[10px] uppercase tracking-[0.22em] text-muted sm:text-[11px] sm:tracking-[0.28em]">
              <span className="h-1.5 w-1.5 rounded-full bg-espresso/60" />
              {slide.eyebrow}
            </p>

            <h1
              key={slide.title}
              className="home-heading mt-6 font-serif text-5xl font-medium leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:mt-7 lg:text-7xl xl:text-[5.5rem]"
            >
              {slide.title}
              <br />
              <span className="italic text-muted">{slide.italicTitle}</span>
            </h1>

            <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-muted sm:mt-7 sm:text-base sm:leading-8 lg:mx-0">
              {slide.description}
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 sm:mt-9 lg:justify-start">
              <button
                type="button"
                onClick={goToProducts}
                className="rounded-full bg-espresso px-7 py-3.5 text-sm font-medium text-cream shadow-[0_8px_24px_rgba(52,31,26,0.12)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(52,31,26,0.18)]"
              >
                Shop Gifts
              </button>

              <button
                type="button"
                onClick={goToPromotions}
                className="rounded-full border border-espresso/30 bg-white/50 px-7 py-3.5 text-sm font-medium text-espresso transition duration-300 hover:-translate-y-0.5 hover:border-espresso hover:bg-espresso hover:text-cream"
              >
                View Promotions
              </button>
            </div>
          </div>

          {/* IMAGE */}
          <div className="home-fade-in relative mx-auto w-full max-w-152 lg:ml-auto">
            <div className="home-hero-image relative aspect-4/3 overflow-hidden rounded-[1.75rem] bg-cream-deep shadow-[0_28px_70px_rgba(52,31,26,0.14)] sm:rounded-[2.25rem]">
              <img
                key={slide.image}
                src={slide.image}
                alt={slide.italicTitle}
                className="home-float absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-espresso/20 via-transparent to-white/10" />
              <div className="absolute bottom-4 left-4 rounded-full border border-white/60 bg-cream/90 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-espresso shadow-md backdrop-blur-sm sm:bottom-6 sm:left-6 sm:text-[11px]">
                Thoughtfully chosen
              </div>
            </div>

            <div className="home-float-slow absolute -bottom-5 right-3 w-28 overflow-hidden rounded-2xl border-4 border-cream bg-cream-deep shadow-[0_16px_38px_rgba(52,31,26,0.2)] sm:-bottom-7 sm:right-6 sm:w-40 sm:rounded-3xl">
              <img
                src={slides[(currentSlide + 1) % slides.length].image}
                alt="A little more inspiration from Chiro"
                className="aspect-square w-full object-cover"
              />
            </div>

            {/* CONTROLS */}
            <div className="mt-7 flex items-center justify-between pr-1 sm:mt-8 sm:pr-3">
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
        </div>
      </section>

      {/* =========================
          FEATURES
      ========================= */}
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-20 lg:px-10">
        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {features.map(({ title, description, Icon }) => (
            <article
              key={title}
              className="home-reveal group flex items-center gap-4 rounded-2xl border border-line bg-white p-5 transition duration-300 hover:-translate-y-1 hover:bg-winter hover:shadow-[0_12px_36px_rgba(52,31,26,0.08)] sm:flex-col sm:items-start sm:gap-5 sm:rounded-3xl sm:p-6 lg:flex-row lg:items-center"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-espresso text-cream transition duration-300 group-hover:bg-espresso group-hover:text-cream">
                <Icon size={20} strokeWidth={1.6} />
              </div>
              <div>
                <h2 className="font-serif text-xl font-medium sm:text-2xl">
                  {title}
                </h2>
                <p className="mt-1 text-xs leading-5 text-muted sm:text-sm">
                  {description}
                </p>
              </div>
            </article>
          ))}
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

      {/* =========================
          CONTACT
      ========================= */}
      <section
        id="contact"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-20 lg:px-10"
      >
        <div className="home-reveal grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-muted">
              Get in touch
            </p>

            <h2 className="mt-5 font-serif text-5xl font-medium leading-[1.02] sm:text-6xl">
              We’d love to
              <br />
              <span className="italic">hear from you.</span>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-muted">
              Have a question about a gift, an order, or a special request?
              Reach out to Chiro and we’ll be happy to help.
            </p>

            <div className="mt-8 flex items-center gap-3">
              <a
                href="https://www.instagram.com/chan_danith_?avpt=MXA3bHQzZjVkNzlkZQ%3D%3D&utm_source=qr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className={socialLinkClass}
              >
                <svg role="img" viewBox="0 0 24 24" className={socialIconClass}>
                  <path d={siInstagram.path} />
                </svg>
              </a>

              <a
                href="https://www.facebook.com/share/1CTmaDFCao/?mibextid=wwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className={socialLinkClass}
              >
                <svg role="img" viewBox="0 0 24 24" className={socialIconClass}>
                  <path d={siFacebook.path} />
                </svg>
              </a>

              <a
                href="https://www.tiktok.com/@nikkieandpanha06?_r=1&_t=ZS-9BteUwIOjiB"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className={socialLinkClass}
              >
                <svg role="img" viewBox="0 0 24 24" className={socialIconClass}>
                  <path d={siTiktok.path} />
                </svg>
              </a>

              <a
                href="https://t.me/sreynithki16"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram"
                className={socialLinkClass}
              >
                <svg role="img" viewBox="0 0 24 24" className={socialIconClass}>
                  <path d={siTelegram.path} />
                </svg>
              </a>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <a
              href="https://mail.google.com/mail/?view=cm&fs=1&to=danithchan99@gmail.com"
              target="_blank"
              rel="noopener noreferrer"
              className={contactCardClass}
            >
              <div className={contactIconClass}>
                <Mail size={19} strokeWidth={1.5} />
              </div>
              <p className="mt-6 text-[10px] uppercase tracking-[0.22em] text-muted">
                Email
              </p>
              <p className="mt-2 break-all text-sm font-medium">
                danithchan99@gmail.com
              </p>
            </a>

            <a href="tel:+85592916500" className={contactCardClass}>
              <div className={contactIconClass}>
                <Phone size={19} strokeWidth={1.5} />
              </div>
              <p className="mt-6 text-[10px] uppercase tracking-[0.22em] text-muted">
                Phone
              </p>
              <p className="mt-2 text-sm font-medium">+855 92 916 500</p>
            </a>

            <a
              href="https://www.google.com/maps/search/?api=1&query=Phnom+Penh,Cambodia"
              target="_blank"
              rel="noopener noreferrer"
              className={`${contactCardClass} `}
            >
              <div className={contactIconClass}>
                <MapPin size={19} strokeWidth={1.5} />
              </div>
              <p className="mt-6 text-[10px] uppercase tracking-[0.22em] text-muted">
                Location
              </p>
              <p className="mt-2 text-sm font-medium">Phnom Penh, Cambodia</p>
            </a>
            <a
              href="https://t.me/sreynithki16"
              target="_blank"
              rel="noopener noreferrer"
              className={`${contactCardClass}`}
            >
              <div className={contactIconClass}>
                <svg
                  role="img"
                  viewBox="0 0 24 24"
                  className="h-4.75 w-4.75 fill-cream transition duration-300 group-hover:fill-espresso"
                >
                  <path d={siTelegram.path} />
                </svg>
              </div>
              <p className="mt-6 text-[10px] uppercase tracking-[0.22em] text-muted">
                Telegram
              </p>
              <p className="mt-2 text-sm font-medium">@sreynithki16</p>
            </a>
          </div>
        </div>
      </section>

      {/* =========================
          FOOTER
      ========================= */}
      <footer className="bg-espresso px-5 py-12 text-cream sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <p className="font-serif text-4xl">chiro</p>

          <p className="text-sm text-cream/70">
            © {new Date().getFullYear()} Chiro. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Home;