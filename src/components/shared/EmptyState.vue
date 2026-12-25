<template>
  <div class="column items-center justify-center q-pa-xl text-center">
    <q-icon :name="icon" size="48px" color="primary" class="q-mb-sm" />
    <div class="text-subtitle1 text-weight-medium">{{ title }}</div>
    <div v-if="description" class="text-body2 kr-text-secondary q-mt-xs">{{ description }}</div>
    <slot />
  </div>
</template>

<script setup>
defineProps({
  icon: { type: String, default: 'inbox' },
  title: { type: String, default: 'Belum ada data' },
  description: { type: String, default: '' }
})
</script>
