<template>
  <q-card class="kr-card q-pa-md full-height">
    <div class="row items-center justify-between no-wrap">
      <div>
        <div class="text-caption kr-text-secondary text-uppercase">{{ label }}</div>
        <div class="text-h5 text-weight-bold q-mt-xs">{{ value }}</div>
        <div v-if="subtitle" class="text-caption kr-text-secondary q-mt-xs">{{ subtitle }}</div>
      </div>
      <q-avatar v-if="icon" size="42px" color="secondary" text-color="dark">
        <q-icon :name="icon" size="22px" />
      </q-avatar>
    </div>
  </q-card>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  subtitle: { type: String, default: '' },
  icon: { type: String, default: '' }
})
</script>
