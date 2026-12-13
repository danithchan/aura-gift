import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getPoster } from "../api/poster.api";
let seenThisLoad = false; // resets on every page reload


export default function PromoPopup() {
  const { pathname } = useLocation();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false); // for animation
  const isAdmin = pathname.startsWith("/admin");

  const close = useCallback(() => {
    setShown(false);
   seenThisLoad = true;
    setTimeout(() => setOpen(false), 200);
  }, []);

   useEffect(() => {
    if (isAdmin || seenThisLoad) return;

    const controller = new AbortController();
    getPoster(controller.signal).then((poster) => {
      if (poster?.isActive && poster.imageUrl) {
        setImageUrl(poster.imageUrl);
      }
    });

    return () => controller.abort();
  }, [isAdmin]);

  // Preload image: open only if it loads successfully
  useEffect(() => {
    if (!imageUrl) return;
    const img = new Image();
    img.onload = () => {
      setOpen(true);
      requestAnimationFrame(() => setShown(true));
    };
    img.onerror = () => setImageUrl(null);
    img.src = imageUrl;
  }, [imageUrl]);

  // Close with Esc
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open || !imageUrl || isAdmin) return null;

  return (
    <div
      onClick={close}
      className={`fixed inset-0 z-100 flex items-center justify-center bg-espresso/60 p-4 backdrop-blur-sm transition-opacity duration-200 ${
        shown ? "opacity-100" : "opacity-0"
      }`}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative transition-transform duration-200 ${
          shown ? "scale-100" : "scale-95"
        }`}
      >
        <img
          src={imageUrl}
          alt="CHIRO promotion"
          className="max-h-[85vh] max-w-[92vw] rounded-2xl shadow-2xl"
        />
        <button
          onClick={close}
          aria-label="Close"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-espresso/30 bg-[#FFF8E7]/90 text-espresso shadow transition hover:bg-white"
        >
          ✕
        </button>
      </div>
    </div>
  );
}