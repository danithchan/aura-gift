import { useEffect, useState } from "react";

import birthdayGift from "../assets/birthday-gift.jpg";
import anniversaryGift from "../assets/anniversary-gift.jpg";
import personalizedGift from "../assets/personalized-gift.jpg";
import promotionGift from "../assets/promotion-gift.jpg";

import PromotionSection from "../components/PromotionSection";
import { siInstagram, siFacebook ,siTiktok,} from "simple-icons";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Sparkles,
  Gift,
  Heart,
  PenLine,
  Gem,
  UserRound,
  User,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

import { getCategories } from "../api/category.api";
import { getProducts } from "../api/product.api";
import { getHeroImages } from "../api/heroImage.api";

import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";

function Home() {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<number | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  // =========================
  // HERO IMAGES FROM ADMIN
  // =========================
  const [heroImages, setHeroImages] = useState<
    Record<string, string>
  >({});

  // =========================
  // LOAD CATEGORIES + PRODUCTS + HERO
  // =========================
  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const [
          categoriesData,
          productsData,
          heroImagesData,
        ] = await Promise.all([
          getCategories(),
          getProducts(),
          getHeroImages(),
        ]);

        console.log("🏠 Home data loaded:", {
          categories: categoriesData,
          products: productsData,
          heroImages: heroImagesData,
        });

        if (!isMounted) return;

        setCategories(categoriesData);
        setProducts(productsData);

        // =========================
        // CONVERT HERO ARRAY TO OBJECT
        // =========================
        const heroMap: Record<string, string> = {};

        heroImagesData.forEach((hero) => {
          if (hero.key && hero.image) {
            heroMap[hero.key] = hero.image;
          }
        });

        console.log("🖼️ Hero image map:", heroMap);

        setHeroImages(heroMap);
      } catch (error) {
        console.error("Failed to load home data:", error);

        // Categories/products should still work
        try {
          const [
            categoriesData,
            productsData,
          ] = await Promise.all([
            getCategories(),
            getProducts(),
          ]);

          if (isMounted) {
            setCategories(categoriesData);
            setProducts(productsData);
          }
        } catch (fallbackError) {
          console.error(
            "Failed to load fallback home data:",
            fallbackError
          );
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  // =========================
  // RECEIVE SEARCH FROM NAVBAR
  // =========================
  useEffect(() => {
    const handleNavbarSearch = (event: Event) => {
      const customEvent =
        event as CustomEvent<string>;

      const query =
        customEvent.detail || "";

      setSearch(query);
      setSelectedCategory(null);

      setTimeout(() => {
        const productsSection =
          document.getElementById("products");

        if (productsSection) {
          productsSection.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 50);
    };

    window.addEventListener(
      "aura-search",
      handleNavbarSearch
    );

    return () => {
      window.removeEventListener(
        "aura-search",
        handleNavbarSearch
      );
    };
  }, []);

  // =========================
  // HERO SLIDES
  // =========================
  const slides = [
    {
      key: "birthday",
      eyebrow: "Birthday Collection",
      title: "Celebrate Every",
      italicTitle: "Birthday",
      description:
        "Thoughtful gifts to make their special day even more memorable.",
      button: "Shop Birthday Gifts",
      bg: "bg-[#f4f1ed]",
      accent: "bg-[#ded8d2]",
      image:
        heroImages.birthday || birthdayGift,
    },
    {
      key: "anniversary",
      eyebrow: "Anniversary Collection",
      title: "Gifts That Say",
      italicTitle: "I Love You",
      description:
        "Beautiful pieces made for the moments, memories, and people you love.",
      button: "Explore Anniversary",
      bg: "bg-[#f3eeee]",
      accent: "bg-[#ded2d2]",
      image:
        heroImages.anniversary ||
        anniversaryGift,
    },
    {
      key: "personalized",
      eyebrow: "Personalized Collection",
      title: "Make It",
      italicTitle: "Personal",
      description:
        "Add a personal touch with gifts created especially for someone special.",
      button: "Discover Personalized",
      bg: "bg-[#f1f1ef]",
      accent: "bg-[#dcdcd8]",
      image:
        heroImages.personalized ||
        personalizedGift,
    },
    {
      key: "promotion",
      eyebrow: "Special Offer",
      title: "10% Off Your",
      italicTitle: "First Order",
      description:
        "A little something from us to make your first Chiro experience special.",
      button: "Shop Now",
      bg: "bg-[#eeeeec]",
      accent: "bg-[#d5d5d0]",
      image:
        heroImages.promotion ||
        promotionGift,
    },
  ];

  // =========================
  // NEXT SLIDE
  // =========================
  const nextSlide = () => {
    setCurrentSlide(
      (prev) => (prev + 1) % slides.length
    );
  };

  // =========================
  // PREVIOUS SLIDE
  // =========================
  const previousSlide = () => {
    setCurrentSlide(
      (prev) =>
        (prev - 1 + slides.length) %
        slides.length
    );
  };

  // =========================
  // AUTO SLIDE - 3 SECONDS
  // =========================
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide(
        (prev) =>
          (prev + 1) % slides.length
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [slides.length]);

  // =========================
  // FILTER PRODUCTS
  // =========================
  const filteredProducts = products.filter(
    (product) => {
      const matchesSearch = product.name
        ? product.name
            .toLowerCase()
            .includes(search.toLowerCase())
        : false;

      const matchesCategory =
        selectedCategory === null ||
        product.categoryId ===
          selectedCategory;

      return (
        matchesSearch &&
        matchesCategory
      );
    }
  );

  // =========================
  // CATEGORY ICONS
  // =========================
  const categoryIcons = [
    <Gift
      size={25}
      strokeWidth={1.4}
      aria-hidden="true"
    />,
    <Heart
      size={25}
      strokeWidth={1.4}
      aria-hidden="true"
    />,
    <PenLine
      size={24}
      strokeWidth={1.4}
      aria-hidden="true"
    />,
    <Sparkles
      size={24}
      strokeWidth={1.4}
      aria-hidden="true"
    />,
    <UserRound
      size={24}
      strokeWidth={1.4}
      aria-hidden="true"
    />,
    <User
      size={24}
      strokeWidth={1.4}
      aria-hidden="true"
    />,
    <Gem
      size={24}
      strokeWidth={1.4}
      aria-hidden="true"
    />,
  ];

  // =========================
  // SCROLL TO PRODUCTS
  // =========================
  const goToProducts = () => {
    document
      .getElementById("products")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  return (
    <div className="min-h-screen bg-white text-black">
      {/* =========================
          NAVBAR
      ========================= */}
      <Navbar />

      {/* =========================
          HERO
      ========================= */}
      <section className="relative overflow-hidden bg-white">
        <div
          className={`relative min-h-162.5 overflow-hidden transition-colors duration-700 sm:min-h-175 ${slides[currentSlide].bg}`}
        >
          {/* Background CHIRO */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
            <span className="select-none font-serif text-[180px] font-bold tracking-[-0.08em] text-black/4 sm:text-[260px] lg:text-[360px]">
              Chiro
            </span>
          </div>

          <div className="relative mx-auto flex min-h-162.5 max-w-7xl items-center px-6 py-16 sm:min-h-175 sm:px-8 lg:px-10">
            <div className="grid w-full items-center gap-12 lg:grid-cols-2 lg:gap-20">
              {/* LEFT CONTENT */}
              <div className="relative z-10 max-w-xl">
                <div className="mb-5 flex items-center gap-3">
                  <span className="h-px w-8 bg-black" />

                  <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/60 sm:text-xs">
                    {slides[currentSlide].eyebrow}
                  </span>
                </div>

                <h1 className="font-serif text-5xl leading-[0.95] tracking-[-0.04em] sm:text-6xl md:text-7xl lg:text-7xl xl:text-8xl">
                  {slides[currentSlide].title}

                  <br />

                  <span className="font-serif italic font-normal">
                    {slides[currentSlide].italicTitle}
                  </span>
                </h1>

                <p className="mt-7 max-w-md text-sm leading-7 text-black/60 sm:text-base">
                  {slides[currentSlide].description}
                </p>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={goToProducts}
                    className="group inline-flex items-center gap-4 bg-black px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-all duration-300 hover:bg-black/80"
                  >
                    {slides[currentSlide].button}

                    <ArrowRight
                      size={16}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </button>
                </div>

                <div className="mt-10 flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-black/40">
                  <Sparkles size={14} />

                  <span>
                    Thoughtfully chosen ·
                    Beautifully wrapped
                  </span>
                </div>
              </div>

              {/* RIGHT VISUAL */}
              <div className="relative z-10 mx-auto w-full max-w-117.5">
                <div
                  className={`relative aspect-4/5 overflow-hidden rounded-4xl ${slides[currentSlide].accent} shadow-2xl`}
                >
                  <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full border border-black/10" />

                  <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full border border-black/10" />

                  <div className="flex h-full w-full items-center justify-center p-8 sm:p-10">
                    <div className="relative flex h-full w-full items-center justify-center">
                      <img
                        key={slides[currentSlide].image}
                        src={slides[currentSlide].image}
                        alt={
                          slides[currentSlide]
                            .italicTitle
                        }
                        className="h-full w-full object-contain transition-all duration-700 hover:scale-105"
                      />
                    </div>
                  </div>

                  <div className="absolute bottom-5 left-5 right-5 z-20">
                    <div className="flex items-center justify-between bg-white/90 px-5 py-4 backdrop-blur-md">
                      <div>
                        <p className="text-[9px] uppercase tracking-[0.2em] text-black/40">
                          Collection
                        </p>

                        <p className="mt-1 font-serif text-lg italic">
                          {
                            slides[
                              currentSlide
                            ].italicTitle
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SLIDER CONTROLS */}
                <div className="mt-6 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={previousSlide}
                      aria-label="Previous slide"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-black/15 bg-white transition-all duration-300 hover:bg-black hover:text-white"
                    >
                      <ArrowLeft size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="Next slide"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-black/15 bg-white transition-all duration-300 hover:bg-black hover:text-white"
                    >
                      <ArrowRight size={16} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {slides.map(
                      (_, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() =>
                            setCurrentSlide(
                              index
                            )
                          }
                          aria-label={`Go to slide ${
                            index + 1
                          }`}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            currentSlide ===
                            index
                              ? "w-8 bg-black"
                              : "w-1.5 bg-black/20"
                          }`}
                        />
                      )
                    )}
                  </div>

                  <div className="font-mono text-[10px] tracking-[0.2em] text-black/40">
                    0{currentSlide + 1} / 0
                    {slides.length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          CATEGORY SECTION
      ========================= */}
      <section
  id="categories"
  aria-labelledby="shop-by-category-heading"
  className="border-b border-black/5 bg-[#faf9f7] px-6 py-20 sm:px-8 lg:px-10"
>
  <div className="mx-auto max-w-7xl">
    <div className="mb-12 text-center">
      <h2
        id="shop-by-category-heading"
        className="text-[13px] font-medium uppercase tracking-[0.28em] text-[#222222]"
      >
        Shop By Category
      </h2>

      <div
        aria-hidden="true"
        className="mx-auto mt-3 h-0.5 w-10 rounded-full bg-[#222222]"
      />
    </div>

    <div className="relative">
      <div
        id="category-scroll"
        aria-label="Gift categories"
        className="grid grid-cols-4 gap-x-3 gap-y-8 sm:grid-cols-4 sm:gap-x-5 lg:grid-cols-8 lg:gap-4"
      >
        {/* ALL GIFTS */}
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          aria-label="Show all gifts"
          aria-pressed={selectedCategory === null}
          className="group flex min-w-0 flex-col items-center rounded-2xl p-2 text-center outline-none transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#222222] focus-visible:ring-offset-4 focus-visible:ring-offset-[#faf9f7]"
        >
          <div
            aria-hidden="true"
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ease-out sm:h-18 sm:w-18 lg:h-20 lg:w-20 ${
              selectedCategory === null
                ? "border-[#222222] bg-[#222222] text-white shadow-md"
                : "border-black/10 bg-[#f3f1ee] text-[#222222] group-hover:border-[#222222] group-hover:bg-[#222222] group-hover:text-white group-hover:shadow-md"
            }`}
          >
            <Gift
              size={25}
              strokeWidth={1.4}
              className="transition-transform duration-300 group-hover:scale-110"
            />
          </div>

          <span
            className={`mt-3 max-w-27.5 text-[12px] font-medium leading-5 transition-colors duration-300 sm:text-[13px] ${
              selectedCategory === null
                ? "text-[#222222]"
                : "text-[#666666] group-hover:text-[#222222]"
            }`}
          >
            All Gifts
          </span>
        </button>

        {/* DYNAMIC CATEGORIES */}
        {categories.map((category, index) => {
          const isActive = selectedCategory === category.id;

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory(category.id)}
              aria-label={`Show ${category.name} gifts`}
              aria-pressed={isActive}
              className="group flex min-w-0 flex-col items-center rounded-2xl p-2 text-center outline-none transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#222222] focus-visible:ring-offset-4 focus-visible:ring-offset-[#faf9f7]"
            >
              <div
                aria-hidden="true"
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ease-out sm:h-18 sm:w-18 lg:h-20 lg:w-20 ${
                  isActive
                    ? "border-[#222222] bg-[#222222] text-white shadow-md"
                    : "border-black/10 bg-[#f3f1ee] text-[#222222] group-hover:border-[#222222] group-hover:bg-[#222222] group-hover:text-white group-hover:shadow-md"
                }`}
              >
                <span className="transition-transform duration-300 group-hover:scale-110">
                  {categoryIcons[index % categoryIcons.length]}
                </span>
              </div>

              <span
                className={`mt-3 max-w-27.5 text-[12px] font-medium leading-5 transition-colors duration-300 sm:text-[13px] ${
                  isActive
                    ? "text-[#222222]"
                    : "text-[#666666] group-hover:text-[#222222]"
                }`}
              >
                {category.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  </div>
</section>
  

      {/* =========================
          PRODUCTS SECTION
      ========================= */}
      <section
        id="products"
        className="bg-[#faf9f7] px-6 py-20 sm:px-8 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-black/40">
                Our collection
              </p>

              <h2 className="font-serif text-4xl tracking-[-0.03em] sm:text-5xl">
                Gifts worth{" "}
                <span className="italic">
                  giving
                </span>
              </h2>

              {search && (
                <p className="mt-3 text-xs text-black/40">
                  Showing results for{" "}
                  <span className="font-medium text-black">
                    “{search}”
                  </span>
                </p>
              )}
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40"
              />

              <input
                id="product-search"
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search gifts..."
                className="w-full border-b border-black/15 bg-transparent py-3 pl-11 pr-4 text-sm outline-none transition-colors placeholder:text-black/30 focus:border-black"
              />
            </div>
          </div>

          <div className="mt-12">
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-10">
                {filteredProducts.map(
                  (product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                    />
                  )
                )}
              </div>
            ) : (
              <div className="flex min-h-80 items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-black/5">
                    <Search
                      size={22}
                      className="text-black/40"
                    />
                  </div>

                  <h3 className="font-serif text-2xl">
                    No gifts found
                  </h3>

                  <p className="mt-2 text-sm text-black/50">
                    Try another search or
                    category.
                  </p>

                  {search && (
                    <button
                      type="button"
                      onClick={() =>
                        setSearch("")
                      }
                      className="mt-5 rounded-full bg-black px-5 py-2.5 text-xs font-medium text-white transition hover:bg-black/80"
                    >
                      Clear Search
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =========================
          PROMOTIONS
      ========================= */}
      <PromotionSection />

      {/* =========================
          CTA
      ========================= */}
      <section className="bg-black px-6 py-20 text-white sm:px-8 lg:px-10">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/50">
            A little something special
          </p>

          <h2 className="font-serif text-4xl leading-tight tracking-[-0.03em] sm:text-6xl">
            Make every moment
            <br />
            <span className="font-normal italic">
              worth remembering.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/50">
            From birthdays to anniversaries,
            find beautiful gifts thoughtfully
            selected for the people who matter
            most.
          </p>

          <button
            type="button"
            onClick={goToProducts}
            className="mt-8 inline-flex items-center gap-4 border border-white/30 px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 hover:bg-white hover:text-black"
          >
            Explore Gifts

            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* =========================
          CONTACT SECTION
      ========================= */}
      <section
        id="contact"
        className="bg-[#faf9f7] px-6 py-20 sm:px-8 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            {/* CONTACT INTRO */}
            <div>
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-8 bg-black" />

                <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/50">
                  Get In Touch
                </span>
              </div>

              <h2 className="font-serif text-5xl leading-[0.95] tracking-[-0.04em] sm:text-6xl">
                We’d love to
                <br />
                <span className="italic font-normal">
                  hear from you.
                </span>
              </h2>

              <p className="mt-6 max-w-md text-sm leading-7 text-black/60">
                Have a question about a gift,
                an order, or a special request?
                Reach out to Chiro and we’ll be
                happy to help.
              </p>
<div className="mt-8 flex items-center gap-3">
  {/* INSTAGRAM */}
  <a
    href="https://www.instagram.com/your_username/"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Instagram"
    className="group flex h-12 w-12 items-center justify-center rounded-full border border-black/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-black hover:bg-black hover:shadow-lg"
  >
    <svg
      role="img"
      viewBox="0 0 24 24"
      className="h-5 w-5 fill-black/50 transition-all duration-300 group-hover:scale-110 group-hover:fill-white"
    >
      <path d={siInstagram.path} />
    </svg>
  </a>

  {/* FACEBOOK */}
  <a
    href="https://www.facebook.com/your_page/"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Facebook"
    className="group flex h-12 w-12 items-center justify-center rounded-full border border-black/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-black hover:bg-black hover:shadow-lg"
  >
    <svg
      role="img"
      viewBox="0 0 24 24"
      className="h-5 w-5 fill-black/50 transition-all duration-300 group-hover:scale-110 group-hover:fill-white"
    >
      <path d={siFacebook.path} />
    </svg>
  </a>
  <a href="https://www.tiktok.com/@your_username" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="group flex h-12 w-12 items-center justify-center rounded-full border border-black/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-black hover:bg-black hover:shadow-lg" > <svg role="img" viewBox="0 0 24 24" className="h-5 w-5 fill-black/50 transition-all duration-300 group-hover:scale-110 group-hover:fill-white" > <path d={siTiktok.path} /> </svg> </a>
</div>


            </div>

            {/* CONTACT DETAILS */}
           <div className="grid gap-4 sm:grid-cols-2">
  {/* EMAIL */}
  {/* EMAIL */}
<a
  href="https://mail.google.com/mail/?view=cm&fs=1&to=danithchan99@gmail.com"
  target="_blank"
  rel="noopener noreferrer"
  className="group rounded-3xl border border-black/8 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
>
  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f3f1ee] transition duration-300 group-hover:bg-black group-hover:text-white">
    <Mail
      size={19}
      strokeWidth={1.5}
    />
  </div>

  <p className="mt-6 text-[9px] uppercase tracking-[0.22em] text-black/35">
    Email
  </p>

  <p className="mt-2 text-sm font-medium">
    danithchan99@gmail.com
  </p>
</a>
 
  {/* PHONE */}
  <a
    href="tel:+85592916500"
    className="group rounded-3xl border border-black/8 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
  >
    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f3f1ee] transition duration-300 group-hover:bg-black group-hover:text-white">
      <Phone
        size={19}
        strokeWidth={1.5}
      />
    </div>

    <p className="mt-6 text-[9px] uppercase tracking-[0.22em] text-black/35">
      Phone
    </p>

    <p className="mt-2 text-sm font-medium">
      +855 92 916 500
    </p>
  </a>

  {/* LOCATION */}
  <a
    href="https://www.google.com/maps/search/?api=1&query=Phnom+Penh,Cambodia"
    target="_blank"
    rel="noopener noreferrer"
    className="group rounded-3xl border border-black/8 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:col-span-2"
  >
    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f3f1ee] transition duration-300 group-hover:bg-black group-hover:text-white">
      <MapPin
        size={19}
        strokeWidth={1.5}
      />
    </div>

    <p className="mt-6 text-[9px] uppercase tracking-[0.22em] text-black/35">
      Location
    </p>

    <p className="mt-2 text-sm font-medium">
      Phnom Penh, Cambodia
    </p>
  </a>
</div>
</div>
</div>
      </section>

      {/* =========================
          FOOTER
      ========================= */}
      <footer className="bg-white px-6 py-10 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 border-t border-black/10 pt-8 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-serif text-2xl">
              chiro
            </h3>

            <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-black/40">
              Thoughtful gifts · Beautiful
              moments
            </p>
          </div>

          <p className="text-[10px] uppercase tracking-[0.15em] text-black/40">
            © {new Date().getFullYear()} nikkie.
            All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
