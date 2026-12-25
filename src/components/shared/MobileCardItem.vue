<template>
  <div class="col-12 q-pb-sm">
    <div class="kr-mobile-card q-pa-md">
      <div class="row items-start justify-between no-wrap q-gutter-x-sm">
        <div class="col">
          <div class="text-body2 text-weight-bold">{{ title }}</div>
          <div v-if="subtitle" class="text-caption kr-text-secondary q-mt-xs">{{ subtitle }}</div>
        </div>
        <q-badge v-if="badge" :color="badge.color || 'primary'" :text-color="badge.textColor || 'white'">
          {{ badge.label }}
        </q-badge>
      </div>

      <q-separator class="q-my-sm" />

      <div class="row items-center justify-between q-gutter-x-sm">
        <div class="text-body2 text-weight-medium kr-accent-text">{{ meta }}</div>
        <div class="row items-center q-gutter-xs">
          <slot name="actions" />
          <q-btn
            flat
            dense
            size="sm"
            color="primary"
            icon="visibility"
            :label="detailLabel"
            @click="$emit('detail')"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  meta: { type: String, default: '' },
  badge: { type: Object, default: null },
  detailLabel: { type: String, default: 'Lihat Rincian' }
})

defineEmits(['detail'])
</script>

<style scoped>
.kr-mobile-card {
  background-color: var(--kr-surface);
  border: 1px solid var(--kr-border);
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(24, 26, 23, 0.04);
}
</style>
