import { useEffect, useState } from "react";

import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Save,
} from "lucide-react";

import {
  getSettings,
  updateSettings,
} from "../../api/settings.api";

import { changeAdminPassword } from "../../api/password.api";

// ==========================================
// SETTINGS PAGE
// ==========================================

const Settings = () => {
  // ==========================================
  // STORE SETTINGS FORM
  // ==========================================

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const [storeName, setStoreName] = useState("");

  const [storeEmail, setStoreEmail] = useState("");

  const [storePhone, setStorePhone] = useState("");

  const [storeAddress, setStoreAddress] =
    useState("");

  const [orderNotifications, setOrderNotifications] =
    useState(true);

  const [
    promotionNotifications,
    setPromotionNotifications,
  ] = useState(true);

  // ==========================================
  // PASSWORD FORM
  // ==========================================

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  // ==========================================
  // PASSWORD VISIBILITY
  // ==========================================

  const [
    showCurrentPassword,
    setShowCurrentPassword,
  ] = useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [
    changingPassword,
    setChangingPassword,
  ] = useState(false);

  const [
    passwordMessage,
    setPasswordMessage,
  ] = useState("");

  const [passwordError, setPasswordError] =
    useState("");

  // ==========================================
  // LOAD SETTINGS
  // ==========================================

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getSettings();

        setStoreName(data.storeName);

        setStoreEmail(data.storeEmail);

        setStorePhone(
          data.storePhone || ""
        );

        setStoreAddress(
          data.storeAddress || ""
        );

        setOrderNotifications(
          data.orderNotifications
        );

        setPromotionNotifications(
          data.promotionNotifications
        );
      } catch (error: any) {
        console.error(
          "Failed to load settings:",
          error
        );

        setError(
          error?.response?.data?.message ||
            "Failed to load settings."
        );
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  // ==========================================
  // SAVE STORE SETTINGS
  // ==========================================

  const handleSaveSettings = async () => {
    try {
      setSaving(true);

      setMessage("");
      setError("");

      await updateSettings({
        storeName,
        storeEmail,
        storePhone,
        storeAddress,
        orderNotifications,
        promotionNotifications,
      });

      setMessage(
        "Settings saved successfully."
      );

      window.setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error: any) {
      console.error(
        "Failed to save settings:",
        error
      );

      setError(
        error?.response?.data?.message ||
          "Failed to save settings."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // CHANGE PASSWORD
  // ==========================================

  const handleChangePassword = async () => {
    setPasswordMessage("");
    setPasswordError("");

    // ==========================================
    // REQUIRED FIELDS
    // ==========================================

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      setPasswordError(
        "Please fill in all password fields."
      );

      return;
    }

    // ==========================================
    // PASSWORD LENGTH
    // ==========================================

    if (newPassword.length < 6) {
      setPasswordError(
        "New password must be at least 6 characters."
      );

      return;
    }

    // ==========================================
    // PASSWORD MATCH
    // ==========================================

    if (newPassword !== confirmPassword) {
      setPasswordError(
        "New password and confirmation password do not match."
      );

      return;
    }

    // ==========================================
    // SAME PASSWORD
    // ==========================================

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from current password."
      );

      return;
    }

    try {
      setChangingPassword(true);

      await changeAdminPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      // ==========================================
      // CLEAR PASSWORD FORM
      // ==========================================

      setCurrentPassword("");

      setNewPassword("");

      setConfirmPassword("");

      // ==========================================
      // RESET VISIBILITY
      // ==========================================

      setShowCurrentPassword(false);

      setShowNewPassword(false);

      setShowConfirmPassword(false);

      // ==========================================
      // SUCCESS MESSAGE
      // ==========================================

      setPasswordMessage(
        "Password changed successfully."
      );

      window.setTimeout(() => {
        setPasswordMessage("");
      }, 3000);
    } catch (error: any) {
      console.error(
        "Failed to change password:",
        error
      );

      setPasswordError(
        error?.response?.data?.message ||
          "Failed to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="space-y-8">
        {/* Header Skeleton */}

        <div className="space-y-3">
          <div className="h-8 w-32 animate-pulse rounded-lg bg-black/5" />

          <div className="h-4 w-72 animate-pulse rounded bg-black/5" />
        </div>

        {/* Card Skeleton */}

        <div className="rounded-3xl border border-black/10 bg-white p-6 sm:p-8">
          <div className="space-y-6">
            <div className="h-5 w-40 animate-pulse rounded bg-black/5" />

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="h-12 animate-pulse rounded-xl bg-black/5" />

              <div className="h-12 animate-pulse rounded-xl bg-black/5" />

              <div className="h-12 animate-pulse rounded-xl bg-black/5" />

              <div className="h-12 animate-pulse rounded-xl bg-black/5" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="space-y-8">
      {/* ========================================
          PAGE HEADER
      ======================================== */}

      <div>
        <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.25em] text-gray-400">
          Administration
        </p>

        <h1 className="font-serif text-3xl tracking-tight text-black sm:text-4xl">
          Settings
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your store preferences and
          administrator account.
        </p>
      </div>

      {/* ========================================
          ERROR
      ======================================== */}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* ========================================
          STORE INFORMATION
      ======================================== */}

      <section className="rounded-3xl border border-black/10 bg-white">
        <div className="border-b border-black/10 px-6 py-5 sm:px-8">
          <h2 className="font-serif text-xl text-black">
            Store Information
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Update your store contact information.
          </p>
        </div>

        <div className="space-y-6 px-6 py-6 sm:px-8 sm:py-8">
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Store Name */}

            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">
                Store Name
              </label>

              <input
                type="text"
                value={storeName}
                onChange={(event) =>
                  setStoreName(event.target.value)
                }
                className="
                  w-full rounded-xl
                  border border-black/10
                  bg-[#faf9f7]
                  px-4 py-3
                  text-sm text-black
                  outline-none
                  transition
                  focus:border-black/30
                  focus:bg-white
                "
                placeholder="CHIRO"
              />
            </div>

            {/* Email */}

            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">
                Store Email
              </label>

              <input
                type="email"
                value={storeEmail}
                onChange={(event) =>
                  setStoreEmail(event.target.value)
                }
                className="
                  w-full rounded-xl
                  border border-black/10
                  bg-[#faf9f7]
                  px-4 py-3
                  text-sm text-black
                  outline-none
                  transition
                  focus:border-black/30
                  focus:bg-white
                "
                placeholder="hello@chiro.com"
              />
            </div>

            {/* Phone */}

            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">
                Phone
              </label>

              <input
                type="text"
                value={storePhone}
                onChange={(event) =>
                  setStorePhone(event.target.value)
                }
                className="
                  w-full rounded-xl
                  border border-black/10
                  bg-[#faf9f7]
                  px-4 py-3
                  text-sm text-black
                  outline-none
                  transition
                  focus:border-black/30
                  focus:bg-white
                "
                placeholder="+855 ..."
              />
            </div>

            {/* Address */}

            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">
                Address
              </label>

              <input
                type="text"
                value={storeAddress}
                onChange={(event) =>
                  setStoreAddress(event.target.value)
                }
                className="
                  w-full rounded-xl
                  border border-black/10
                  bg-[#faf9f7]
                  px-4 py-3
                  text-sm text-black
                  outline-none
                  transition
                  focus:border-black/30
                  focus:bg-white
                "
                placeholder="Phnom Penh, Cambodia"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================
          NOTIFICATIONS
      ======================================== */}

      <section className="rounded-3xl border border-black/10 bg-white">
        <div className="border-b border-black/10 px-6 py-5 sm:px-8">
          <h2 className="font-serif text-xl text-black">
            Notifications
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Choose which store notifications you
            want to receive.
          </p>
        </div>

        <div className="divide-y divide-black/5">
          {/* Order Notifications */}

          <div className="flex items-center justify-between gap-6 px-6 py-5 sm:px-8">
            <div>
              <p className="text-sm font-medium text-black">
                Order Notifications
              </p>

              <p className="mt-1 text-xs leading-5 text-gray-400">
                Receive notifications when a new
                order is placed.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setOrderNotifications(
                  (current) => !current
                )
              }
              className={`
                relative h-7 w-12 shrink-0
                rounded-full border
                transition-all duration-300
                ${
                  orderNotifications
                    ? "border-black bg-black"
                    : "border-black/15 bg-[#e8e5df]"
                }
              `}
            >
              <span
                className={`
                  absolute top-1/2
                  h-5 w-5
                  -translate-y-1/2
                  rounded-full bg-white
                  shadow-sm
                  transition-all duration-300
                  ${
                    orderNotifications
                      ? "left-6.25"
                      : "left-1"
                  }
                `}
              />
            </button>
          </div>

          {/* Promotion Notifications */}

          <div className="flex items-center justify-between gap-6 px-6 py-5 sm:px-8">
            <div>
              <p className="text-sm font-medium text-black">
                Promotion Notifications
              </p>

              <p className="mt-1 text-xs leading-5 text-gray-400">
                Receive notifications about
                promotions and special offers.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setPromotionNotifications(
                  (current) => !current
                )
              }
              className={`
                relative h-7 w-12 shrink-0
                rounded-full border
                transition-all duration-300
                ${
                  promotionNotifications
                    ? "border-black bg-black"
                    : "border-black/15 bg-[#e8e5df]"
                }
              `}
            >
              <span
                className={`
                  absolute top-1/2
                  h-5 w-5
                  -translate-y-1/2
                  rounded-full bg-white
                  shadow-sm
                  transition-all duration-300
                  ${
                    promotionNotifications
                      ? "left-6.25"
                      : "left-1"
                  }
                `}
              />
            </button>
          </div>
        </div>

        {/* Save Settings */}

        <div className="border-t border-black/10 px-6 py-5 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-h-5">
              {message && (
                <div className="flex items-center gap-2 text-xs text-black">
                  <Check size={14} />

                  <span>{message}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSaveSettings}
              disabled={saving}
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                rounded-full
                bg-black
                px-6
                py-3
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.16em]
                text-white
                transition
                hover:bg-black/85
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {saving ? (
                <>
                  <Loader2
                    size={14}
                    className="animate-spin"
                  />

                  Saving...
                </>
              ) : (
                <>
                  <Save size={14} />

                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* ========================================
          CHANGE PASSWORD
      ======================================== */}

      <section className="rounded-3xl border border-black/10 bg-white">
        <div className="border-b border-black/10 px-6 py-5 sm:px-8">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#f3f1ee]">
              <KeyRound
                size={18}
                strokeWidth={1.7}
              />
            </div>

            <div>
              <h2 className="font-serif text-xl text-black">
                Change Password
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Update your administrator account
                password.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 px-6 py-6 sm:px-8 sm:py-8">
          {/* Current Password */}

          <div>
            <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">
              Current Password
            </label>

            <div className="relative">
              <Lock
                size={16}
                className="
                  pointer-events-none
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  text-gray-400
                "
              />

              <input
                type={
                  showCurrentPassword
                    ? "text"
                    : "password"
                }
                value={currentPassword}
                onChange={(event) =>
                  setCurrentPassword(
                    event.target.value
                  )
                }
                className="
                  w-full rounded-xl
                  border border-black/10
                  bg-[#faf9f7]
                  py-3
                  pl-11
                  pr-12
                  text-sm text-black
                  outline-none
                  transition
                  focus:border-black/30
                  focus:bg-white
                "
                placeholder="Enter current password"
              />

              <button
                type="button"
                onClick={() =>
                  setShowCurrentPassword(
                    (current) => !current
                  )
                }
                className="
                  absolute
                  right-3
                  top-1/2
                  -translate-y-1/2
                  rounded-lg
                  p-1.5
                  text-gray-400
                  transition
                  hover:bg-black/5
                  hover:text-black
                "
              >
                {showCurrentPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {/* New Password */}

            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">
                New Password
              </label>

              <div className="relative">
                <Lock
                  size={16}
                  className="
                    pointer-events-none
                    absolute
                    left-4
                    top-1/2
                    -translate-y-1/2
                    text-gray-400
                  "
                />

                <input
                  type={
                    showNewPassword
                      ? "text"
                      : "password"
                  }
                  value={newPassword}
                  onChange={(event) =>
                    setNewPassword(
                      event.target.value
                    )
                  }
                  className="
                    w-full rounded-xl
                    border border-black/10
                    bg-[#faf9f7]
                    py-3
                    pl-11
                    pr-12
                    text-sm text-black
                    outline-none
                    transition
                    focus:border-black/30
                    focus:bg-white
                  "
                  placeholder="Minimum 6 characters"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowNewPassword(
                      (current) => !current
                    )
                  }
                  className="
                    absolute
                    right-3
                    top-1/2
                    -translate-y-1/2
                    rounded-lg
                    p-1.5
                    text-gray-400
                    transition
                    hover:bg-black/5
                    hover:text-black
                  "
                >
                  {showNewPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password */}

            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">
                Confirm New Password
              </label>

              <div className="relative">
                <Lock
                  size={16}
                  className="
                    pointer-events-none
                    absolute
                    left-4
                    top-1/2
                    -translate-y-1/2
                    text-gray-400
                  "
                />

                <input
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(
                      event.target.value
                    )
                  }
                  className="
                    w-full rounded-xl
                    border border-black/10
                    bg-[#faf9f7]
                    py-3
                    pl-11
                    pr-12
                    text-sm text-black
                    outline-none
                    transition
                    focus:border-black/30
                    focus:bg-white
                  "
                  placeholder="Repeat new password"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      (current) => !current
                    )
                  }
                  className="
                    absolute
                    right-3
                    top-1/2
                    -translate-y-1/2
                    rounded-lg
                    p-1.5
                    text-gray-400
                    transition
                    hover:bg-black/5
                    hover:text-black
                  "
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Password Requirement */}

          <div className="rounded-2xl bg-[#faf9f7] px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.12em] text-gray-400">
              Password requirement
            </p>

            <p
              className={`
                mt-1 text-xs
                ${
                  newPassword.length >= 6
                    ? "text-black"
                    : "text-gray-400"
                }
              `}
            >
              At least 6 characters
            </p>
          </div>

          {/* Password Error */}

          {passwordError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600">
              {passwordError}
            </div>
          )}

          {/* Password Success */}

          {passwordMessage && (
            <div className="flex items-center gap-2 rounded-2xl border border-black/10 bg-[#faf9f7] px-4 py-3 text-xs text-black">
              <Check size={14} />

              <span>{passwordMessage}</span>
            </div>
          )}

          {/* Change Password Button */}

          <div className="flex justify-end border-t border-black/10 pt-6">
            <button
              type="button"
              onClick={handleChangePassword}
              disabled={changingPassword}
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                rounded-full
                bg-black
                px-6
                py-3
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.16em]
                text-white
                transition
                hover:bg-black/85
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {changingPassword ? (
                <>
                  <Loader2
                    size={14}
                    className="animate-spin"
                  />

                  Updating...
                </>
              ) : (
                <>
                  <KeyRound size={14} />

                  Change Password
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Settings;
