import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

if (import.meta.env.PROD && !configuredApiUrl) {
  throw new Error("VITE_API_URL must be configured for production.");
}

const API_URL = configuredApiUrl || "http://localhost:5000";

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Clean token: strip quotes/spaces, reject undefined/null/bad format
const getCleanToken = (key: string): string | null => {
  const raw = localStorage.getItem(key);

  if (!raw) return null;

  const token = raw.trim().replace(/^["']|["']$/g, "");

  const isInvalid =
    !token ||
    token === "undefined" ||
    token === "null" ||
    token.split(".").length !== 3; // JWT must be xxx.yyy.zzz

  if (isInvalid) {
    console.warn(`⚠️ Invalid token in "${key}" removed.`);
    localStorage.removeItem(key);
    return null;
  }

  return token;
};

// Login/register errors must not clear the session
const isAuthRequest = (url?: string) =>
  Boolean(url?.includes("/auth/login") || url?.includes("/auth/register"));
const PROTECTED_CUSTOMER_PATHS = [
  "/cart",
  "/checkout",
  "/profile",
  "/my-orders",
  "/orders",
  "/favorites",
];

const isProtectedCustomerPath = (path: string) =>
  PROTECTED_CUSTOMER_PATHS.some((p) => path.startsWith(p));
// REQUEST INTERCEPTOR
api.interceptors.request.use(
  (config) => {
    const isAdminRequest = window.location.pathname.startsWith("/admin");

    const token = isAdminRequest
      ? getCleanToken("admin_token")
      : getCleanToken("customer_token");

    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (axios.isCancel(error) || error?.code === "ERR_CANCELED") {
      return Promise.reject(error);
    }

    const status = error?.response?.status;
    const requestUrl = error?.config?.url;
    const currentPath = window.location.pathname;

    if (isAuthRequest(requestUrl)) {
      return Promise.reject(error);
    }

    // 401 UNAUTHORIZED
    if (status === 401) {
      console.warn("🔒 Session expired or unauthorized.");

      if (currentPath.startsWith("/admin")) {
        localStorage.removeItem("admin_token");
        localStorage.removeItem("admin_user");

        if (currentPath !== "/admin/login") {
          window.location.href = "/admin/login";
        }
      } else {
        localStorage.removeItem("customer_token");
        localStorage.removeItem("customer_user");

        if (isProtectedCustomerPath(currentPath) && currentPath !== "/login") {
          window.location.href = "/login";
        }
      }
    }

    // 403 FORBIDDEN
    if (status === 403) {
      console.warn("🚫 Access forbidden.");

      if (currentPath.startsWith("/admin")) {
        localStorage.removeItem("admin_token");
        localStorage.removeItem("admin_user");

        window.location.href = "/admin/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;