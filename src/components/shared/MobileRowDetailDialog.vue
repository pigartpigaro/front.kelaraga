<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 480px; width: 95vw">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">{{ title }}</div>
          <div v-if="subtitle" class="text-caption kr-text-secondary">{{ subtitle }}</div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <div class="kr-dialog-body q-gutter-y-sm">
        <div
          v-for="field in fields"
          :key="field.label"
          class="row items-start justify-between q-py-xs"
          style="border-bottom: 1px dashed rgba(24, 26, 23, 0.08)"
        >
          <span class="text-caption kr-text-secondary col-5">{{ field.label }}</span>
          <div class="col-7 text-right">
            <q-badge v-if="field.badge" :color="field.badge.color || 'primary'" :text-color="field.badge.textColor || 'white'">
              {{ field.badge.label }}
            </q-badge>
            <span v-else class="text-body2 text-weight-medium">{{ field.value || '-' }}</span>
          </div>
        </div>

        <div v-if="$slots.extra" class="q-pt-sm">
          <slot name="extra" />
        </div>
      </div>

      <div class="kr-dialog-actions">
        <slot name="actions" />
        <q-btn flat label="Tutup" v-close-popup />
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
defineProps({
  modelValue: Boolean,
  title: { type: String, default: 'Rincian Data' },
  subtitle: { type: String, default: '' },
  fields: { type: Array, default: () => [] }
})

defineEmits(['update:modelValue'])
</script>
