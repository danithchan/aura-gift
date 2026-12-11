import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { getActivePromotions, type Promotion } from "../api/promotionApi";
import { getDiscountPercent } from "../utils/promotion";

interface PromotionContextType {
  promotions: Promotion[];
  loading: boolean;
  // Discount text of the best promotion for a product, for example "15%"
  getDiscountFor: (productId: number) => string | null;
  ensurePromotionsLoaded: () => Promise<void>;
  refreshPromotions: () => Promise<void>;
}

const PromotionContext = createContext<PromotionContextType | undefined>(
  undefined
);

export function PromotionProvider({ children }: { children: ReactNode }) {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const isMounted = useRef(true);
  const hasLoaded = useRef(false);
  const request = useRef<Promise<void> | null>(null);
  const requestGeneration = useRef(0);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const ensurePromotionsLoaded = useCallback(() => {
    if (hasLoaded.current) {
      return Promise.resolve();
    }

    if (request.current) {
      return request.current;
    }

    setLoading(true);

    const generation = requestGeneration.current;
    let activeRequest: Promise<void>;

    activeRequest = getActivePromotions()
      .then((data) => {
        if (generation !== requestGeneration.current) return;

        hasLoaded.current = true;
        if (isMounted.current) setPromotions(data);
      })
      .catch((error) => {
        if (generation === requestGeneration.current) {
          console.error("Failed to load promotions:", error);
        }
      })
      .finally(() => {
        if (request.current === activeRequest) {
          request.current = null;
        }

        if (
          generation === requestGeneration.current &&
          isMounted.current
        ) {
          setLoading(false);
        }
      });

    request.current = activeRequest;
    return activeRequest;
  }, []);

  const refreshPromotions = useCallback(() => {
    if (!hasLoaded.current && !request.current) {
      return Promise.resolve();
    }

    const generation = ++requestGeneration.current;
    hasLoaded.current = false;

    const pendingRequest = request.current;
    if (pendingRequest) {
      return pendingRequest.then(() => {
        if (generation !== requestGeneration.current) {
          return Promise.resolve();
        }

        return ensurePromotionsLoaded();
      });
    }

    return ensurePromotionsLoaded();
  }, [ensurePromotionsLoaded]);

  // productId -> best (highest %) promotion discount.
  // Keep this rule the same as backend/src/utils/promotion.ts
  const discountByProduct = useMemo(() => {
    const best = new Map<number, { percent: number; discount: string }>();

    for (const promotion of promotions) {
      const productId = promotion.product?.id;
      const percent = getDiscountPercent(promotion.discount);

      if (!productId || !promotion.discount || percent <= 0) continue;

      const current = best.get(productId);

      if (!current || percent > current.percent) {
        best.set(productId, { percent, discount: promotion.discount });
      }
    }

    return best;
  }, [promotions]);

  const getDiscountFor = (productId: number) =>
    discountByProduct.get(productId)?.discount ?? null;

  return (
    <PromotionContext.Provider
      value={{
        promotions,
        loading,
        getDiscountFor,
        ensurePromotionsLoaded,
        refreshPromotions,
      }}
    >
      {children}
    </PromotionContext.Provider>
  );
}

export function usePromotions() {
  const context = useContext(PromotionContext);
  const ensurePromotionsLoaded = context?.ensurePromotionsLoaded;

  useEffect(() => {
    if (ensurePromotionsLoaded) {
      void ensurePromotionsLoaded();
    }
  }, [ensurePromotionsLoaded]);

  if (!context) {
    throw new Error("usePromotions must be used inside PromotionProvider");
  }

  return context;
}

export function useRefreshPromotions() {
  const context = useContext(PromotionContext);

  if (!context) {
    throw new Error("useRefreshPromotions must be used inside PromotionProvider");
  }

  return context.refreshPromotions;
}