import { useState, useRef, useEffect, type ComponentType } from "react";
import { ChevronDown, Check } from "lucide-react";
import { useTranslation } from "react-i18next";

// Cambodia flag (blue-red-blue, Angkor Wat)
export function KhmerFlag({ size = 28 }: { size?: number }) {
  const tower = (cx: number, w: number, top: number) => {
    const h = 400 - top;
    return `M${cx - w / 2} 400 V${top + h * 0.45} Q${cx - w / 2} ${
      top + h * 0.2
    } ${cx} ${top} Q${cx + w / 2} ${top + h * 0.2} ${cx + w / 2} ${
      top + h * 0.45
    } V400 Z`;
  };

  return (
    <svg
      width={size}
      height={(size * 2) / 3}
      viewBox="0 0 1000 667"
      className="rounded-[3px] shadow-sm"
      aria-hidden="true"
    >
      <rect width="1000" height="667" fill="#032EA1" />
      <rect y="167" width="1000" height="333" fill="#E00025" />
      <g fill="#FFFFFF">
        <path d={tower(500, 90, 215)} />
        <path d={tower(425, 64, 280)} />
        <path d={tower(575, 64, 280)} />
        <path d={tower(365, 48, 330)} />
        <path d={tower(635, 48, 330)} />
        <rect x="335" y="400" width="330" height="22" />
        <rect x="315" y="422" width="370" height="22" />
        <rect x="295" y="444" width="410" height="22" />
      </g>
    </svg>
  );
}

// UK flag
export function EnglishFlag({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={(size * 2) / 3}
      viewBox="0 0 60 40"
      className="rounded-[3px] shadow-sm"
      aria-hidden="true"
    >
      <rect width="60" height="40" fill="#012169" />
      <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="8" />
      <path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="4" />
      <rect x="25" width="10" height="40" fill="#FFFFFF" />
      <rect y="15" width="60" height="10" fill="#FFFFFF" />
      <rect x="27" width="6" height="40" fill="#C8102E" />
      <rect y="17" width="60" height="6" fill="#C8102E" />
    </svg>
  );
}

interface LanguageOption {
  code: "en" | "km";
  label: string;
  Flag: ComponentType<{ size?: number }>;
}

const LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", Flag: EnglishFlag },
  { code: "km", label: "ខ្មែរ", Flag: KhmerFlag },
];

export default function LanguageDropdown() {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeCode = i18n.language?.startsWith("km") ? "km" : "en";
  const currentLang =
    LANGUAGES.find((l) => l.code === activeCode) ?? LANGUAGES[0];

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleSelect = (code: LanguageOption["code"]) => {
    void i18n.changeLanguage(code);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Change language"
        className="flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-white px-3 py-2 text-sm font-medium text-espresso transition-colors duration-300 hover:border-espresso/40"
      >
        <currentLang.Flag size={22} />
        <span className="hidden lg:inline">{currentLang.label}</span>
        <ChevronDown
          size={14}
          strokeWidth={2}
          className={`transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-2xl border border-line bg-white p-1 shadow-[0_12px_40px_rgba(52,31,26,0.15)]">
          {LANGUAGES.map((lang) => {
            const isActive = lang.code === activeCode;

            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelect(lang.code)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors duration-200 hover:bg-cream-deep ${
                  isActive ? "bg-cream-deep font-semibold" : ""
                }`}
              >
                <lang.Flag size={26} />
                <span className="flex-1">{lang.label}</span>
                {isActive && <Check size={16} strokeWidth={2.2} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}