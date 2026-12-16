import { useTranslation } from "react-i18next";
import { EnglishFlag, KhmerFlag } from "./LanguageDropdown";

const OPTIONS = [
  { code: "en", label: "English", Flag: EnglishFlag },
  { code: "km", label: "ខ្មែរ", Flag: KhmerFlag },
] as const;

export default function LanguageSwitch() {
  const { i18n } = useTranslation();
  const active = i18n.language?.startsWith("km") ? "km" : "en";

  return (
    <div
      role="group"
      aria-label="Language"
      className="relative grid grid-cols-2 rounded-full border border-line bg-cream-deep p-1 shadow-[inset_0_1px_3px_rgba(52,31,26,0.06)]"
    >
      {/* Sliding pill */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-espresso/30 shadow-[0_6px_16px_rgba(52,31,26,0.25)] transition-transform duration-500 ease-out ${
          active === "km" ? "translate-x-full" : "translate-x-0"
        }`}
      />

      {OPTIONS.map(({ code, label, Flag }) => {
        const isActive = code === active;

        return (
          <button
            key={code}
            type="button"
            onClick={() => void i18n.changeLanguage(code)}
            aria-pressed={isActive}
            className={`relative z-10 flex items-center justify-center gap-2.5 rounded-full py-3 text-sm transition-colors duration-500 ${
              isActive
                ? "font-semibold text-cream"
                : "font-medium text-espresso hover:text-espresso/70 focus:text-espresso/70 focus:outline-none"
            }`}
          >
            <span
              className={`transition-all duration-500 ${
                isActive ? "scale-110 opacity-100" : "scale-100 opacity-70"
              }`}
            >
              <Flag size={26} />
            </span>
            {label}
          </button>
        );
      })}
    </div>
  );
}