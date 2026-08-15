import Bowser from "bowser";
import type { Temporal } from "temporal-polyfill";

export type TranslationModule = {
  AGE: string;
  SOURCE_CODE: string;
  COPY_LABEL: string;
  BIRTH_DAY_FORMAT: (birthDay: Temporal.PlainDate) => string;
  AGE_COPIED: string;
  AGE_COPY_FAILED: string;
  ENTER_BIRTHDAY: string;
  MOTIVATE: string;
};

const LOADERS = {
  en: () => import("./en"),
  ru: () => import("./ru"),
  uk: () => import("./uk"),
  cs: () => import("./cs"),
  de: () => import("./de"),
  pt: () => import("./pt"),
  fr: () => import("./fr"),
  zh: () => import("./zh"),
  pl: () => import("./pl"),
  es: () => import("./es"),
  sv: () => import("./sv"),
  he: () => import("./he"),
} satisfies Record<string, () => Promise<TranslationModule>>;

type Language = keyof typeof LOADERS;

const DEFAULT_LANGUAGE: Language = "en";

const PREFERRED_LANGUAGES = window.navigator.languages.map(
  (lang) => lang.split("-")[0],
);

const isSupportedLanguage = (lang: string): lang is Language =>
  Object.hasOwn(LOADERS, lang);

const getMatchedLanguage = (): Language => {
  const match = PREFERRED_LANGUAGES.find(isSupportedLanguage);
  return match ?? DEFAULT_LANGUAGE;
};

const MATCHED_LANGUAGE = getMatchedLanguage();

const data = await LOADERS[MATCHED_LANGUAGE]();

export const {
  AGE,
  SOURCE_CODE,
  COPY_LABEL,
  BIRTH_DAY_FORMAT,
  AGE_COPIED,
  AGE_COPY_FAILED,
  ENTER_BIRTHDAY,
  MOTIVATE,
} = data;

const CHROME_STORE_URL =
  "https://chromewebstore.google.com/detail/ebnfiihobaicohplfgeenddclnjblfkc";
const FIREFOX_STORE_URL =
  "https://addons.mozilla.org/en-US/firefox/addon/solid-motivation/";

export const REVIEW_URL = (() => {
  const browser = Bowser.getParser(window.navigator.userAgent);
  const browserName = browser.getBrowserName();

  switch (browserName) {
    case "Chrome":
      return CHROME_STORE_URL;
    case "Firefox":
      return FIREFOX_STORE_URL;
    default:
      return null;
  }
})();
