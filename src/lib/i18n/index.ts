import { en, type Messages } from "./en";
import { zh } from "./zh";

export const SUPPORTED_LOCALES = [
  "en",
  "zh",
  "zh-tw",
  "es",
  "de",
  "fr",
  "ja",
  "ko",
  "pt",
  "it",
  "nl",
  "ru",
  "pl",
  "tr",
  "vi",
  "id",
] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  zh: "简体中文",
  "zh-tw": "繁體中文",
  es: "Español",
  de: "Deutsch",
  fr: "Français",
  ja: "日本語",
  ko: "한국어",
  pt: "Português",
  it: "Italiano",
  nl: "Nederlands",
  ru: "Русский",
  pl: "Polski",
  tr: "Türkçe",
  vi: "Tiếng Việt",
  id: "Bahasa Indonesia",
};

const LOADERS: Record<Exclude<Locale, "en" | "zh">, () => Promise<Messages>> = {
  "zh-tw": () => import("./zh-tw").then((m) => m.zhTw),
  es: () => import("./es").then((m) => m.es),
  de: () => import("./de").then((m) => m.de),
  fr: () => import("./fr").then((m) => m.fr),
  ja: () => import("./ja").then((m) => m.ja),
  ko: () => import("./ko").then((m) => m.ko),
  pt: () => import("./pt").then((m) => m.pt),
  it: () => import("./it").then((m) => m.it),
  nl: () => import("./nl").then((m) => m.nl),
  ru: () => import("./ru").then((m) => m.ru),
  pl: () => import("./pl").then((m) => m.pl),
  tr: () => import("./tr").then((m) => m.tr),
  vi: () => import("./vi").then((m) => m.vi),
  id: () => import("./id").then((m) => m.id),
};

const CACHE: Partial<Record<Locale, Messages>> = { en, zh };

export function normalizeLocale(raw: string | undefined | null): Locale {
  const val = (raw || "en").toLowerCase();
  if ((SUPPORTED_LOCALES as readonly string[]).includes(val)) return val as Locale;
  return "en";
}

export function getMessagesSync(locale: Locale): Messages {
  return CACHE[locale] || en;
}

export async function loadMessages(locale: Locale): Promise<Messages> {
  if (CACHE[locale]) return CACHE[locale]!;
  try {
    const loaded = await LOADERS[locale as Exclude<Locale, "en" | "zh">]();
    CACHE[locale] = loaded;
    return loaded;
  } catch {
    return en;
  }
}

export function localizePath(path: string, locale: Locale): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "en") return clean;
  if (clean === "/") return `/${locale}`;
  return `/${locale}${clean}`;
}

export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}
