import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  Sparkles,
  User,
} from "lucide-react";

import Navbar from "../components/Navbar";
import { useToast } from "../context/ToastContext";
import {
  getProfile,
  updateProfile,
} from "../api/user.api";

function Profile() {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const profileLoadController = useRef<AbortController | null>(null);

  const loadProfile = useCallback(async (signal: AbortSignal) => {
    try {
      setLoading(true);
      setLoadError(null);

      const data = await getProfile(signal);

      if (signal.aborted) return;
      setName(data.name || "");
      setEmail(data.email || "");
      setPhone(data.phone || "");
      setAddress(data.address || "");
    } catch (error) {
      if (signal.aborted) return;
      console.error("Failed to load profile:", error);
      setLoadError(t("profile.failedLoad"));
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, [t]);

  const startProfileLoad = useCallback(() => {
    profileLoadController.current?.abort();

    const controller = new AbortController();
    profileLoadController.current = controller;
    void loadProfile(controller.signal);
  }, [loadProfile]);

  useEffect(() => {
    startProfileLoad();

    return () => {
      profileLoadController.current?.abort();
      profileLoadController.current = null;
    };
  }, [startProfileLoad]);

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

     showToast(t("profile.successToast"));
    } catch (error: any) {
  console.error("Failed to update profile:", error);
  showToast(
    error?.response?.data?.message || t("profile.errorToast"),
    "error"
  );
}
  };

  return (
    <div className="min-h-screen bg-cream text-espresso">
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

          {t("profile.backHome")}
        </Link>

        {/* Profile Card */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-black/10 bg-white/80 shadow-[0_20px_60px_rgba(0,0,0,0.05)]">
          {/* =========================
              Header
          ========================= */}
          <div className="relative overflow-hidden px-6 py-10 text-center text-black sm:px-10">
            {/* Decorative circles */}
            <div className="relative">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-black/20 bg-black/10">
                <User
                  size={34}
                  strokeWidth={1.2}
                />
              </div>

              <div className="mt-6 flex items-center justify-center gap-2">
                <Sparkles
                  size={13}
                  strokeWidth={1.3}
                  className="text-black/40"
                />

                <p className="text-[10px] uppercase tracking-[0.3em] text-black/45">
                  {t("profile.accountBadge")}
                </p>

                <Sparkles
                  size={13}
                  strokeWidth={1.3}
                  className="text-black/40"
                />
              </div>

              <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
                {t("profile.title")}
              </h1>

              <p className="mt-3 text-sm text-black/45">
                {t("profile.subtitle")}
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
                  {t("profile.loading")}
                </p>
              </div>
            ) : loadError ? (
              <div
                role="alert"
                className="flex min-h-80 flex-col items-center justify-center text-center"
              >
                <p className="text-sm text-muted">{loadError}</p>
                <button
                  type="button"
                  onClick={startProfileLoad}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-cream transition hover:bg-winter hover:text-espresso"
                >
                  <RefreshCw size={16} />
                  {t("profile.tryAgain")}
                </button>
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

                    {t("profile.fullName")}
                  </label>

                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                    placeholder={t("profile.namePlaceholder")}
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

                    {t("profile.email")}
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    disabled
                    className="w-full cursor-not-allowed rounded-2xl border border-black/10 bg-[#f3f1ee] px-4 py-3.5 text-sm text-black/40 outline-none"
                  />

                  <p className="mt-2 text-xs text-black/35">
                    {t("profile.emailChangeNote")}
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

                    {t("profile.phone")}
                  </label>

                  <input
                    id="phone"
                    type="text"
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value)
                    }
                    placeholder={t("profile.phonePlaceholder")}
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

                    {t("profile.address")}
                  </label>

                  <textarea
                    id="address"
                    value={address}
                    onChange={(e) =>
                      setAddress(e.target.value)
                    }
                    rows={4}
                    placeholder={t("profile.addressPlaceholder")}
                    className="w-full resize-none rounded-2xl border border-black/10 bg-[#faf9f7] px-4 py-3.5 text-sm leading-6 outline-none transition placeholder:text-black/30 focus:border-black/40 focus:bg-white"
                  />
                </div>

                {/* Save */}
                <div className="border-t border-black/10 pt-6">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={loading || saving}
                    className="group flex w-full items-center justify-between rounded-full bg-espresso px-5 py-4 text-sm font-medium text-white transition hover:bg-winter hover:text-espresso disabled:cursor-not-allowed disabled:bg-black/10 disabled:text-black/40"
                  >
                    <span>
                      {saving
                        ? t("profile.saving")
                        : t("profile.saveChanges")}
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
                    {t("profile.infoNote")}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/10 bg-espresso px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="font-serif text-lg text-cream/70">
            chiro
          </p>

          <p className="text-xs text-cream/70">
            © {new Date().getFullYear()} Chiro. All
            rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Profile;
