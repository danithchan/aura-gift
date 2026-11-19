import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react";

import { addToCart } from "../api/cart.api";
import { useCart } from "../context/CartContext";
import { useFavorite } from "../context/FavoriteContext";
import { useAuth } from "../context/AuthContext";

interface ProductCardProps {
  product: {
    id: number;
    name: string;
    description?: string;
    price: string | number;
    stock: number;
    image?: string;
  };
}

function ProductCard({ product }: ProductCardProps) {
  const [loading, setLoading] = useState(false);

  const { refreshCart } = useCart();
  const { user } = useAuth();

  const {
    toggleFavorite,
    isFavorite,
  } = useFavorite();

  const favorite = isFavorite(product.id);

  // ==============================
  // ADD TO CART
  // ==============================
  const handleAddToCart = async () => {
    const token = localStorage.getItem("customer_token");

    if (!token) {
      alert("Please login first.");
      return;
    }

    try {
      setLoading(true);

      await addToCart(product.id, 1);
      await refreshCart();

      alert(`${product.name} added to cart! 🛒`);
    } catch (error: any) {
      console.error(error);

      alert(
        error?.response?.data?.message ||
          "Failed to add product to cart."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // FAVORITE
  // ==============================
  const handleToggleFavorite = async () => {
    if (!user) {
      alert("Please login first to add favorites. ❤️");
      return;
    }

    try {
      await toggleFavorite(product);
    } catch (error: any) {
      console.error(
        "Failed to update favorite:",
        error
      );

      alert(
        error?.response?.data?.message ||
          "Failed to update favorite."
      );
    }
  };

  const isInStock = product.stock > 0;

  return (
    <article
      className="
        group
        overflow-hidden
        rounded-xl
        border border-black/10
        bg-white
        transition duration-500
        hover:-translate-y-1
        hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)]
        sm:rounded-2xl
        lg:rounded-3xl
      "
    >
      {/* ==============================
          PRODUCT IMAGE
      ============================== */}
      <div
        className="
          relative
          aspect-square
          overflow-hidden
          bg-[#f0eeeb]
        "
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="
              h-full
              w-full
              object-cover
              transition duration-700
              group-hover:scale-105
            "
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <div
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-full
                border border-black/10
                bg-white
                text-lg
                sm:h-16
                sm:w-16
                sm:text-2xl
                lg:h-24
                lg:w-24
                lg:text-4xl
              "
            >
              🎁
            </div>
          </div>
        )}

        {/* Decorative Circle */}
        <div
          className="
            pointer-events-none
            absolute
            -bottom-6
            -right-6
            h-16
            w-16
            rounded-full
            border border-black/10
            sm:-bottom-8
            sm:-right-8
            sm:h-24
            sm:w-24
            lg:-bottom-10
            lg:-right-10
            lg:h-32
            lg:w-32
          "
        />

        {/* Stock Badge */}
        <div
          className={`
            absolute
            left-1.5
            top-1.5
            rounded-full
            px-2
            py-1
            text-[7px]
            font-medium
            uppercase
            tracking-[0.08em]
            sm:left-3
            sm:top-3
            sm:px-2.5
            sm:py-1.5
            sm:text-[9px]
            lg:left-4
            lg:top-4
            lg:px-3
            lg:py-1.5
            lg:text-[10px]
            lg:tracking-[0.18em]
            ${
              isInStock
                ? "bg-white text-black"
                : "bg-black text-white"
            }
          `}
        >
          {isInStock ? "In Stock" : "Sold Out"}
        </div>

        {/* ==============================
            FAVORITE
        ============================== */}
        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={
            favorite
              ? "Remove from favorites"
              : "Add to favorites"
          }
          aria-pressed={favorite}
          className={`
            absolute
            right-1.5
            top-1.5
            flex
            h-7
            w-7
            items-center
            justify-center
            rounded-full
            shadow-sm
            transition
            duration-300
            hover:scale-110
            sm:right-3
            sm:top-3
            sm:h-8
            sm:w-8
            lg:right-4
            lg:top-4
            lg:h-10
            lg:w-10
            ${
              favorite
                ? "bg-black text-white"
                : "bg-white text-black"
            }
          `}
        >
          <Heart
            size={13}
            strokeWidth={1.5}
            fill={
              favorite
                ? "currentColor"
                : "none"
            }
            className="
              transition-all
              duration-300
              sm:h-3.75
              sm:w-3.75
              lg:h-4.25
              lg:w-4.25
            "
          />
        </button>

        {/* Hover Arrow */}
        <div
          className="
            pointer-events-none
            absolute
            inset-0
            flex
            items-end
            justify-end
            bg-black/0
            p-2
            transition
            duration-500
            group-hover:bg-black/5
            sm:p-3
            lg:p-5
          "
        >
          <div
            className="
              flex
              h-7
              w-7
              translate-y-2
              items-center
              justify-center
              rounded-full
              bg-black
              text-white
              opacity-0
              transition
              duration-500
              group-hover:translate-y-0
              group-hover:opacity-100
              sm:h-8
              sm:w-8
              lg:h-10
              lg:w-10
            "
          >
            <ArrowUpRight
              size={14}
              strokeWidth={1.5}
              className="sm:h-4 sm:w-4 lg:h-4.5 lg:w-4.5"
            />
          </div>
        </div>
      </div>

      {/* ==============================
          PRODUCT INFORMATION
      ============================== */}
      <div
        className="
          p-2
          sm:p-4
          lg:p-6
        "
      >
        {/* Collection */}
        <p
          className="
            hidden
            text-[10px]
            uppercase
            tracking-[0.22em]
            text-black/40
            sm:block
          "
        >
          chiro Collection
        </p>

        {/* Product Name */}
        <h3
          className="
            mt-0
            line-clamp-2
            font-serif
            text-[12px]
            font-medium
            leading-tight
            text-black
            sm:mt-2
            sm:text-base
            lg:text-xl
          "
        >
          {product.name}
        </h3>

        {/* Description */}
        <p
          className="
            mt-2
            hidden
            min-h-10
            text-sm
            leading-6
            text-black/55
            sm:block
          "
        >
          {product.description ||
            "A beautiful gift for someone special."}
        </p>

        {/* ==============================
            PRICE + STOCK
        ============================== */}
        <div
          className="
            mt-2
            flex
            items-end
            justify-between
            border-t
            border-black/10
            pt-2
            sm:mt-4
            sm:pt-3
            lg:mt-5
            lg:pt-4
          "
        >
          <div>
            <p
              className="
                hidden
                text-[10px]
                uppercase
                tracking-[0.18em]
                text-black/40
                sm:block
              "
            >
              Price
            </p>

            <span
              className="
                mt-0
                block
                font-serif
                text-sm
                font-medium
                text-black
                sm:mt-1
                sm:text-lg
                lg:text-xl
              "
            >
              ${Number(product.price).toFixed(2)}
            </span>
          </div>

          <span
            className="
              hidden
              text-xs
              text-black/40
              sm:block
            "
          >
            {product.stock} available
          </span>
        </div>

        {/* ==============================
            BUTTONS
        ============================== */}
        <div
          className="
            mt-2
            space-y-1.5
            sm:mt-4
            sm:space-y-2
            lg:mt-5
          "
        >
          {/* View Details */}
          <Link
            to={`/products/${product.id}`}
            className="
              group/details
              flex
              w-full
              items-center
              justify-between
              rounded-lg
              border
              border-black/15
              bg-white
              px-2
              py-2
              text-[9px]
              font-medium
              text-black
              transition
              duration-300
              hover:bg-[#f3f1ee]
              sm:rounded-xl
              sm:px-3
              sm:py-2.5
              sm:text-xs
              lg:rounded-2xl
              lg:px-4
              lg:py-3.5
              lg:text-sm
            "
          >
            <span>Details</span>

            <ArrowUpRight
              size={12}
              strokeWidth={1.5}
              className="
                transition-transform
                duration-300
                group-hover/details:translate-x-0.5
                group-hover/details:-translate-y-0.5
                sm:h-3.75
                sm:w-3.75
                lg:h-4.25
                lg:w-4.25
              "
            />
          </Link>

          {/* Add To Cart */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isInStock || loading}
            className="
              flex
              w-full
              items-center
              justify-center
              gap-1
              rounded-lg
              bg-black
              px-2
              py-2
              text-[9px]
              font-medium
              text-white
              transition
              duration-300
              hover:bg-black/80
              disabled:cursor-not-allowed
              disabled:bg-black/20
              sm:gap-1.5
              sm:rounded-xl
              sm:px-3
              sm:py-2.5
              sm:text-xs
              lg:gap-2
              lg:rounded-2xl
              lg:px-4
              lg:py-3.5
              lg:text-sm
            "
          >
            <ShoppingBag
              size={12}
              strokeWidth={1.5}
              className="sm:h-3.75 sm:w-3.75 lg:h-4.25 lg:w-4.25"
            />

            <span>
              {loading
                ? "Adding..."
                : !isInStock
                  ? "Sold Out"
                  : "Add to Cart"}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
