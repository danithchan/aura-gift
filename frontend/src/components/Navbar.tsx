import { useState } from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import logo from "../assets/logo.png";

import {
  Menu,
  X,
  ShoppingCart,
  Heart,
  User,
  Package,
  ChevronDown,
  Search,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useFavorite } from "../context/FavoriteContext";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] =
    useState(false);
  const [isSearchOpen, setIsSearchOpen] =
    useState(false);
  const [searchValue, setSearchValue] =
    useState("");

  const { user, logoutUser } = useAuth();
  const { cartCount } = useCart();
  const { favorites } = useFavorite();

  const favoriteCount = favorites.length;

  const navigate = useNavigate();
  const location = useLocation();

  // =====================================================
  // CLOSE MOBILE MENU
  // =====================================================
  const closeMobileMenu = () => {
    setIsOpen(false);
    setIsProfileOpen(false);
  };

  // =====================================================
  // CLOSE SEARCH
  // =====================================================
  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchValue("");
  };

  // =====================================================
  // TOGGLE SEARCH
  // =====================================================
  const toggleSearch = () => {
    setIsSearchOpen((prev) => !prev);
    setIsProfileOpen(false);
  };

  // =====================================================
  // SEARCH PRODUCT
  // =====================================================
  const handleSearch = (value?: string) => {
    const query = (value ?? searchValue).trim();

    if (!query) {
      return;
    }

    closeMobileMenu();
    closeSearch();

    if (location.pathname !== "/") {
      navigate("/");
    }

    setTimeout(
      () => {
        const productsSection =
          document.getElementById("products");

        if (productsSection) {
          productsSection.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }

        window.dispatchEvent(
          new CustomEvent("aura-search", {
            detail: query,
          })
        );
      },
      location.pathname === "/" ? 100 : 250
    );
  };

  // =====================================================
  // QUICK SEARCH
  // =====================================================
  const handleQuickSearch = (query: string) => {
    setSearchValue(query);
    handleSearch(query);
  };

  // =====================================================
  // LOGOUT
  // =====================================================
  const handleLogout = () => {
    logoutUser();
    setIsOpen(false);
    setIsProfileOpen(false);
    closeSearch();
  };

  // =====================================================
  // GO HOME
  // =====================================================
  const goHome = () => {
    closeMobileMenu();
    closeSearch();

    if (location.pathname === "/") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } else {
      navigate("/");
    }
  };

  // =====================================================
  // GO TO SECTION
  // =====================================================
  const goToSection = (sectionId: string) => {
    closeMobileMenu();
    closeSearch();

    // -----------------------------------------------
    // Already on Home
    // -----------------------------------------------
    if (location.pathname === "/") {
      const section =
        document.getElementById(sectionId);

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }

      return;
    }

    // -----------------------------------------------
    // Other page → Home → Section
    // -----------------------------------------------
    navigate("/");

    setTimeout(() => {
      const section =
        document.getElementById(sectionId);

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 200);
  };

  return (
    <>
      {/* =================================================
          PROMOTION BAR
      ================================================= */}
      <div className="bg-black px-4 py-2 text-center font-sans text-[11px] tracking-[0.18em] text-white sm:text-xs">
        FREE DELIVERY ON ORDERS OVER $50 ✦
      </div>

      {/* =================================================
          NAVBAR
      ================================================= */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-20.5 max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">

          {/* =================================================
              LOGO
          ================================================= */}
          <button
            type="button"
            onClick={goHome}
            className="flex shrink-0 border-0 bg-transparent p-0 transition-opacity duration-300 hover:opacity-70"
            aria-label="Go to home"
          >
            <img
              src={logo}
              alt="Chiro"
              className="h-32 w-auto object-contain sm:h-32 md:h-44"
            />
          </button>

          {/* =================================================
              DESKTOP NAVIGATION
          ================================================= */}
          <div className="hidden items-center gap-8 md:flex lg:gap-10">

            {/* HOME */}
            <button
              type="button"
              onClick={goHome}
              className={`relative text-[13px] font-medium uppercase tracking-[0.12em] transition-colors duration-300 ${
                location.pathname === "/"
                  ? "text-black"
                  : "text-gray-800"
              } hover:text-gray-400`}
            >
              Home
            </button>

            {/* CATEGORIES */}
            <button
              type="button"
              onClick={() =>
                goToSection("categories")
              }
              className="relative text-[13px] font-medium uppercase tracking-[0.12em] text-gray-800 transition-colors duration-300 hover:text-gray-400"
            >
              Categories
            </button>

            {/* PRODUCTS */}
            <button
              type="button"
              onClick={() =>
                goToSection("products")
              }
              className="relative text-[13px] font-medium uppercase tracking-[0.12em] text-gray-800 transition-colors duration-300 hover:text-gray-400"
            >
              Products
            </button>

            {/* PROMOTION */}
            <button
              type="button"
              onClick={() =>
                goToSection("promotions")
              }
              className="relative text-[13px] font-medium uppercase tracking-[0.12em] text-gray-800 transition-colors duration-300 hover:text-gray-400"
            >
              Promotion
            </button>

            {/* CONTACT */}
            <button
              type="button"
              onClick={() =>
                goToSection("contact")
              }
              className="relative text-[13px] font-medium uppercase tracking-[0.12em] text-gray-800 transition-colors duration-300 hover:text-gray-400"
            >
              Contact
            </button>
          </div>

          {/* =================================================
              DESKTOP ACTIONS
          ================================================= */}
          <div className="hidden items-center gap-2 md:flex">

            {/* SEARCH */}
            <button
              type="button"
              onClick={toggleSearch}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 ${
                isSearchOpen
                  ? "bg-black text-white"
                  : "text-gray-700 hover:bg-gray-100 hover:text-black"
              }`}
              aria-label="Search products"
              aria-expanded={isSearchOpen}
            >
              {isSearchOpen ? (
                <X
                  size={19}
                  strokeWidth={1.7}
                />
              ) : (
                <Search
                  size={19}
                  strokeWidth={1.7}
                />
              )}
            </button>

            {/* FAVORITES */}
            <Link
              to="/favorites"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition-all duration-300 hover:bg-gray-100 hover:text-black"
              aria-label={`Favorites${
                favoriteCount > 0
                  ? `, ${favoriteCount} items`
                  : ""
              }`}
            >
              <Heart
                size={19}
                strokeWidth={1.7}
                fill={
                  location.pathname === "/favorites"
                    ? "currentColor"
                    : "none"
                }
              />

              {favoriteCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[9px] font-bold text-white">
                  {favoriteCount}
                </span>
              )}
            </Link>

            {/* CART */}
            <Link
              to="/cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition-all duration-300 hover:bg-gray-100 hover:text-black"
              aria-label="Shopping cart"
            >
              <ShoppingCart
                size={19}
                strokeWidth={1.7}
              />

              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* =================================================
                AUTHENTICATION
            ================================================= */}
            {!user ? (
              <>
                {/* LOGIN */}
                <Link
                  to="/login"
                  className="ml-1 flex h-10 items-center gap-2 rounded-full px-4 text-[13px] font-medium uppercase tracking-wide text-gray-800 transition-all duration-300 hover:bg-gray-100"
                >
                  <User
                    size={17}
                    strokeWidth={1.7}
                  />
                  Login
                </Link>

                {/* REGISTER */}
                <Link
                  to="/register"
                  className="rounded-full bg-black px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-white transition-all duration-300 hover:bg-gray-800 hover:shadow-lg"
                >
                  Register
                </Link>
              </>
            ) : (
              /* DESKTOP PROFILE */
              <div className="relative ml-1">
                <button
                  type="button"
                  onClick={() =>
                    setIsProfileOpen(
                      (prev) => !prev
                    )
                  }
                  className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-gray-800 transition-all duration-300 hover:bg-gray-100"
                >
                  <User
                    size={18}
                    strokeWidth={1.7}
                  />

                  <span className="max-w-24 truncate">
                    {user.name}
                  </span>

                  <ChevronDown
                    size={15}
                    strokeWidth={1.7}
                    className={`transition-transform duration-300 ${
                      isProfileOpen
                        ? "rotate-180"
                        : ""
                    }`}
                  />
                </button>

                {/* PROFILE DROPDOWN */}
                {isProfileOpen && (
                  <div className="absolute right-0 mt-3 w-56 overflow-hidden rounded-2xl border border-gray-100 bg-white p-2 shadow-2xl">

                    <Link
                      to="/profile"
                      onClick={() =>
                        setIsProfileOpen(false)
                      }
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
                    >
                      <User
                        size={18}
                        strokeWidth={1.7}
                      />
                      My Profile
                    </Link>

                    <Link
                      to="/my-orders"
                      onClick={() =>
                        setIsProfileOpen(false)
                      }
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
                    >
                      <Package
                        size={18}
                        strokeWidth={1.7}
                      />
                      My Orders
                    </Link>

                    {/* FAVORITES */}
                    <Link
                      to="/favorites"
                      onClick={() =>
                        setIsProfileOpen(false)
                      }
                      className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
                    >
                      <span className="flex items-center gap-3">
                        <Heart
                          size={18}
                          strokeWidth={1.7}
                        />
                        My Favorites
                      </span>

                      {favoriteCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[9px] font-bold text-white">
                          {favoriteCount}
                        </span>
                      )}
                    </Link>

                    <div className="my-1 border-t border-gray-100" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-gray-700 transition hover:bg-gray-50"
                    >
                      <User
                        size={18}
                        strokeWidth={1.7}
                      />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* =================================================
              MOBILE BUTTON
          ================================================= */}
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full text-gray-800 transition hover:bg-gray-100 md:hidden"
            onClick={() => {
              setIsOpen((prev) => !prev);

              if (isOpen) {
                setIsProfileOpen(false);
              }

              setIsSearchOpen(false);
            }}
            aria-label="Toggle menu"
          >
            {isOpen ? (
              <X
                size={25}
                strokeWidth={1.7}
              />
            ) : (
              <Menu
                size={25}
                strokeWidth={1.7}
              />
            )}
          </button>
        </div>

        {/* =================================================
            SEARCH OVERLAY
        ================================================= */}
        <div
          className={`overflow-hidden border-t border-gray-100 bg-white transition-all duration-500 ease-in-out ${
            isSearchOpen
              ? "max-h-125 opacity-100"
              : "max-h-0 opacity-0"
          }`}
        >
          <div className="mx-auto max-w-5xl px-5 py-7 sm:px-6 sm:py-9">

            {/* SEARCH HEADER */}
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles
                  size={14}
                  strokeWidth={1.4}
                  className="text-black/40"
                />

                <p className="text-[10px] uppercase tracking-[0.3em] text-black/40">
                  Find something special
                </p>
              </div>

              <button
                type="button"
                onClick={closeSearch}
                className="flex h-8 w-8 items-center justify-center rounded-full text-black/40 transition hover:bg-black/5 hover:text-black"
                aria-label="Close search"
              >
                <X
                  size={17}
                  strokeWidth={1.5}
                />
              </button>
            </div>

            {/* SEARCH INPUT */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              className="relative"
            >
              <Search
                size={23}
                strokeWidth={1.4}
                className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-black/35"
              />

              <input
                autoFocus={isSearchOpen}
                type="text"
                value={searchValue}
                onChange={(e) =>
                  setSearchValue(
                    e.target.value
                  )
                }
                placeholder="Search for gifts, birthdays, anniversaries..."
                className="w-full rounded-2xl border border-black/10 bg-[#faf9f7] py-5 pl-14 pr-16 text-sm text-black outline-none transition placeholder:text-black/30 focus:border-black/30 focus:bg-white"
              />

              <button
                type="submit"
                disabled={!searchValue.trim()}
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl bg-black text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:bg-black/10 disabled:text-black/30"
                aria-label="Submit search"
              >
                <ArrowRight
                  size={18}
                  strokeWidth={1.5}
                />
              </button>
            </form>

            {/* QUICK SEARCHES */}
            <div className="mt-6">
              <p className="mb-3 text-[10px] uppercase tracking-[0.2em] text-black/35">
                Popular searches
              </p>

              <div className="flex flex-wrap gap-2">
                {[
                  "Birthday",
                  "Anniversary",
                  "For Her",
                  "For Him",
                  "Personalized",
                  "Special Gifts",
                ].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      handleQuickSearch(item)
                    }
                    className="rounded-full border border-black/10 bg-white px-4 py-2.5 text-xs text-black/60 transition duration-300 hover:border-black hover:bg-black hover:text-white"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* =================================================
            MOBILE MENU
        ================================================= */}
        {isOpen && (
          <div className="border-t border-gray-100 bg-white px-5 py-5 shadow-xl md:hidden">
            <div className="flex flex-col gap-1">

              {/* HOME */}
              <button
                type="button"
                onClick={goHome}
                className="rounded-xl px-4 py-3.5 text-left text-sm font-medium uppercase tracking-wide text-gray-800 transition hover:bg-gray-50"
              >
                Home
              </button>

              {/* CATEGORIES */}
              <button
                type="button"
                onClick={() =>
                  goToSection("categories")
                }
                className="rounded-xl px-4 py-3.5 text-left text-sm font-medium uppercase tracking-wide text-gray-800 transition hover:bg-gray-50"
              >
                Categories
              </button>

              {/* PRODUCTS */}
              <button
                type="button"
                onClick={() =>
                  goToSection("products")
                }
                className="rounded-xl px-4 py-3.5 text-left text-sm font-medium uppercase tracking-wide text-gray-800 transition hover:bg-gray-50"
              >
                Products
              </button>

              {/* PROMOTION */}
              <button
                type="button"
                onClick={() =>
                  goToSection("promotions")
                }
                className="rounded-xl px-4 py-3.5 text-left text-sm font-medium uppercase tracking-wide text-gray-800 transition hover:bg-gray-50"
              >
                Promotion
              </button>

              {/* CONTACT */}
              <button
                type="button"
                onClick={() =>
                  goToSection("contact")
                }
                className="rounded-xl px-4 py-3.5 text-left text-sm font-medium uppercase tracking-wide text-gray-800 transition hover:bg-gray-50"
              >
                Contact
              </button>

              {/* =================================================
                  FAVORITES
              ================================================= */}
              <Link
                to="/favorites"
                onClick={closeMobileMenu}
                className="flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-medium uppercase tracking-wide text-gray-800 transition hover:bg-gray-50"
              >
                <span className="flex items-center gap-3">
                  <Heart
                    size={19}
                    strokeWidth={1.7}
                    fill={
                      location.pathname ===
                      "/favorites"
                        ? "currentColor"
                        : "none"
                    }
                  />
                  Favorites
                </span>

                {favoriteCount > 0 && (
                  <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-black px-1 text-[10px] font-bold text-white">
                    {favoriteCount}
                  </span>
                )}
              </Link>

              {/* CART */}
              <Link
                to="/cart"
                onClick={closeMobileMenu}
                className="flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-medium uppercase tracking-wide text-gray-800 transition hover:bg-gray-50"
              >
                <span className="flex items-center gap-3">
                  <ShoppingCart
                    size={19}
                    strokeWidth={1.7}
                  />
                  Cart
                </span>

                {cartCount > 0 && (
                  <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-black px-1 text-[10px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </Link>

              <div className="my-3 border-t border-gray-100" />

              {/* =================================================
                  MOBILE AUTH
              ================================================= */}
              {!user ? (
                <>
                  {/* LOGIN */}
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium text-gray-800 transition hover:bg-gray-50"
                  >
                    <User
                      size={19}
                      strokeWidth={1.7}
                    />
                    Login
                  </Link>

                  {/* REGISTER */}
                  <Link
                    to="/register"
                    onClick={closeMobileMenu}
                    className="mt-1 rounded-xl bg-black px-4 py-3.5 text-center text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-gray-800"
                  >
                    Register
                  </Link>
                </>
              ) : (
                <>
                  {/* MOBILE PROFILE */}
                  <button
                    type="button"
                    onClick={() =>
                      setIsProfileOpen(
                        (prev) => !prev
                      )
                    }
                    className="flex w-full items-center justify-between rounded-xl bg-gray-50 px-4 py-3.5 text-sm font-medium text-gray-800"
                  >
                    <span className="flex items-center gap-3">
                      <User
                        size={19}
                        strokeWidth={1.7}
                      />

                      <span className="max-w-40 truncate">
                        {user.name}
                      </span>
                    </span>

                    <ChevronDown
                      size={17}
                      strokeWidth={1.7}
                      className={`transition-transform duration-300 ${
                        isProfileOpen
                          ? "rotate-180"
                          : ""
                      }`}
                    />
                  </button>

                  {/* MOBILE PROFILE DROPDOWN */}
                  {isProfileOpen && (
                    <div className="ml-3 mt-1 flex flex-col gap-1 border-l border-gray-200 pl-3">

                      <Link
                        to="/profile"
                        onClick={closeMobileMenu}
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
                      >
                        <User size={17} />
                        My Profile
                      </Link>

                      <Link
                        to="/my-orders"
                        onClick={closeMobileMenu}
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
                      >
                        <Package size={17} />
                        My Orders
                      </Link>

                      {/* MY FAVORITES */}
                      <Link
                        to="/favorites"
                        onClick={closeMobileMenu}
                        className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
                      >
                        <span className="flex items-center gap-3">
                          <Heart size={17} />
                          My Favorites
                        </span>

                        {favoriteCount > 0 && (
                          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[9px] font-bold text-white">
                            {favoriteCount}
                          </span>
                        )}
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-gray-700 transition hover:bg-gray-50"
                      >
                        <User size={17} />
                        Logout
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}

export default Navbar;
