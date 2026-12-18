import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  ArrowRight,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { login } from "../api/auth.api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function AdminLogin() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  // IMPORTANT:
  // Admin must use loginAdmin(), NOT loginUser()
  const { loginAdmin } = useAuth();

  // ==========================================
  // ADMIN LOGIN
  // ==========================================
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      showToast(t("adminLogin.toastEnterCredentials"), "error");
      return;
    }

    try {
      setLoading(true);

      const data = await login(email, password);

      if (data.user.role !== "ADMIN") {
        showToast(t("adminLogin.toastAccessDenied"), "error");
        return;
      }

      loginAdmin(data.token, data.user);

      showToast(t("adminLogin.toastSuccess"));

      navigate("/admin", { replace: true });
    } catch (error: any) {
      console.error("Admin login error:", error);
      showToast(
        error?.response?.data?.message || t("adminLogin.toastFailed"),
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-black">
      {/* ==========================================
          TOP NAVIGATION
      ========================================== */}
      <header className="border-b border-black/10 bg-cream backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          {/* Back to Shop */}
          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-espresso transition hover:text-black/50"
          >
            <ArrowLeft size={16} strokeWidth={1.5} />
            {t("auth.login.backToShop")}
          </Link>

          {/* Logo */}
          <Link to="/" className="font-serif text-2xl text-espresso transition hover:text-black/50">
            chiro
          </Link>

          {/* Spacer */}
          <div className="w-24" />
        </div>
      </header>

      {/* ==========================================
          MAIN LOGIN SECTION
      ========================================== */}
      <main className="flex min-h-[calc(100vh-81px)] items-center justify-center px-6 py-12">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-black/10 bg-cream shadow-[0_20px_60px_rgba(0,0,0,0.06)] lg:grid-cols-2">
          {/* ==========================================
              LEFT SIDE
          ========================================== */}
          <div className="relative hidden overflow-hidden bg-espresso p-10 text-white lg:flex lg:min-h-162.5 lg:flex-col lg:justify-between">
            {/* Decorative Circle - Top Right */}
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />

            {/* Decorative Circle - Bottom Left */}
            <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border border-white/10" />

            {/* Content */}
            <div className="relative">
              {/* Icon */}
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20">
                <ShieldCheck size={20} strokeWidth={1.2} />
              </div>

              {/* Small Label */}
              <p className="mt-8 text-[10px] uppercase tracking-[0.3em] text-white/40">
                {t("adminLogin.administration")}
              </p>

              {/* Heading */}
              <h1 className="mt-4 max-w-md font-serif text-5xl leading-tight">
                {t("adminLogin.headingLine1")}
                <br />
                {t("adminLogin.headingLine2")}
              </h1>

              {/* Description */}
              <p className="mt-6 max-w-sm text-sm leading-7 text-white/50">
                {t("adminLogin.description")}
              </p>
            </div>

            {/* Bottom Text */}
            <div className="relative">
              <div className="h-px w-full bg-white/10" />

              <p className="mt-5 text-xs text-white/35">
                {t("adminLogin.authorizedOnly")}
              </p>
            </div>
          </div>

          {/* ==========================================
              RIGHT SIDE - LOGIN FORM
          ========================================== */}
          <div className="flex items-center p-6 sm:p-10 lg:p-14">
            <div className="w-full">
              {/* HEADER */}
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-black/40">
                  {t("adminLogin.portal")}
                </p>

                <h2 className="mt-3 font-serif text-4xl sm:text-5xl">
                  {t("adminLogin.welcomeBack")}
                </h2>

                <p className="mt-4 text-sm leading-6 text-black/50">
                  {t("adminLogin.signInText")}
                </p>
              </div>

              {/* LOGIN FORM */}
              <form onSubmit={handleLogin} className="mt-8 space-y-5">
                {/* EMAIL */}
                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-black/60"
                  >
                    {t("adminLogin.emailLabel")}
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      strokeWidth={1.5}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/35"
                    />

                    <input
                      id="admin-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t("adminLogin.emailPlaceholder")}
                      autoComplete="email"
                      disabled={loading}
                      className="w-full rounded-2xl border border-black/10 bg-[#faf9f7] py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-black/30 focus:border-black/40 focus:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* PASSWORD */}
                <div>
                  <label
                    htmlFor="admin-password"
                    className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-black/60"
                  >
                    {t("auth.login.password")}
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      strokeWidth={1.5}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/35"
                    />

                    <input
                      id="admin-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t("adminLogin.passwordPlaceholder")}
                      autoComplete="current-password"
                      disabled={loading}
                      className="w-full rounded-2xl border border-black/10 bg-[#faf9f7] py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-black/30 focus:border-black/40 focus:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* LOGIN BUTTON */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-between rounded-full bg-espresso px-5 py-4 text-sm font-medium text-white transition hover:bg-winter/80 hover:text-espresso disabled:cursor-not-allowed disabled:bg-black/30"
                >
                  <span>
                    {loading
                      ? t("auth.login.signingIn")
                      : t("adminLogin.signIn")}
                  </span>

                  <ArrowRight
                    size={18}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </button>
              </form>

              {/* CUSTOMER LOGIN */}
              <div className="mt-8 border-t border-black/10 pt-6 text-center">
                <p className="text-sm text-black/45">
                  {t("adminLogin.areYouCustomer")}
                </p>

                <Link
                  to="/login"
                  className="mt-2 inline-block text-sm font-medium text-black underline decoration-black/20 underline-offset-4 transition hover:decoration-black"
                >
                  {t("adminLogin.customerLogin")}
                </Link>
              </div>

              {/* SECURITY NOTE */}
              <div className="mt-8 rounded-2xl bg-[#f3f1ee] px-5 py-4">
                <p className="text-center text-xs leading-5 text-black/45">
                  {t("adminLogin.restrictedNote")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-black/10 bg-espresso px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center text-cream sm:flex-row">
          <p className="font-serif text-lg">chiro</p>

          <p className="text-xs text-cream">
            © {new Date().getFullYear()} Chiro. {t("footer.rights")}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default AdminLogin;