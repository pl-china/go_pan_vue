import { Lang } from "quasar";
import { appLanguages, useLanguange } from "@/stores/language";

export const appLocales = appLanguages;
export type AppLocale = (typeof appLocales)[number];
type QuasarLanguagePack = Parameters<typeof Lang.set>[0];

const languagePackLoaders = import.meta.glob<{
  default: QuasarLanguagePack;
}>("../../node_modules/quasar/lang/{en-US,zh-CN}.js");

export async function loadQuasarLanguagePack(
  locale: AppLocale
): Promise<QuasarLanguagePack> {
  const path = `../../node_modules/quasar/lang/${locale}.js`;
  const loadLanguagePack = languagePackLoaders[path];
  if (!loadLanguagePack) {
    throw new Error(`Quasar language pack not found: ${locale}`);
  }

  const languageModule = await loadLanguagePack();
  return languageModule.default;
}

export function isAppLocale(value: unknown): value is AppLocale {
  return appLocales.some(locale => locale === value);
}

export function getInitialLocale(): AppLocale {
  const savedLocale = useLanguange().getLanguage();
  if (isAppLocale(savedLocale)) {
    return savedLocale;
  }

  return Lang.getLocale()?.toLowerCase().startsWith("zh") ? "zh-CN" : "en-US";
}

export function setDocumentLocale(locale: AppLocale): void {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
  }
}
