import { useEffect, useRef, useState } from "react";
import { getPoster, updatePoster } from "../../api/poster.api";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const Poster = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [currentUrl, setCurrentUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load current poster
  useEffect(() => {
    const controller = new AbortController();
    getPoster(controller.signal).then((poster) => {
      if (poster) {
        setCurrentUrl(poster.imageUrl);
        setIsActive(poster.isActive);
      }
      setLoading(false);
    });
    return () => controller.abort();
  }, []);

  // Preview for the chosen file
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleChoose = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0];
    setError("");
    setSuccess("");
    if (!chosen) return;

    if (!ALLOWED.includes(chosen.type)) {
      setError("Only JPG, PNG or WEBP images are allowed.");
      return;
    }
    if (chosen.size > MAX_SIZE) {
      setError("Image must be 5MB or smaller.");
      return;
    }
    setFile(chosen);
  };

  const handleSave = async () => {
    setError("");
    setSuccess("");

    if (!file && !currentUrl) {
      setError("Please choose an image first.");
      return;
    }

    const formData = new FormData();
    if (file) formData.append("image", file);
    formData.append("isActive", String(isActive));

    try {
      setSaving(true);
      const poster = await updatePoster(formData);
      setCurrentUrl(poster.imageUrl);
      setIsActive(poster.isActive);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      setSuccess("Poster saved.");
    } catch {
      setError("Could not save the poster. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const shownImage = preview ?? currentUrl;

  if (loading) {
    return <p className="text-sm text-muted">Loading poster...</p>;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-serif text-2xl text-espresso">Poster Popup</h1>
      <p className="mt-1 text-sm text-muted">
        This image appears when customers open the website.
      </p>

      <div className="mt-6 rounded-2xl border border-line bg-white p-5 sm:p-6">
        {/* Preview */}
        <div className="flex min-h-64 items-center justify-center rounded-xl bg-winter/40 p-4">
          {shownImage ? (
            <img
              src={shownImage}
              alt="Poster preview"
              className="max-h-96 max-w-full rounded-xl shadow-lg"
            />
          ) : (
            <p className="text-sm text-muted">No poster yet</p>
          )}
        </div>

        {/* Choose */}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChoose}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-4 rounded-full border border-line px-5 py-2.5 text-sm text-espresso transition hover:bg-winter"
        >
          {shownImage ? "Change image" : "Choose image"}
        </button>
        <p className="mt-2 text-xs text-muted">JPG, PNG or WEBP. Max 5MB.</p>

        {/* Active toggle */}
        <label className="mt-5 flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 accent-espresso"
          />
          <span className="text-sm text-espresso">Show popup to customers</span>
        </label>

        {/* Messages */}
        {error && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {success && (
          <p className="mt-4 rounded-xl bg-winter px-4 py-3 text-sm text-espresso">
            {success}
          </p>
        )}

        {/* Save */}
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="mt-5 rounded-full bg-espresso px-6 py-3 text-sm text-cream transition hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save poster"}
        </button>
      </div>
    </div>
  );
};

export default Poster;