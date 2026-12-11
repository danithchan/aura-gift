import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ImagePlus,
  Trash2,
  Upload,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";

import {
  getHeroImages,
  uploadHeroImage,
  deleteHeroImage,
  type HeroImage,
  type HeroKey,
} from "../../api/heroImage.api";

// ==========================================
// HERO CONFIG
// ==========================================

const heroItems: {
  key: HeroKey;
  title: string;
  description: string;
}[] = [
  {
    key: "birthday",
    title: "Birthday Collection",
    description:
      "Hero image for the Birthday slide.",
  },
  {
    key: "anniversary",
    title: "Anniversary Collection",
    description:
      "Hero image for the Anniversary slide.",
  },
  {
    key: "personalized",
    title: "Personalized Collection",
    description:
      "Hero image for the Personalized slide.",
  },
  {
    key: "promotion",
    title: "Special Offer",
    description:
      "Hero image for the Special Offer slide.",
  },
];

const HeroImages = () => {
  const [heroImages, setHeroImages] =
    useState<HeroImage[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [uploadingKey, setUploadingKey] =
    useState<HeroKey | null>(null);

  const [deletingKey, setDeletingKey] =
    useState<HeroKey | null>(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const fileInputRefs =
    useRef<
      Record<
        HeroKey,
        HTMLInputElement | null
      >
    >({
      birthday: null,
      anniversary: null,
      personalized: null,
      promotion: null,
    });

  // ==========================================
  // LOAD HERO IMAGES
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    getHeroImages()
      .then((data) => {
        if (isMounted) {
          setHeroImages(data);
          setError("");
        }
      })
      .catch((error) => {
        if (isMounted) {
          console.error("Failed to load hero images:", error);
          setError("Failed to load hero images.");
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================
  // FIND IMAGE BY KEY
  // ==========================================

  const getHeroImage = (
    key: HeroKey
  ) => {
    return heroImages.find(
      (item) => item.key === key
    );
  };

  // ==========================================
  // OPEN FILE PICKER
  // ==========================================

  const handleChooseFile = (
    key: HeroKey
  ) => {
    fileInputRefs.current[
      key
    ]?.click();
  };

  // ==========================================
  // UPLOAD
  // ==========================================

  const handleUpload = async (
    key: HeroKey,
    file: File
  ) => {
    try {
      setError("");
      setSuccess("");
      setUploadingKey(key);

      // ========================================
      // VALIDATE FILE TYPE
      // ========================================

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
      ];

      if (
        !allowedTypes.includes(
          file.type
        )
      ) {
        setError(
          "Only JPG, PNG, WEBP, and GIF images are allowed."
        );

        return;
      }

      // ========================================
      // VALIDATE FILE SIZE
      // ========================================

      if (file.size > 5 * 1024 * 1024) {
        setError(
          "Image size must be less than 5MB."
        );

        return;
      }

      // ========================================
      // UPLOAD
      // ========================================

      const updatedImage =
        await uploadHeroImage(
          key,
          file
        );

      setHeroImages((current) => {
        const exists = current.some(
          (item) => item.key === key
        );

        if (exists) {
          return current.map((item) =>
            item.key === key
              ? updatedImage
              : item
          );
        }

        return [
          ...current,
          updatedImage,
        ];
      });

      setSuccess(
        "Hero image uploaded successfully."
      );
    } catch (error) {
      console.error(
        "Upload hero image error:",
        error
      );

      setError(
        "Failed to upload hero image."
      );
    } finally {
      setUploadingKey(null);

      const input =
        fileInputRefs.current[key];

      if (input) {
        input.value = "";
      }
    }
  };

  // ==========================================
  // DELETE
  // ==========================================

  const handleDelete = async (
    key: HeroKey
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this hero image?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setDeletingKey(key);

      await deleteHeroImage(key);

      setHeroImages((current) =>
        current.filter(
          (item) => item.key !== key
        )
      );

      setSuccess(
        "Hero image deleted successfully."
      );
    } catch (error) {
      console.error(
        "Delete hero image error:",
        error
      );

      setError(
        "Failed to delete hero image."
      );
    } finally {
      setDeletingKey(null);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <Loader2
          size={28}
          className="animate-spin text-muted"
        />
      </div>
    );
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="space-y-8">
      {/* ====================================== */}
      {/* HEADER */}
      {/* ====================================== */}

      <div>
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
          Home Page
        </p>

        <h1 className="mt-2 font-serif text-3xl tracking-wide text-espresso">
          Hero Images
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-muted">
          Manage the images displayed in
          the homepage hero slider.
        </p>
      </div>

      {/* ====================================== */}
      {/* SUCCESS */}
      {/* ====================================== */}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* ====================================== */}
      {/* ERROR */}
      {/* ====================================== */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* ====================================== */}
      {/* HERO GRID */}
      {/* ====================================== */}

      <div className="grid gap-6 lg:grid-cols-2">
        {heroItems.map((item) => {
          const currentImage =
            getHeroImage(item.key);

          const isUploading =
            uploadingKey === item.key;

          const isDeleting =
            deletingKey === item.key;

          return (
            <div
              key={item.key}
              className="overflow-hidden rounded-2xl border border-line/10 bg-cream"
            >
              {/* IMAGE PREVIEW */}

              <div className="relative aspect-video overflow-hidden bg-cream-deep">
                {currentImage ? (
                  <img
                    src={currentImage.image}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-muted">
                    <ImageIcon
                      size={36}
                      strokeWidth={1.3}
                    />

                    <p className="mt-3 text-sm">
                      No image uploaded
                    </p>
                  </div>
                )}

                {/* UPLOADING */}

                {isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-espresso/40">
                    <div className="flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm text-espresso">
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />

                      Uploading...
                    </div>
                  </div>
                )}
              </div>

              {/* CONTENT */}

              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-xl text-espresso">
                      {item.title}
                    </h2>

                    <p className="mt-1 text-sm text-muted">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* ACTIONS */}

                <div className="mt-5 flex flex-wrap gap-3">
                  <input
                    ref={(element) => {
                      fileInputRefs.current[
                        item.key
                      ] = element;
                    }}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(event) => {
                      const file =
                        event.target.files?.[0];

                      if (file) {
                        handleUpload(
                          item.key,
                          file
                        );
                      }
                    }}
                  />

                  <button
                    type="button"
                    disabled={
                      isUploading ||
                      isDeleting
                    }
                    onClick={() =>
                      handleChooseFile(
                        item.key
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-espresso px-4 py-2.5 text-sm text-cream transition hover:bg-cream-deep disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isUploading ? (
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />
                    ) : (
                      <ImagePlus
                        size={16}
                      />
                    )}

                    {currentImage
                      ? "Replace Image"
                      : "Upload Image"}
                  </button>

                  {currentImage && (
                    <button
                      type="button"
                      disabled={
                        isUploading ||
                        isDeleting
                      }
                      onClick={() =>
                        handleDelete(
                          item.key
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-line/10 px-4 py-2.5 text-sm text-muted transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isDeleting ? (
                        <Loader2
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2
                          size={16}
                        />
                      )}

                      Delete
                    </button>
                  )}
                </div>

                {/* FILE INFO */}

                <div className="mt-4 flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted">
                  <Upload size={12} />

                  JPG, PNG, WEBP or GIF ·
                  Max 5MB
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HeroImages;
