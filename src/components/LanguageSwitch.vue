<template>
  <q-btn
    dense
    flat
    round
    icon="language"
    :aria-label="t('common.language')"
  >
    <q-menu anchor="bottom right" self="top right">
      <q-list style="min-width: 160px">
        <q-item
          v-for="option in localeOptions"
          :key="option.value"
          v-close-popup
          clickable
          :active="locale === option.value"
          :active-class="activeClass"
          @click="changeLocale(option.value)"
        >
          <q-item-section>{{ option.label }}</q-item-section>
          <q-item-section v-if="locale === option.value" side>
            <q-icon name="check" color="primary" />
          </q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>
</template>

<script setup lang="ts">
import { Lang } from "quasar";
import { useI18n } from "vue-i18n";
import { useLanguange } from "@/stores/language";
import {
  isAppLocale,
  loadQuasarLanguagePack,
  setDocumentLocale,
  type AppLocale
} from "@/i18n/locale";

defineProps<{
  activeClass?: string;
}>();

const { locale, t } = useI18n({ useScope: "global" });
const languageStore = useLanguange();
const localeOptions: { label: string; value: AppLocale }[] = [
  { label: "中文(简体)", value: "zh-CN" },
  { label: "English", value: "en-US" }
];

async function changeLocale(value: unknown) {
  if (!isAppLocale(value)) {
    throw new TypeError(`Unsupported locale: ${String(value)}`);
  }

  const languagePack = await loadQuasarLanguagePack(value);
  locale.value = value;
  setDocumentLocale(value);
  Lang.set(languagePack);
  languageStore.saveLanguage(value);
}
</script>