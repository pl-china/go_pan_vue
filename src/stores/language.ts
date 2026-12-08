import { ref } from "vue";
import { defineStore } from "pinia";
import { useI18n } from "vue-i18n";
export const appLanguages = ["zh-CN", "en-US"] as const;
export type AppLanguage = (typeof appLanguages)[number];

const storageKey = "go-pan-locale";

function isAppLanguage(value: string | null): value is AppLanguage {
  return appLanguages.some(language => language === value);
}

export const useLanguange = defineStore("language", () => {
  const currentLanguage = ref<AppLanguage | null>(null);

  function saveLanguage(value: AppLanguage): void {
    currentLanguage.value = value;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(storageKey, value);
    }
  }
  function getAppI18n() {
    return useI18n({ useScope: "global" });
  }
  function getLanguage(): AppLanguage | null {
    if (currentLanguage.value !== null) {
      return currentLanguage.value;
    }

    if (typeof window === "undefined") {
      return null;
    }

    const savedLanguage = window.localStorage.getItem(storageKey);
    if (isAppLanguage(savedLanguage)) {
      currentLanguage.value = savedLanguage;
    }

    return currentLanguage.value;
  }

  return { currentLanguage, saveLanguage, getLanguage, getAppI18n };
});