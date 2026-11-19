import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  LockKeyhole,
  Mail,
  Sparkles,
} from "lucide-react";

import { login } from "../api/auth.api";

import { useAuth } from "../context/AuthContext";

function Login() {
  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const navigate = useNavigate();

  const { loginUser, loginAdmin } = useAuth();

  // ==========================================
  // LOGIN
  // ==========================================

  const handleLogin = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!email || !password) {
      alert(
        "Please enter your email and password."
      );

      return;
    }

    try {
      setLoading(true);

      const data = await login(
        email,
        password
      );

      console.log(
        "Login success:",
        data
      );

      // ==========================================
      // VALIDATE RESPONSE
      // ==========================================

      if (!data?.token || !data?.user) {
        alert("Login response is invalid.");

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

        alert("Login successful!");

        navigate("/admin", {
          replace: true,
        });
      } else {
        loginUser(
          data.token,
          data.user
        );

        alert("Login successful!");

        navigate("/", {
          replace: true,
        });
      }
    } catch (error: any) {
      console.error(
        "Login error:",
        error
      );

      alert(
        error?.response?.data?.message ||
          "Login failed. Please check your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f7] text-black">

      {/* ==============================
          TOP NAV
      ============================== */}

      <header className="border-b border-black/10 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">

          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-black/60 transition hover:text-black"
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

        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-black/10 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.06)] lg:grid-cols-2">

          {/* ==============================
              LEFT SIDE
          ============================== */}

          <div className="relative hidden overflow-hidden bg-black p-10 text-white lg:flex lg:min-h-162.5 lg:flex-col lg:justify-between">

            {/* Decorative circles */}

            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />

            <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border border-white/10" />

            <div className="relative">

              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20">

                <Sparkles
                  size={20}
                  strokeWidth={1.2}
                />

              </div>

              <p className="mt-8 text-[10px] uppercase tracking-[0.3em] text-white/40">
                Welcome to chiro shop
              </p>

              <h1 className="mt-4 max-w-md font-serif text-5xl leading-tight">
                Thoughtful gifts,
                <br />
                beautiful moments.
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-7 text-white/50">
                Discover meaningful gifts carefully
                chosen for birthdays, anniversaries,
                and every special moment.
              </p>

            </div>

            <div className="relative">

              <div className="h-px w-full bg-white/10" />

              <p className="mt-5 text-xs text-white/35">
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

                <p className="text-[10px] uppercase tracking-[0.3em] text-black/40">
                  Your account
                </p>

                <h2 className="mt-3 font-serif text-4xl sm:text-5xl">
                  Welcome back
                </h2>

                <p className="mt-4 text-sm leading-6 text-black/50">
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
                    className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-black/60"
                  >
                    Email
                  </label>

                  <div className="relative">

                    <Mail
                      size={17}
                      strokeWidth={1.5}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/35"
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
                      className="w-full rounded-2xl border border-black/10 bg-[#faf9f7] py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-black/30 focus:border-black/40 focus:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                    />

                  </div>

                </div>

                {/* Password */}

                <div>

                  <label
                    htmlFor="password"
                    className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-black/60"
                  >
                    Password
                  </label>

                  <div className="relative">

                    <LockKeyhole
                      size={17}
                      strokeWidth={1.5}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/35"
                    />

                    <input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) =>
                        setPassword(
                          e.target.value
                        )
                      }
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      disabled={loading}
                      className="w-full rounded-2xl border border-black/10 bg-[#faf9f7] py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-black/30 focus:border-black/40 focus:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                    />

                  </div>

                </div>

                {/* Login Button */}

                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-between rounded-full bg-black px-5 py-4 text-sm font-medium text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:bg-black/30"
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

              <div className="mt-8 border-t border-black/10 pt-6 text-center">

                <p className="text-sm text-black/45">
                  Don't have an account?
                </p>

                <Link
                  to="/register"
                  className="mt-2 inline-block text-sm font-medium text-black underline decoration-black/20 underline-offset-4 transition hover:decoration-black"
                >
                  Create an account
                </Link>

              </div>

              {/* Small Note */}

              <div className="mt-8 rounded-2xl bg-[#f3f1ee] px-5 py-4">

                <p className="text-center text-xs leading-5 text-black/45">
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

      <footer className="border-t border-black/10 bg-white px-6 py-7">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">

          <p className="font-serif text-lg">
            chiro
          </p>

          <p className="text-xs text-black/40">
            © {new Date().getFullYear()} Chiro.
            All rights reserved.
          </p>

        </div>

      </footer>

    </div>
  );
}

export default Login;