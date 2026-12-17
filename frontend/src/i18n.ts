import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import km from "./locales/km.json";

const saved = localStorage.getItem("chiro-lang");

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    km: { translation: km },
  },
  lng: saved === "km" ? "km" : "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

i18n.on("languageChanged", (lng) => {
  localStorage.setItem("chiro-lang", lng);
  document.documentElement.lang = lng;
});


document.documentElement.lang = i18n.language;

export default i18n;