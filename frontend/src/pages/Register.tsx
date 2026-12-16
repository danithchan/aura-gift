import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
  User,
} from "lucide-react";


import { useAuth } from "../context/AuthContext";
import { login, register } from "../api/auth.api";
import { useToast } from "../context/ToastContext";
function Register() {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
const { showToast } = useToast();
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!name || !email || !password) {
    showToast(t("auth.register.toastFillFields"), "error");
    return;
  }

  if (password.length < 6) {
    showToast(t("auth.register.toastPasswordLength"), "error");
    return;
  }

  try {
    setLoading(true);

    await register(name, email, password);

    // Register does not return a token, so log in to get one
    const data = await login(email, password);

    loginUser(data.token, data.user);

    showToast(t("auth.register.toastSuccess"));
    navigate("/", { replace: true });
  } catch (error: any) {
    console.error("Register error:", error);
    showToast(
      error?.response?.data?.message ||
        t("auth.register.toastFailed"),
      "error"
    );
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="min-h-screen bg-cream text-espresso">
      {/* Header */}
      <header className="border-b border-line bg-cream/90 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-muted transition hover:text-espresso"
          >
            <ArrowLeft size={16} strokeWidth={1.5} />
            {t("auth.register.backToShop")}
          </Link>

          <Link to="/" className="font-serif text-2xl">
            chiro
          </Link>

          <div className="w-24" />
        </div>
      </header>

      {/* Main */}
      <main className="flex min-h-[calc(100vh-81px)] items-center justify-center px-6 py-12">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-line bg-white shadow-[0_20px_60px_rgba(52,31,26,0.08)] lg:grid-cols-2">
          {/* Left Side */}
          <div className="relative hidden overflow-hidden bg-espresso p-10 text-cream lg:flex lg:min-h-162.5 lg:flex-col lg:justify-between">
            {/* Decorative circles */}
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-cream/10" />

            <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border border-cream/10" />

            <div className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-cream/20">
                <Sparkles size={20} strokeWidth={1.2} />
              </div>

              <p className="mt-8 text-[10px] uppercase tracking-[0.3em] text-cream/60">
                {t("auth.register.welcomeBadge")}
              </p>

              <h1 className="mt-4 max-w-md font-serif text-5xl leading-tight">
                {t("auth.register.title")}
                <br />
                {t("auth.register.title2")}
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-7 text-cream/70">
                {t("auth.register.subtitle")}
              </p>
            </div>

            <div className="relative">
              <div className="h-px w-full bg-cream/20" />

              <p className="mt-5 text-xs text-cream/60">
                {t("auth.register.footerNote")}
              </p>
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center p-6 sm:p-10 lg:p-14">
            <div className="w-full">
              {/* Title */}
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-muted">
                  {t("auth.register.yourAccount")}
                </p>

                <h2 className="mt-3 font-serif text-4xl sm:text-5xl">
                  {t("auth.register.heading")}
                </h2>

                <p className="mt-4 text-sm leading-6 text-muted">
                  {t("auth.register.description")}
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleRegister} className="mt-8 space-y-5">
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-espresso/70"
                  >
                    {t("auth.register.name")}
                  </label>

                  <div className="relative">
                    <User
                      size={17}
                      strokeWidth={1.5}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted/70"
                    />

                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t("auth.register.namePlaceholder")}
                      className="w-full rounded-2xl border border-line bg-cream py-3.5 pl-11 pr-4 text-sm text-espresso outline-none transition placeholder:text-muted/60 focus:border-espresso focus:bg-white"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-espresso/70"
                  >
                    {t("auth.register.email")}
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      strokeWidth={1.5}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted/70"
                    />

                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t("auth.register.emailPlaceholder")}
                      className="w-full rounded-2xl border border-line bg-cream py-3.5 pl-11 pr-4 text-sm text-espresso outline-none transition placeholder:text-muted/60 focus:border-espresso focus:bg-white"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-espresso/70"
                  >
                    {t("auth.register.password")}
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      strokeWidth={1.5}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted/70"
                    />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t("auth.register.passwordPlaceholder")}
                      className="w-full rounded-2xl border border-line bg-cream py-3.5 pl-11 pr-12 text-sm text-espresso outline-none transition placeholder:text-muted/60 focus:border-espresso focus:bg-white"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? t("auth.register.hidePassword") : t("auth.register.showPassword")}
                      aria-pressed={showPassword}
                      disabled={loading}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition hover:bg-winter hover:text-espresso disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-muted">
                    {t("auth.register.passwordHint")}
                  </p>
                </div>

                {/* Register Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-between rounded-full bg-espresso px-5 py-4 text-sm font-medium text-cream transition hover:bg-winter hover:text-espresso disabled:cursor-not-allowed disabled:bg-espresso/30 disabled:hover:text-cream"
                >
                  <span>
                    {loading ? t("auth.register.creatingAccount") : t("auth.register.createAccountBtn")}
                  </span>

                  <ArrowRight
                    size={18}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </button>
              </form>

              {/* Login Link */}
              <div className="mt-8 border-t border-line pt-6 text-center">
                <p className="text-sm text-muted">
                  {t("auth.register.hasAccount")}
                </p>

                <Link
                  to="/login"
                  className="mt-2 inline-block text-sm font-medium text-espresso underline decoration-espresso/30 underline-offset-4 transition hover:decoration-espresso"
                >
                  {t("auth.register.signIn")}
                </Link>
              </div>

              {/* Bottom Message */}
              <div className="mt-8 rounded-2xl bg-winter/40 px-5 py-4">
                <p className="text-center text-xs leading-5 text-muted">
                  {t("auth.register.helpNote")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-cream/15 bg-espresso px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="font-serif text-lg text-cream">chiro</p>

          <p className="text-xs text-cream/70">
           © {new Date().getFullYear()} Chiro. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Register;
