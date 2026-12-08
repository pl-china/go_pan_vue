<template>
  <q-page class="q-pa-md">{{ t("pages.share.title") }}</q-page>
</template>

<script setup lang="ts">
import { useLanguange } from "@/stores/language";

const { t } = useLanguange().getAppI18n()
</script>
