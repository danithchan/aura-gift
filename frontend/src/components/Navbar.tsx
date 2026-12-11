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

const POPULAR_SEARCHES = [
  "Birthday",
  "Anniversary",
  "For Her",
  "For Him",
  "Personalized",
];

function Navbar() {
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

  // Run an action after we are on the Home page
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

  // categoryId = null means "All products"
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
      value.toLowerCase().replace(/gifts?|collection/g, "").replace(/\s+/g, "").trim();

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

  const navLinkClass =
    "text-sm font-medium text-espresso transition-opacity duration-300 hover:opacity-60";

  const iconButtonClass =
    "relative flex h-10 w-10 items-center justify-center rounded-full text-espresso transition-colors duration-300 hover:bg-cream-deep";

  const badgeClass =
    "absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-espresso px-1 text-[10px] font-semibold text-cream";

  const menuItemClass =
    "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-espresso transition hover:bg-cream-deep";

  return (
    <nav className="sticky top-0 z-50 border-b border-line bg-cream">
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
        <div className="flex h-20 items-center justify-between">
          {/* LOGO */}
          <button
            type="button"
            onClick={goHome}
            aria-label="Go to home"
            className="font-serif text-4xl font-medium leading-none text-espresso transition-opacity hover:opacity-70 sm:text-5xl"
          >
            Chiro.
          </button>

          {/* DESKTOP MENU */}
          <div className="hidden items-center gap-10 md:flex">
            <button type="button" onClick={goHome} className={navLinkClass}>
              Home
            </button>

            <button
              type="button"
              onClick={toggleShop}
              aria-expanded={isShopOpen}
              className={`${navLinkClass} flex items-center gap-1.5 ${
                isShopOpen ? "font-semibold" : ""
              }`}
            >
              Shop
              <ChevronDown
                size={14}
                strokeWidth={1.8}
                className={`transition-transform duration-300 ${
                  isShopOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                closeAll();
                navigate("/promotions");
              }}
              className={navLinkClass}
            >
              Promotion
            </button>

            <button
              type="button"
              onClick={() => goToSection("contact")}
              className={navLinkClass}
            >
              Contact
            </button>
          </div>

          {/* ACTIONS */}
          <div className="flex items-center gap-1">
            {/* SEARCH */}
            <button
              type="button"
              onClick={toggleSearch}
              aria-label="Search products"
              aria-expanded={isSearchOpen}
              className={iconButtonClass}
            >
              {isSearchOpen ? (
                <X size={20} strokeWidth={1.6} />
              ) : (
                <Search size={20} strokeWidth={1.6} />
              )}
            </button>

            {/* ACCOUNT (desktop) */}
            <div className="relative hidden md:block">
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
                <div className="absolute right-0 top-full z-50 mt-3 w-60 rounded-2xl border border-line bg-cream p-2 shadow-[0_12px_40px_rgba(52,31,26,0.12)]">
                  {user ? (
                    <>
                      <p className="truncate px-4 pb-2 pt-3 text-xs uppercase tracking-[0.18em] text-muted">
                        {user.name}
                      </p>

                      <Link
                        to="/profile"
                        onClick={closeAll}
                        className={menuItemClass}
                      >
                        <User size={17} strokeWidth={1.6} />
                        My Profile
                      </Link>

                      <Link
                        to="/my-orders"
                        onClick={closeAll}
                        className={menuItemClass}
                      >
                        <Package size={17} strokeWidth={1.6} />
                        My Orders
                      </Link>

                      <div className="my-1 border-t border-line" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        className={menuItemClass}
                      >
                        <LogOut size={17} strokeWidth={1.6} />
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={closeAll}
                        className={menuItemClass}
                      >
                        <User size={17} strokeWidth={1.6} />
                        Login
                      </Link>

                      <Link
                        to="/register"
                        onClick={closeAll}
                        className="mt-1 flex w-full items-center justify-center rounded-full bg-espresso px-4 py-3 text-sm font-medium text-cream transition hover:opacity-85"
                      >
                        Create account
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* FAVORITES */}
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
                  location.pathname === "/favorites"
                    ? "currentColor"
                    : "none"
                }
              />

              {favoriteCount > 0 && (
                <span className={badgeClass}>{favoriteCount}</span>
              )}
            </Link>

            {/* CART */}
            <Link to="/cart" aria-label="Shopping cart" className={iconButtonClass}>
              <ShoppingBag size={20} strokeWidth={1.6} />

              {cartCount > 0 && (
                <span className={badgeClass}>{cartCount}</span>
              )}
            </Link>

            {/* MOBILE MENU BUTTON */}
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
                <X size={24} strokeWidth={1.6} />
              ) : (
                <Menu size={24} strokeWidth={1.6} />
              )}
            </button>
          </div>
        </div>

        {/* TAGLINE */}
        <div className="hidden border-t border-line py-3 text-center text-sm tracking-[0.08em] text-cream/70 md:block">          Thoughtful Gifts. Beautiful Moments.
        </div>
      </div>

      {/* =================================================
          SHOP DROPDOWN (desktop)
      ================================================= */}
      {isShopOpen && (
        <div className="absolute inset-x-0 top-full z-60 hidden border-y border-line bg-[#fffff1] shadow-[0_18px_40px_rgba(52,31,26,0.12)] md:block">
          <div className="mx-auto grid max-w-7xl gap-10 px-8 py-9 lg:grid-cols-[1.6fr_1fr] lg:px-10">
            {/* Categories */}
            <div>
              <p className="mb-4 text-[11px] uppercase tracking-[0.3em] text-muted">
                Shop by occasion
              </p>

              <div className="grid grid-cols-2 gap-x-10">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => goToCategory(category.id)}
                    className="border-b border-line py-3.5 text-left font-serif text-2xl text-espresso transition-opacity hover:opacity-60"
                  >
                    {category.name}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => goToCategory(null)}
                  className="flex items-center gap-2 border-b border-line py-3.5 text-left font-serif text-2xl text-espresso transition-opacity hover:opacity-60"
                >
                  All products
                  <ArrowRight size={20} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Free delivery card */}
            <div className="flex flex-col justify-between rounded-3xl bg-espresso p-8">
              <p className="text-[11px] uppercase tracking-[0.3em] text-cream/70">
                Free delivery
              </p>

             <p className="mt-6 italic font-serif text-3xl text-cream text-[40px] ">
  On orders over <span className="font-sans font-extralight">50$</span>
</p>
              <button
                type="button"
                onClick={() => goToCategory(null)}
                className="mt-8 self-start rounded-full bg-winter px-6 py-3 text-sm font-medium text-espresso transition hover:opacity-85"
              >
                Shop all gifts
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
                placeholder="Search for gifts..."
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
                Popular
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
        <div className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-line bg-cream px-5 py-5 md:hidden">
          <div className="flex flex-col gap-1">
            <button type="button" onClick={goHome} className={menuItemClass}>
              Home
            </button>

            {/* Shop accordion */}
            <button
              type="button"
              onClick={() => setIsMobileShopOpen((prev) => !prev)}
              aria-expanded={isMobileShopOpen}
              className={`${menuItemClass} justify-between`}
            >
              Shop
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
                    {category.name}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => goToCategory(null)}
                  className={`${menuItemClass} font-medium`}
                >
                  All products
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
              Promotion
            </button>

            <button
              type="button"
              onClick={() => goToSection("contact")}
              className={menuItemClass}
            >
              Contact
            </button>

            <Link
              to="/favorites"
              onClick={closeAll}
              className={`${menuItemClass} justify-between`}
            >
              <span className="flex items-center gap-3">
                <Heart size={17} strokeWidth={1.6} />
                Favorites
              </span>

              {favoriteCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-espresso px-1 text-[10px] font-semibold text-cream">
                  {favoriteCount}
                </span>
              )}
            </Link>

            <div className="my-2 border-t border-line" />

            {user ? (
              <>
                <p className="truncate px-4 py-2 text-xs uppercase tracking-[0.18em] text-muted">
                  {user.name}
                </p>

                <Link to="/profile" onClick={closeAll} className={menuItemClass}>
                  <User size={17} strokeWidth={1.6} />
                  My Profile
                </Link>

                <Link to="/my-orders" onClick={closeAll} className={menuItemClass}>
                  <Package size={17} strokeWidth={1.6} />
                  My Orders
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className={menuItemClass}
                >
                  <LogOut size={17} strokeWidth={1.6} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeAll} className={menuItemClass}>
                  <User size={17} strokeWidth={1.6} />
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={closeAll}
                  className="mt-1 rounded-full bg-espresso px-4 py-3.5 text-center text-sm font-medium text-cream"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;