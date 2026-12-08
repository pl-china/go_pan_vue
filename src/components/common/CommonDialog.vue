<template>
  <q-dialog v-model="isOpen" persistent>
    <q-card class="common-dialog">
      <q-card-section class="bg-primary text-white row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-medium">
          <slot name="head" />
        </div>
        <q-btn v-close-popup flat round dense size="sm" icon="close" />
      </q-card-section>

      <slot name="content" />
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
const isOpen = defineModel<boolean>({ required: true });
</script>

<style scoped>
.common-dialog {
  width: 440px;
  max-width: 90vw;
}
</style>
