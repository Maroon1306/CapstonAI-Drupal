import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import fr from "./fr.json";
import de from "./de.json";
import es from "./es.json";
import pt from "./pt.json";
import ru from "./ru.json";

const detectedLang =
  window.drupalSettings?.language?.slice(0, 2) ??
  navigator.language?.slice(0, 2) ??
  "en";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fr: { translation: fr },
    de: { translation: de },
    es: { translation: es },
    pt: { translation: pt },
    ru: { translation: ru },
  },
  lng: detectedLang,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
