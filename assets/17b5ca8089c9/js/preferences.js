import {
  languageName as englishName,
  messages as english,
} from "../locales/en.js";
import {
  languageName as arabicName,
  messages as arabic,
  serverErrors,
} from "../locales/ar.js";

const messages = { en: english, ar: arabic };
const deviceTheme = matchMedia("(prefers-color-scheme: dark)");
export const preferences = {
  language: localStorage.getItem("apex-language") === "ar" ? "ar" : "en",
  theme: localStorage.getItem("apex-theme") || "system",
};

export function alternateLanguage() {
  return preferences.language === "ar"
    ? { code: "en", name: englishName }
    : { code: "ar", name: arabicName };
}

export function translate(key, values = {}) {
  const text = messages[preferences.language][key] ?? english[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

// Listing names and descriptions are editable catalog data, not interface messages.
export const localized = (englishValue, arabicValue) =>
  preferences.language === "ar" && arabicValue ? arabicValue : englishValue;

export function translateServerError(message, fallback) {
  if (preferences.language === "en") return message || fallback;
  return Object.hasOwn(serverErrors, message)
    ? serverErrors[message]
    : fallback;
}

export function applyAppearance() {
  const dark =
    preferences.theme === "dark" ||
    (preferences.theme === "system" && deviceTheme.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]').content = dark
    ? "#141612"
    : "#f5f5ef";
}

export function setTheme(theme) {
  if (!["system", "light", "dark"].includes(theme)) return;
  preferences.theme = theme;
  localStorage.setItem("apex-theme", theme);
  applyAppearance();
}

export function toggleLanguage() {
  preferences.language = preferences.language === "ar" ? "en" : "ar";
  localStorage.setItem("apex-language", preferences.language);
}

deviceTheme.addEventListener("change", applyAppearance);
if (!["system", "light", "dark"].includes(preferences.theme))
  preferences.theme = "system";
applyAppearance();
