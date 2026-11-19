import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  MapPin,
  Phone,
  Save,
  Sparkles,
  User,
} from "lucide-react";

import Navbar from "../components/Navbar";

import {
  getProfile,
  updateProfile,
} from "../api/user.api";

function Profile() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getProfile();

        setName(data.name || "");
        setEmail(data.email || "");
        setPhone(data.phone || "");
        setAddress(data.address || "");
      } catch (error) {
        console.error("Failed to load profile:", error);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);

      const data = await updateProfile(
        name,
        phone,
        address
      );

      setName(data.name || "");
      setEmail(data.email || "");
      setPhone(data.phone || "");
      setAddress(data.address || "");

      alert("Profile updated successfully! ✅");
    } catch (error: any) {
      console.error("Failed to update profile:", error);

      alert(
        error?.response?.data?.message ||
          "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f7] text-black">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
        {/* Back */}
        <Link
          to="/"
          className="group inline-flex items-center gap-2 text-sm text-black/50 transition hover:text-black"
        >
          <ArrowLeft
            size={16}
            strokeWidth={1.5}
            className="transition-transform duration-300 group-hover:-translate-x-1"
          />

          Back to Home
        </Link>

        {/* Profile Card */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-black/10 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.05)]">
          {/* =========================
              Header
          ========================= */}
          <div className="relative overflow-hidden bg-black px-6 py-10 text-center text-white sm:px-10">
            {/* Decorative circles */}
            <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border border-white/10" />

            <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full border border-white/10" />

            <div className="relative">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/10">
                <User
                  size={34}
                  strokeWidth={1.2}
                />
              </div>

              <div className="mt-6 flex items-center justify-center gap-2">
                <Sparkles
                  size={13}
                  strokeWidth={1.3}
                  className="text-white/40"
                />

                <p className="text-[10px] uppercase tracking-[0.3em] text-white/45">
                  Your Account
                </p>

                <Sparkles
                  size={13}
                  strokeWidth={1.3}
                  className="text-white/40"
                />
              </div>

              <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
                My Profile
              </h1>

              <p className="mt-3 text-sm text-white/45">
                Manage your personal information
              </p>
            </div>
          </div>

          {/* =========================
              Form
          ========================= */}
          <div className="p-6 sm:p-8 lg:p-10">
            {loading ? (
              <div className="flex min-h-80 flex-col items-center justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-black/10 bg-[#faf9f7]">
                  <User
                    size={21}
                    strokeWidth={1.4}
                    className="animate-pulse"
                  />
                </div>

                <p className="mt-4 text-sm text-black/40">
                  Loading your profile...
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-black/50"
                  >
                    <User
                      size={14}
                      strokeWidth={1.4}
                    />

                    Full Name
                  </label>

                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                    placeholder="Enter your name"
                    className="w-full rounded-2xl border border-black/10 bg-[#faf9f7] px-4 py-3.5 text-sm outline-none transition placeholder:text-black/30 focus:border-black/40 focus:bg-white"
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-black/50"
                  >
                    <Mail
                      size={14}
                      strokeWidth={1.4}
                    />

                    Email
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    disabled
                    className="w-full cursor-not-allowed rounded-2xl border border-black/10 bg-[#f3f1ee] px-4 py-3.5 text-sm text-black/40 outline-none"
                  />

                  <p className="mt-2 text-xs text-black/35">
                    Email cannot be changed.
                  </p>
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-black/50"
                  >
                    <Phone
                      size={14}
                      strokeWidth={1.4}
                    />

                    Phone
                  </label>

                  <input
                    id="phone"
                    type="text"
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value)
                    }
                    placeholder="Enter your phone number"
                    className="w-full rounded-2xl border border-black/10 bg-[#faf9f7] px-4 py-3.5 text-sm outline-none transition placeholder:text-black/30 focus:border-black/40 focus:bg-white"
                  />
                </div>

                {/* Address */}
                <div>
                  <label
                    htmlFor="address"
                    className="mb-2 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-black/50"
                  >
                    <MapPin
                      size={14}
                      strokeWidth={1.4}
                    />

                    Address
                  </label>

                  <textarea
                    id="address"
                    value={address}
                    onChange={(e) =>
                      setAddress(e.target.value)
                    }
                    rows={4}
                    placeholder="Enter your address"
                    className="w-full resize-none rounded-2xl border border-black/10 bg-[#faf9f7] px-4 py-3.5 text-sm leading-6 outline-none transition placeholder:text-black/30 focus:border-black/40 focus:bg-white"
                  />
                </div>

                {/* Save */}
                <div className="border-t border-black/10 pt-6">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={loading || saving}
                    className="group flex w-full items-center justify-between rounded-full bg-black px-5 py-4 text-sm font-medium text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:bg-black/30"
                  >
                    <span>
                      {saving
                        ? "Saving..."
                        : "Save Changes"}
                    </span>

                    <Save
                      size={18}
                      strokeWidth={1.5}
                      className="transition-transform duration-300 group-hover:scale-110"
                    />
                  </button>
                </div>

                {/* Information */}
                <div className="rounded-2xl bg-[#f3f1ee] px-5 py-4">
                  <p className="text-center text-xs leading-5 text-black/45">
                    Keep your contact information up to
                    date so we can make your shopping and
                    delivery experience easier.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/10 bg-white px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="font-serif text-lg">
            chiro
          </p>

          <p className="text-xs text-black/40">
            © {new Date().getFullYear()} Aura Gift. All
            rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Profile;
