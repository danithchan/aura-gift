import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
} from "lucide-react";

import { login } from "../api/auth.api";

import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
function Login() {
  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const navigate = useNavigate();

  const { loginUser, loginAdmin } = useAuth();
const { showToast } = useToast();
  // ==========================================
  // LOGIN
  // ==========================================

  const handleLogin = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

  if (!email || !password) {
  showToast("Please enter your email and password.", "error");
  return;
}

    try {
      setLoading(true);

      const data = await login(
        email,
        password
      );

 

      // ==========================================
      // VALIDATE RESPONSE
      // ==========================================

    if (!data?.token || !data?.user) {
  showToast("Login response is invalid.", "error");
  return;
}

      // ==========================================
      // SAVE LOGIN SESSION BY ROLE
      // ==========================================

      if (data.user.role === "ADMIN") {
        loginAdmin(
          data.token,
          data.user
        );

       // ក្នុង ADMIN និង USER ទាំងពីរ
showToast("Login successful.");

        navigate("/admin", {
          replace: true,
        });
      } else {
        loginUser(
          data.token,
          data.user
        );

    // ក្នុង ADMIN និង USER ទាំងពីរ
showToast("Login successful.");

        navigate("/", {
          replace: true,
        });
      }
    } catch (error: any) {
  console.error("Login error:", error);
  showToast(
    error?.response?.data?.message ||
      "Login failed. Please check your email and password.",
    "error"
  );
}
     finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-espresso">

      {/* ==============================
          TOP NAV
      ============================== */}

      <header className="border-b border-line bg-cream/90 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">

          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-muted transition hover:text-espresso"
          >
            <ArrowLeft
              size={16}
              strokeWidth={1.5}
            />

            Back to shop
          </Link>

          <Link
            to="/"
            className="font-serif text-2xl"
          >
            chiro
          </Link>

          <div className="w-24" />
        </div>
      </header>

      {/* ==============================
          LOGIN SECTION
      ============================== */}

      <main className="flex min-h-[calc(100vh-81px)] items-center justify-center px-6 py-12">

        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-line bg-white shadow-[0_20px_60px_rgba(52,31,26,0.08)] lg:grid-cols-2">

          {/* ==============================
              LEFT SIDE
          ============================== */}

          <div className="relative hidden overflow-hidden bg-espresso p-10 text-cream lg:flex lg:min-h-162.5 lg:flex-col lg:justify-between">

            {/* Decorative circles */}

            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-cream/10" />

            <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border border-cream/10" />

            <div className="relative">

              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-cream/20">

                <Sparkles
                  size={20}
                  strokeWidth={1.2}
                />

              </div>

              <p className="mt-8 text-[10px] uppercase tracking-[0.3em] text-cream/60">
                Welcome to chiro shop
              </p>

              <h1 className="mt-4 max-w-md font-serif text-5xl leading-tight">
                Thoughtful gifts,
                <br />
                beautiful moments.
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-7 text-cream/70">
                Discover meaningful gifts carefully
                chosen for birthdays, anniversaries,
                and every special moment.
              </p>

            </div>

            <div className="relative">

              <div className="h-px w-full bg-cream/20" />

              <p className="mt-5 text-xs text-cream/60">
                Find something special for someone
                special.
              </p>

            </div>

          </div>

          {/* ==============================
              RIGHT SIDE - FORM
          ============================== */}

          <div className="flex items-center p-6 sm:p-10 lg:p-14">

            <div className="w-full">

              {/* Header */}

              <div>

                <p className="text-[10px] uppercase tracking-[0.3em] text-muted">
                  Your account
                </p>

                <h2 className="mt-3 font-serif text-4xl sm:text-5xl">
                  Welcome back
                </h2>

                <p className="mt-4 text-sm leading-6 text-muted">
                  Sign in to continue shopping and
                  manage your chiro orders.
                </p>

              </div>

              {/* ==============================
                  FORM
              ============================== */}

              <form
                onSubmit={handleLogin}
                className="mt-8 space-y-5"
              >

                {/* Email */}

                <div>

                  <label
                    htmlFor="email"
                    className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-espresso/70"
                  >
                    Email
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
                      onChange={(e) =>
                        setEmail(
                          e.target.value
                        )
                      }
                      placeholder="Enter your email"
                      autoComplete="email"
                      disabled={loading}
                      className="w-full rounded-2xl border border-line bg-cream py-3.5 pl-11 pr-4 text-sm text-espresso outline-none transition placeholder:text-muted/60 focus:border-espresso focus:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                    />

                  </div>

                </div>

                {/* Password */}

                <div>

                  <label
                    htmlFor="password"
                    className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-espresso/70"
                  >
                    Password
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
                      onChange={(e) =>
                        setPassword(
                          e.target.value
                        )
                      }
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      disabled={loading}
                      className="w-full rounded-2xl border border-line bg-cream py-3.5 pl-11 pr-12 text-sm text-espresso outline-none transition placeholder:text-muted/60 focus:border-espresso focus:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      disabled={loading}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition hover:bg-winter hover:text-espresso disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>

                  </div>

                </div>

                {/* Login Button */}

                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-between rounded-full bg-espresso px-5 py-4 text-sm font-medium text-cream transition hover:bg-winter hover:text-espresso disabled:cursor-not-allowed disabled:bg-espresso/30 disabled:hover:text-cream"
                >

                  <span>
                    {loading
                      ? "Signing in..."
                      : "Sign In"}
                  </span>

                  <ArrowRight
                    size={18}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />

                </button>

              </form>

              {/* Register */}

              <div className="mt-8 border-t border-line pt-6 text-center">

                <p className="text-sm text-muted">
                  Don't have an account?
                </p>

                <Link
                  to="/register"
                  className="mt-2 inline-block text-sm font-medium text-espresso underline decoration-espresso/30 underline-offset-4 transition hover:decoration-espresso"
                >
                  Create an account
                </Link>

              </div>

              {/* Small Note */}

              <div className="mt-8 rounded-2xl bg-winter/40 px-5 py-4">

                <p className="text-center text-xs leading-5 text-muted">
                  Your account helps us keep your
                  orders and shopping experience
                  organized.
                </p>

              </div>

            </div>

          </div>

        </div>

      </main>

      {/* ==============================
          FOOTER
      ============================== */}

      <footer className="border-t border-cream/15 bg-espresso px-6 py-7">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">

          <p className="font-serif text-lg text-cream">
            chiro
          </p>

          <p className="text-xs text-cream/70">
            © {new Date().getFullYear()} Chiro.
            All rights reserved.
          </p>

        </div>

      </footer>

    </div>
  );
}

export default Login;