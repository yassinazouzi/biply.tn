export const locales = ["fr", "en", "ar", "aeb"] as const;
export type Locale = (typeof locales)[number];
export const localeCookie = "biply-language";
export const defaultLocale: Locale = "fr";
export const markets: Record<Locale, string> = { fr: "fr-TN", en: "en-GB", ar: "ar-TN", aeb: "ar-TN" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && locales.some((locale) => locale === value);
}

export function localeDirection(locale: Locale) {
  return locale === "ar" || locale === "aeb" ? "rtl" : "ltr";
}

export function chooseLocale(preference: unknown, acceptLanguage: string | null): Locale {
  if (isLocale(preference)) return preference;
  const choices = (acceptLanguage ?? "").split(",").map((part) => {
    const [tag, weight] = part.trim().split(";");
    const language = tag.toLowerCase().split("-")[0];
    const quality = weight === undefined ? 1 : Number(weight.trim().replace(/^q=/, ""));
    return { language, quality };
  }).filter(({ language, quality }) => isLocale(language) && quality > 0 && quality <= 1)
    .sort((left, right) => right.quality - left.quality);
  const match = choices[0]?.language;
  return isLocale(match) ? match : defaultLocale;
}

export function formatServiceTime(value: string | Date, locale: Locale = defaultLocale) {
  return new Intl.DateTimeFormat(markets[locale], {
    hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Africa/Tunis",
  }).format(new Date(value));
}
