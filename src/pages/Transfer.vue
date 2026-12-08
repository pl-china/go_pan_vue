<template>
  <q-page class="q-pa-md">{{ t("pages.transfer.title") }}</q-page>
</template>

<script setup lang="ts">
import { useLanguange } from "@/stores/language";

const { t } = useLanguange().getAppI18n()
</script>
