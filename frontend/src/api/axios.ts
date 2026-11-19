import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// ==========================================
// HELPERS
// ==========================================

// សម្អាត token: ដក quote/space ហើយច្រានចោល undefined/null/ទម្រង់ខុស
const getCleanToken = (key: string): string | null => {
  const raw = localStorage.getItem(key);

  if (!raw) return null;

  const token = raw.trim().replace(/^["']|["']$/g, "");

  const isInvalid =
    !token ||
    token === "undefined" ||
    token === "null" ||
    token.split(".").length !== 3; // JWT ត្រូវមាន xxx.yyy.zzz

  if (isInvalid) {
    console.warn(`⚠️ Invalid token in "${key}" removed.`);
    localStorage.removeItem(key);
    return null;
  }

  return token;
};

// Request login/register មិនត្រូវ clear session ទេ
const isAuthRequest = (url?: string) =>
  Boolean(url?.includes("/auth/login") || url?.includes("/auth/register"));

// ==========================================
// REQUEST INTERCEPTOR
// ==========================================

api.interceptors.request.use(
  (config) => {
    const currentPath = window.location.pathname;

    // ========================================
    // SELECT TOKEN BASED ON CURRENT AREA
    // ========================================

    const isAdminRequest = currentPath.startsWith("/admin");

    const token = isAdminRequest
      ? getCleanToken("admin_token")
      : getCleanToken("customer_token");

    console.log("🔐 API Request:", config.method?.toUpperCase(), config.url);
    console.log("👤 Area:", isAdminRequest ? "ADMIN" : "CUSTOMER");
    console.log("🔑 Token exists:", Boolean(token));

    // ========================================
    // ADD JWT TOKEN
    // ========================================

    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log(
      "📡 Authorization:",
      config.headers?.Authorization ? "Bearer [TOKEN]" : "MISSING"
    );

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);

// ==========================================
// RESPONSE INTERCEPTOR
// ==========================================

api.interceptors.response.use(
  (response) => {
    return response;
  },

  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url;
    const currentPath = window.location.pathname;

    // ========================================
    // LOGIN / REGISTER ERROR → កុំ clear session
    // ========================================

    if (isAuthRequest(requestUrl)) {
      return Promise.reject(error);
    }

    // ========================================
    // 401 UNAUTHORIZED
    // ========================================

    if (status === 401) {
      console.warn("🔒 Session expired or unauthorized.");

      // ======================================
      // ADMIN SESSION
      // ======================================

      if (currentPath.startsWith("/admin")) {
        localStorage.removeItem("admin_token");
        localStorage.removeItem("admin_user");

        console.warn("👤 Admin session cleared.");

        if (currentPath !== "/admin/login") {
          window.location.href = "/admin/login";
        }
      }

      // ======================================
      // CUSTOMER SESSION
      // ======================================

      else {
        localStorage.removeItem("customer_token");
        localStorage.removeItem("customer_user");

        console.warn("👤 Customer session cleared.");

        if (currentPath !== "/login") {
          window.location.href = "/login";
        }
      }
    }

    // ========================================
    // 403 FORBIDDEN
    // ========================================

    if (status === 403) {
      console.warn("🚫 Access forbidden.");

      // Admin page → send back to admin login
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