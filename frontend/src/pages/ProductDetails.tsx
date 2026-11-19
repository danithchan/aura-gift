import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

import { getProductById } from "../api/product.api";
import { addToCart } from "../api/cart.api";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

import Navbar from "../components/Navbar";

function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { refreshCart } = useCart();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // =========================
  // LOAD PRODUCT
  // =========================
  useEffect(() => {
    const loadProduct = async () => {
      try {
        if (!id) return;

        const data = await getProductById(Number(id));
        setProduct(data);
      } catch (error) {
        console.error("Failed to load product:", error);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  // =========================
  // ADD TO CART
  // =========================
  const handleAddToCart = async () => {
    if (!user) {
      alert("Please login first.");
      return;
    }

    if (!product) return;

    try {
      setAdding(true);

      await addToCart(product.id, 1);
      await refreshCart();

      alert(`${product.name} added to cart! 🛒`);
    } catch (error: any) {
      alert(
        error?.response?.data?.message ||
          "Failed to add product to cart.",
      );
    } finally {
      setAdding(false);
    }
  };

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf9f7] text-black">
        <Navbar />

        <div className="flex min-h-[70vh] items-center justify-center px-6">
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-black">
              <ShoppingBag
                size={22}
                className="text-white"
              />
            </div>

            <p className="font-serif text-2xl italic">
              Loading gift...
            </p>

            <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-black/40">
              Please wait
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================
  // PRODUCT NOT FOUND
  // =========================
  if (!product) {
    return (
      <div className="min-h-screen bg-[#faf9f7] text-black">
        <Navbar />

        <main className="flex min-h-[70vh] items-center justify-center px-6">
          <div className="text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f3f1ee]">
              <ShoppingBag
                size={28}
                strokeWidth={1.5}
                className="text-black/30"
              />
            </div>

            <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.25em] text-black/40">
              Sorry
            </p>

            <h1 className="mt-3 font-serif text-4xl tracking-[-0.03em]">
              Product
              <span className="italic"> not found</span>
            </h1>

            <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-black/50">
              The gift you are looking for may have been
              removed or is no longer available.
            </p>

            <Link
              to="/"
              className="group mt-8 inline-flex items-center gap-4 bg-black px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition-all duration-300 hover:bg-black/80"
            >
              <ArrowLeft
                size={15}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />

              Back to Home
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const isInStock = product.stock > 0;

  return (
    <div className="min-h-screen bg-[#faf9f7] text-black">
      {/* =========================
          NAVBAR
      ========================= */}
      <Navbar />

      {/* =========================
          PRODUCT DETAILS
      ========================= */}
      <main className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:px-10">
        {/* Back */}
        <Link
          to="/"
          className="group inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-black/40 transition-colors hover:text-black"
        >
          <ArrowLeft
            size={14}
            className="transition-transform duration-300 group-hover:-translate-x-1"
          />

          Back to Products
        </Link>

        <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-20">
          {/* =========================
              LEFT - IMAGE
          ========================= */}
          <div>
            <div className="relative overflow-hidden bg-[#f0eeeb]">
              {/* Decorative circles */}
              <div className="pointer-events-none absolute -right-20 -top-20 z-10 h-64 w-64 rounded-full border border-black/10" />

              <div className="pointer-events-none absolute -bottom-28 -left-24 z-10 h-72 w-72 rounded-full border border-black/10" />

              {/* Image */}
              <div className="flex aspect-square w-full items-center justify-center p-8 sm:p-12">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="relative z-20 h-full w-full object-contain transition-transform duration-700 hover:scale-105"
                  />
                ) : (
                  <div className="relative z-20 flex h-full w-full items-center justify-center">
                    <ShoppingBag
                      size={80}
                      strokeWidth={1}
                      className="text-black/20"
                    />
                  </div>
                )}
              </div>

              {/* Image label */}
              <div className="absolute bottom-5 left-5 right-5 z-30">
                <div className="flex items-center justify-between bg-white/90 px-5 py-4 backdrop-blur-md">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.2em] text-black/40">
                      Aura Gift
                    </p>

                    <p className="mt-1 font-serif text-lg italic">
                      Specially chosen
                    </p>
                  </div>

                  <Sparkles
                    size={16}
                    className="text-black/30"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* =========================
              RIGHT - PRODUCT INFO
          ========================= */}
          <div className="flex flex-col justify-center">
            {/* Eyebrow */}
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-black" />

              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/50">
                Aura Gift Collection
              </p>
            </div>

            {/* Product Name */}
            <h1 className="mt-6 font-serif text-5xl leading-[0.95] tracking-[-0.04em] sm:text-6xl">
              {product.name}
            </h1>

            {/* Price */}
            <p className="mt-7 font-serif text-3xl">
              ${Number(product.price).toFixed(2)}
            </p>

            {/* Description */}
            <div className="mt-7 max-w-xl border-t border-black/10 pt-7">
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-black/35">
                About this gift
              </p>

              <p className="mt-4 text-sm leading-7 text-black/55">
                {product.description ||
                  "A special gift thoughtfully selected by Aura Gift."}
              </p>
            </div>

            {/* Stock */}
            <div className="mt-7 flex items-center gap-3">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                  isInStock
                    ? "bg-black"
                    : "bg-red-50"
                }`}
              >
                {isInStock ? (
                  <Check
                    size={14}
                    className="text-white"
                  />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-red-400" />
                )}
              </div>

              <div>
                <p
                  className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
                    isInStock
                      ? "text-black"
                      : "text-red-500"
                  }`}
                >
                  {isInStock
                    ? "Available"
                    : "Out of stock"}
                </p>

                {isInStock && (
                  <p className="mt-1 text-xs text-black/40">
                    {product.stock} available
                  </p>
                )}
              </div>
            </div>

            {/* Buttons */}
            <div className="mt-9 space-y-3">
              {/* Add To Cart */}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isInStock || adding}
                className="group flex w-full items-center justify-between bg-black px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition-all duration-300 hover:bg-black/80 disabled:cursor-not-allowed disabled:bg-black/20"
              >
                <span>
                  {adding
                    ? "Adding..."
                    : !isInStock
                      ? "Out of Stock"
                      : "Add to Cart"}
                </span>

                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>

              {/* View Cart */}
              <Link
                to="/cart"
                className="group flex w-full items-center justify-between border border-black/15 bg-white px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-black transition-all duration-300 hover:border-black hover:bg-black hover:text-white"
              >
                <span>View Shopping Bag</span>

                <ShoppingBag
                  size={15}
                  className="transition-transform duration-300 group-hover:scale-110"
                />
              </Link>
            </div>

            {/* Small details */}
            <div className="mt-9 grid grid-cols-2 border-y border-black/10 py-5">
              <div className="border-r border-black/10 pr-5">
                <p className="text-[9px] uppercase tracking-[0.18em] text-black/35">
                  Packaging
                </p>

                <p className="mt-2 font-serif text-base">
                  Beautifully wrapped
                </p>
              </div>

              <div className="pl-5">
                <p className="text-[9px] uppercase tracking-[0.18em] text-black/35">
                  Perfect for
                </p>

                <p className="mt-2 font-serif text-base">
                  Someone special
                </p>
              </div>
            </div>

            {/* Bottom note */}
            <div className="mt-6 flex items-center gap-3 text-[9px] uppercase tracking-[0.18em] text-black/35">
              <Sparkles size={13} />

              <span>
                Thoughtfully chosen · Beautifully wrapped
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* =========================
          CTA
      ========================= */}
      <section className="mt-10 bg-black px-6 py-20 text-white sm:px-8 lg:px-10">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/40">
            A little something special
          </p>

          <h2 className="font-serif text-4xl leading-tight tracking-[-0.03em] sm:text-6xl">
            Gifts made for
            <br />
            <span className="italic font-normal">
              beautiful moments.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/45">
            Find something thoughtful for birthdays,
            anniversaries, celebrations, and every special
            moment in between.
          </p>

          <Link
            to="/"
            className="group mt-8 inline-flex items-center gap-4 border border-white/25 px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 hover:bg-white hover:text-black"
          >
            Explore More Gifts

            <ArrowRight
              size={15}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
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
              Thoughtful gifts · Beautiful moments
            </p>
          </div>

          <p className="text-[10px] uppercase tracking-[0.15em] text-black/40">
            © {new Date().getFullYear()} chiro. All rights
            reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default ProductDetails;
