import i18next from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import en from "./languages/en.json";
import my from "./languages/my.json";

const resources = {
  en: {
    translation: en,
  },
  my: {
    translation: my,
  },
};

i18next.use(initReactI18next).use(LanguageDetector).init({
  resources,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

export default i18next;
