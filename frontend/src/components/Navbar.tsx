import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  ShoppingBag,
  Heart,
  User,
  Package,
  ChevronDown,
  Search,
  ArrowRight,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useFavorite } from "../context/FavoriteContext";
import { getCategories, type Category } from "../api/category.api";
import { useTranslation } from "react-i18next";
import LanguageDropdown from "./LanguageDropdown";
import LanguageSwitch from "./LanguageSwitch";

const POPULAR_SEARCHES = [
  "Birthday",
  "Anniversary",
  "For Her",
  "For Him",
  "Personalized",
];

function Navbar() {
  const { t } = useTranslation();

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isMobileShopOpen, setIsMobileShopOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);

  const { user, logoutUser } = useAuth();
  const { cartCount, ensureCartLoaded } = useCart();
  const { favorites } = useFavorite();

  const favoriteCount = favorites.length;

  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === "/";

  // ==========================================
  // LOAD CATEGORIES (for Shop dropdown)
  // ==========================================
  useEffect(() => {
    let isMounted = true;

    getCategories()
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setCategories(data);
        }
      })
      .catch((error) => {
        console.error("Failed to load categories:", error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    void ensureCartLoaded().catch(() => undefined);
  }, [ensureCartLoaded]);

  // Close menus when the page changes
  useEffect(() => {
    setIsMobileOpen(false);
    setIsShopOpen(false);
    setIsProfileOpen(false);
    setIsSearchOpen(false);
  }, [location.pathname]);

  // ==========================================
  // HELPERS
  // ==========================================
  const closeAll = () => {
    setIsMobileOpen(false);
    setIsShopOpen(false);
    setIsProfileOpen(false);
    setIsSearchOpen(false);
    setSearchValue("");
  };

  const runOnHome = (action: () => void) => {
    if (isHome) {
      window.setTimeout(action, 100);
    } else {
      navigate("/");
      window.setTimeout(action, 250);
    }
  };

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // ==========================================
  // NAVIGATION ACTIONS
  // ==========================================
  const goHome = () => {
    closeAll();

    if (isHome) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      navigate("/");
    }
  };

  const goToSection = (sectionId: string) => {
    closeAll();
    runOnHome(() => scrollToId(sectionId));
  };

  const goToCategory = (categoryId: number | null) => {
    closeAll();

    runOnHome(() => {
      window.dispatchEvent(
        new CustomEvent("chiro-category", { detail: categoryId })
      );
      scrollToId("products");
    });
  };

  const handleSearch = (value?: string) => {
    const query = (value ?? searchValue).trim();

    if (!query) return;

    closeAll();

    runOnHome(() => {
      scrollToId("products");
      window.dispatchEvent(
        new CustomEvent("chiro-search", { detail: query })
      );
    });
  };

  const handlePopular = (label: string) => {
    const normalize = (value: string) =>
      value
        .toLowerCase()
        .replace(/gifts?|collection/g, "")
        .replace(/\s+/g, "")
        .trim();

    const normalizedLabel = normalize(label);
    const matchingCategory = categories.find((category) => {
      const normalizedCategory = normalize(category.name);
      return (
        normalizedCategory === normalizedLabel ||
        normalizedCategory.includes(normalizedLabel) ||
        normalizedLabel.includes(normalizedCategory)
      );
    });

    if (matchingCategory) {
      goToCategory(matchingCategory.id);
      return;
    }

    handleSearch(label);
  };

  const handleLogout = () => {
    logoutUser();
    closeAll();
  };

  const toggleShop = () => {
    setIsShopOpen((prev) => !prev);
    setIsProfileOpen(false);
    setIsSearchOpen(false);
  };

  const toggleSearch = () => {
    setIsSearchOpen((prev) => !prev);
    setIsShopOpen(false);
    setIsProfileOpen(false);
  };

  const toggleProfile = () => {
    setIsProfileOpen((prev) => !prev);
    setIsShopOpen(false);
    setIsSearchOpen(false);
  };

  const pillClass = (active: boolean) =>
    `whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-300 ${
      active ? "bg-espresso text-cream" : "text-espresso hover:bg-cream-deep"
    }`;

  const iconButtonClass =
    "relative flex h-10 w-10 items-center justify-center rounded-full text-espresso transition-colors duration-300 hover:bg-cream-deep";

  const badgeClass =
    "absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-espresso px-1 text-[10px] font-semibold text-cream";

  const menuItemClass =
    "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-espresso transition hover:bg-cream-deep";

  return (
    <nav className="sticky top-0 z-50 border-b border-line bg-white">
      {/* Click-away layer for dropdowns */}
      {(isShopOpen || isProfileOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setIsShopOpen(false);
            setIsProfileOpen(false);
          }}
          aria-hidden="true"
        />
      )}

      {/* =================================================
          MAIN BAR
      ================================================= */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid h-20 grid-cols-[1fr_auto_1fr] items-center">
          {/* LEFT */}
          <div className="flex items-center gap-1 md:justify-between md:gap-2">
            {/* Desktop language (far left) */}
            <div className="hidden md:block">
              <LanguageDropdown />
            </div>

            {/* Mobile: menu + search */}
            <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => {
                setIsMobileOpen((prev) => !prev);
                setIsSearchOpen(false);
                setIsShopOpen(false);
              }}
              className={`${iconButtonClass} md:hidden`}
            >
              {isMobileOpen ? (
                <X size={22} strokeWidth={1.6} />
              ) : (
                <Menu size={22} strokeWidth={1.6} />
              )}
            </button>

            <button
              type="button"
              onClick={toggleSearch}
              aria-label="Search products"
              className={`${iconButtonClass} md:hidden`}
            >
              {isSearchOpen ? (
                <X size={20} strokeWidth={1.6} />
              ) : (
                <Search size={20} strokeWidth={1.6} />
              )}
            </button>

            {/* Desktop: Home + Shop */}
            <div className="hidden items-center gap-1 md:flex">
              <button
                type="button"
                onClick={goHome}
                className={pillClass(isHome)}
              >
                {t("nav.home")}
              </button>

              <button
                type="button"
                onClick={toggleShop}
                aria-expanded={isShopOpen}
                className={`${pillClass(false)} flex items-center gap-1.5`}
              >
                {t("nav.shop")}
                <ChevronDown
                  size={14}
                  strokeWidth={1.8}
                  className={`transition-transform duration-300 ${
                    isShopOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>
          </div>

          {/* CENTER: LOGO */}
          <button
            type="button"
            onClick={goHome}
            aria-label="Go to home"
            className="mx-4 font-serif text-4xl font-medium leading-none text-espresso transition-opacity hover:opacity-70 sm:text-5xl md:mx-8"
          >
            Chiro
          </button>

          {/* RIGHT */}
          <div className="flex items-center justify-end md:justify-between">
            {/* Desktop links */}
            <div className="hidden items-center gap-1 md:flex">
              <button
                type="button"
                onClick={() => {
                  closeAll();
                  navigate("/promotions");
                }}
                className={pillClass(location.pathname === "/promotions")}
              >
                {t("nav.promotion")}
              </button>

              <button
                type="button"
                onClick={() => goToSection("contact")}
                className={pillClass(false)}
              >
                {t("nav.contact")}
              </button>
            </div>

            {/* Icons */}
            <div className="flex items-center gap-1">
              {/* Desktop search */}
              <button
                type="button"
                onClick={toggleSearch}
                aria-label="Search products"
                aria-expanded={isSearchOpen}
                className={`${iconButtonClass} hidden md:flex`}
              >
                {isSearchOpen ? (
                  <X size={20} strokeWidth={1.6} />
                ) : (
                  <Search size={20} strokeWidth={1.6} />
                )}
              </button>

              {/* Favorites (desktop) */}
              <Link
                to="/favorites"
                aria-label={`Favorites${
                  favoriteCount > 0 ? `, ${favoriteCount} items` : ""
                }`}
                className={`${iconButtonClass} hidden md:flex`}
              >
                <Heart
                  size={20}
                  strokeWidth={1.6}
                  fill={
                    location.pathname === "/favorites" ? "currentColor" : "none"
                  }
                />
                {favoriteCount > 0 && (
                  <span className={badgeClass}>{favoriteCount}</span>
                )}
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                aria-label="Shopping cart"
                className={iconButtonClass}
              >
                <ShoppingBag size={20} strokeWidth={1.6} />
                {cartCount > 0 && (
                  <span className={badgeClass}>{cartCount}</span>
                )}
              </Link>

              {/* Mobile account icon */}
              <Link
                to={user ? "/profile" : "/login"}
                aria-label="Account"
                className={`${iconButtonClass} md:hidden`}
              >
                <User size={20} strokeWidth={1.6} />
              </Link>

              {/* Desktop: Login pill OR account dropdown */}
              <div className="relative ml-2 hidden md:block">
                {user ? (
                  <>
                    <button
                      type="button"
                      onClick={toggleProfile}
                      aria-label="Account"
                      aria-expanded={isProfileOpen}
                      className={iconButtonClass}
                    >
                      <User size={20} strokeWidth={1.6} />
                    </button>

                    {isProfileOpen && (
                      <div className="absolute right-0 top-full z-50 mt-3 w-60 rounded-2xl border border-line bg-white p-2 shadow-[0_12px_40px_rgba(52,31,26,0.12)]">
                        <p className="truncate px-4 pb-2 pt-3 text-xs uppercase tracking-[0.18em] text-muted">
                          {user.name}
                        </p>

                        <Link
                          to="/profile"
                          onClick={closeAll}
                          className={menuItemClass}
                        >
                          <User size={17} strokeWidth={1.6} />
                          {t("nav.myProfile")}
                        </Link>

                        <Link
                          to="/my-orders"
                          onClick={closeAll}
                          className={menuItemClass}
                        >
                          <Package size={17} strokeWidth={1.6} />
                          {t("nav.myOrders")}
                        </Link>

                        <div className="my-1 border-t border-line" />

                        <button
                          type="button"
                          onClick={handleLogout}
                          className={menuItemClass}
                        >
                          <LogOut size={17} strokeWidth={1.6} />
                          {t("nav.logout")}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={closeAll}
                    className="whitespace-nowrap rounded-full bg-espresso px-5 py-2.5 text-sm font-medium text-cream transition hover:opacity-85"
                  >
                    {t("nav.login")}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================
          SHOP DROPDOWN (desktop)
      ================================================= */}
      {isShopOpen && (
        <div className="absolute inset-x-0 top-full z-60 hidden border-y border-line bg-cream shadow-[0_24px_60px_rgba(52,31,26,0.15)] md:block">
          <div className="mx-auto grid max-w-7xl gap-12 px-10 py-12 lg:grid-cols-[1.8fr_1fr] lg:px-12">
            {/* LEFT — Categories */}
            <div>
              <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.35em] text-muted">
                <span className="h-px w-8 bg-espresso/40" />
                {t("nav.shopByOccasion")}
              </p>

              <div className="grid grid-cols-2 gap-x-12 gap-y-1">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => goToCategory(category.id)}
                    className="group flex items-center justify-between border-b border-line py-4 text-left transition-all duration-300 hover:border-espresso/40"
                  >
                    <span className="font-serif text-xl text-espresso transition-all duration-300 group-hover:translate-x-1 group-hover:text-espresso/70">
                     {t(`categories.${category.name}`, {
                        defaultValue: category.name,
                      })}
                    </span>
                    <ArrowRight
                      size={16}
                      strokeWidth={1.8}
                      className="text-espresso/0 transition-all duration-300 group-hover:text-espresso/50"
                    />
                  </button>
                ))}
              </div>

              {/* All products button */}
              <button
                type="button"
                onClick={() => goToCategory(null)}
                className="group mt-8 inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-cream transition duration-300 hover:gap-3 hover:opacity-90"
              >
                {t("nav.allProducts")}
                <ArrowRight size={16} strokeWidth={2} />
              </button>
            </div>

            {/* RIGHT — Free delivery card */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-espresso p-9">
              {/* Decorative circles */}
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-cream/5" />
              <div className="absolute -bottom-16 -right-6 h-48 w-48 rounded-full bg-cream/5" />

              <div className="relative">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-cream">
                  <ShoppingBag size={14} strokeWidth={1.8} />
                  {t("nav.freeDelivery")}
                </p>

                <p className="mt-6 font-serif text-3xl leading-tight text-cream">
                  {t("nav.onOrdersOver")}
                </p>

                <p className="mt-8 mask-linear-from-neutral text-6xl font-medium italic text-cream">
                  50$
                </p>
              </div>

              <button
                type="button"
                onClick={() => goToCategory(null)}
                className="relative mt-10 self-start rounded-full bg-winter px-7 py-3.5 text-sm font-medium text-espresso shadow-lg transition duration-300 hover:-translate-y-0.5 hover:bg-winter"
              >
                {t("nav.shopAllGifts")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================
          SEARCH PANEL
      ================================================= */}
      {isSearchOpen && (
        <div className="absolute inset-x-0 top-full border-y border-line bg-cream">
          <div className="mx-auto max-w-3xl px-5 py-8 sm:px-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              className="relative"
            >
              <Search
                size={20}
                strokeWidth={1.5}
                className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                autoFocus
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder={t("nav.searchPlaceholder")}
                className="w-full rounded-full border border-line bg-white py-4 pl-13 pr-16 text-sm text-espresso outline-none transition placeholder:text-muted/60 focus:border-espresso"
              />

              <button
                type="submit"
                disabled={!searchValue.trim()}
                aria-label="Submit search"
                className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-espresso text-cream transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowRight size={17} strokeWidth={1.6} />
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[11px] uppercase tracking-[0.2em] text-muted">
                {t("nav.popular")}
              </span>

              {POPULAR_SEARCHES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handlePopular(item)}
                  className="rounded-full border border-line bg-white px-4 py-2 text-xs text-espresso transition hover:border-espresso hover:bg-espresso hover:text-cream"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================
          MOBILE MENU
      ================================================= */}
      {isMobileOpen && (
        <div className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-line bg-white px-5 py-5 md:hidden">
          <div className="flex flex-col gap-1">
            <button type="button" onClick={goHome} className={menuItemClass}>
              {t("nav.home")}
            </button>

            {/* Shop accordion */}
            <button
              type="button"
              onClick={() => setIsMobileShopOpen((prev) => !prev)}
              aria-expanded={isMobileShopOpen}
              className={`${menuItemClass} justify-between`}
            >
              {t("nav.shop")}
              <ChevronDown
                size={16}
                strokeWidth={1.8}
                className={`transition-transform duration-300 ${
                  isMobileShopOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isMobileShopOpen && (
              <div className="ml-4 flex flex-col border-l border-line pl-3">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => goToCategory(category.id)}
                    className={menuItemClass}
                  >
                    {t(`categories.${category.name}`, {
                      defaultValue: category.name,
                    })}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => goToCategory(null)}
                  className={`${menuItemClass} font-medium`}
                >
                  {t("nav.allProducts")}
                  <ArrowRight size={15} strokeWidth={1.6} />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                closeAll();
                navigate("/promotions");
              }}
              className={menuItemClass}
            >
              {t("nav.promotion")}
            </button>

            <button
              type="button"
              onClick={() => goToSection("contact")}
              className={menuItemClass}
            >
              {t("nav.contact")}
            </button>

            <Link
              to="/favorites"
              onClick={closeAll}
              className={`${menuItemClass} justify-between`}
            >
              <span className="flex items-center gap-3">
                <Heart size={17} strokeWidth={1.6} />
                {t("nav.favorites")}
              </span>

              {favoriteCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-espresso px-1 text-[10px] font-semibold text-cream">
                  {favoriteCount}
                </span>
              )}
            </Link>

            {/* Mobile language switch */}
            <div className="px-1 py-2">
              <LanguageSwitch />
            </div>

            <div className="my-2 border-t border-line" />

            {user ? (
              <>
                <p className="truncate px-4 py-2 text-xs uppercase tracking-[0.18em] text-muted">
                  {user.name}
                </p>

                <Link
                  to="/my-orders"
                  onClick={closeAll}
                  className={menuItemClass}
                >
                  <Package size={17} strokeWidth={1.6} />
                  {t("nav.myOrders")}
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className={menuItemClass}
                >
                  <LogOut size={17} strokeWidth={1.6} />
                  {t("nav.logout")}
                </button>
              </>
            ) : (
              <Link
                to="/register"
                onClick={closeAll}
                className="mt-1 rounded-full bg-espresso px-4 py-3.5 text-center text-sm font-medium text-cream"
              >
                {t("nav.createAccount")}
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;