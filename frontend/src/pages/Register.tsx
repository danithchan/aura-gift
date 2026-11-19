import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  LockKeyhole,
  Mail,
  Sparkles,
  User,
} from "lucide-react";

import { register } from "../api/auth.api";
import { useAuth } from "../context/AuthContext";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !email || !password) {
      alert("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const data = await register(name, email, password);

      console.log("Register success:", data);

      loginUser(data.token, data.user);

      alert("Account created successfully!");

      navigate("/");
    } catch (error: any) {
      console.error("Register error:", error);

      alert(
        error?.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f7] text-black">
      {/* Header */}
      <header className="border-b border-black/10 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-black/60 transition hover:text-black"
          >
            <ArrowLeft size={16} strokeWidth={1.5} />
            Back to shop
          </Link>

          <Link to="/" className="font-serif text-2xl">
            chiro
          </Link>

          <div className="w-24" />
        </div>
      </header>

      {/* Main */}
      <main className="flex min-h-[calc(100vh-81px)] items-center justify-center px-6 py-12">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-black/10 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.06)] lg:grid-cols-2">
          {/* Left Side */}
          <div className="relative hidden overflow-hidden bg-black p-10 text-white lg:flex lg:min-h-162.5 lg:flex-col lg:justify-between">
            {/* Decorative circles */}
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />

            <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border border-white/10" />

            <div className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20">
                <Sparkles size={20} strokeWidth={1.2} />
              </div>

              <p className="mt-8 text-[10px] uppercase tracking-[0.3em] text-white/40">
                Welcome to chiro shop
              </p>

              <h1 className="mt-4 max-w-md font-serif text-5xl leading-tight">
                Create your account,
                <br />
                start gifting.
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-7 text-white/50">
                Join chiro shop and discover beautiful gifts carefully chosen
                for birthdays, anniversaries, and every special moment.
              </p>
            </div>

            <div className="relative">
              <div className="h-px w-full bg-white/10" />

              <p className="mt-5 text-xs text-white/35">
                Make every moment a little more special.
              </p>
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center p-6 sm:p-10 lg:p-14">
            <div className="w-full">
              {/* Title */}
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-black/40">
                  Your account
                </p>

                <h2 className="mt-3 font-serif text-4xl sm:text-5xl">
                  Create account
                </h2>

                <p className="mt-4 text-sm leading-6 text-black/50">
                  Create your chiro account and start discovering something
                  special.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleRegister} className="mt-8 space-y-5">
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-black/60"
                  >
                    Name
                  </label>

                  <div className="relative">
                    <User
                      size={17}
                      strokeWidth={1.5}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/35"
                    />

                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full rounded-2xl border border-black/10 bg-[#faf9f7] py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-black/30 focus:border-black/40 focus:bg-white"
                    />
                  </div>
                </div>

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
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full rounded-2xl border border-black/10 bg-[#faf9f7] py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-black/30 focus:border-black/40 focus:bg-white"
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
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-2xl border border-black/10 bg-[#faf9f7] py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-black/30 focus:border-black/40 focus:bg-white"
                    />
                  </div>

                  <p className="mt-2 text-xs text-black/35">
                    Use at least 6 characters.
                  </p>
                </div>

                {/* Register Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-between rounded-full bg-black px-5 py-4 text-sm font-medium text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:bg-black/30"
                >
                  <span>
                    {loading ? "Creating account..." : "Create Account"}
                  </span>

                  <ArrowRight
                    size={18}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </button>
              </form>

              {/* Login Link */}
              <div className="mt-8 border-t border-black/10 pt-6 text-center">
                <p className="text-sm text-black/45">
                  Already have an account?
                </p>

                <Link
                  to="/login"
                  className="mt-2 inline-block text-sm font-medium text-black underline decoration-black/20 underline-offset-4 transition hover:decoration-black"
                >
                  Sign in
                </Link>
              </div>

              {/* Bottom Message */}
              <div className="mt-8 rounded-2xl bg-[#f3f1ee] px-5 py-4">
                <p className="text-center text-xs leading-5 text-black/45">
                  Create your account to keep your orders and shopping
                  experience organized.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/10 bg-white px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="font-serif text-lg">chiro</p>

          <p className="text-xs text-black/40">
            © {new Date().getFullYear()} Aura Gift. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Register;
