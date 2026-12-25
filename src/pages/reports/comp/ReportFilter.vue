<template>
  <q-card class="kr-card q-pa-md">
    <div class="row q-col-gutter-md items-end">
      <div class="col-12 col-sm-6 col-md-2">
        <q-select
          :model-value="modelValue.sport_id"
          :options="sportOptions"
          emit-value
          map-options
          label="Kategori Olahraga"
          outlined
          dense
          @update:model-value="updateField('sport_id', $event)"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-2">
        <q-select
          :model-value="modelValue.branch_id"
          :options="branchOptions"
          emit-value
          map-options
          label="Cabang"
          outlined
          dense
          @update:model-value="updateField('branch_id', $event)"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-2">
        <q-select
          :model-value="modelValue.service_id"
          :options="serviceOptions"
          emit-value
          map-options
          label="Layanan"
          outlined
          dense
          @update:model-value="updateField('service_id', $event)"
        />
      </div>
      <div class="col-6 col-md-2">
        <q-input
          :model-value="modelValue.date_from"
          type="date"
          label="Dari Tanggal"
          outlined
          dense
          @update:model-value="updateField('date_from', $event)"
        />
      </div>
      <div class="col-6 col-md-2">
        <q-input
          :model-value="modelValue.date_to"
          type="date"
          label="Sampai Tanggal"
          outlined
          dense
          @update:model-value="updateField('date_to', $event)"
        />
      </div>
      <div class="col-12 col-md-2">
        <q-btn
          color="primary"
          text-color="dark"
          icon="filter_alt"
          label="Terapkan"
          class="full-width text-weight-bold"
          :loading="loading"
          @click="$emit('apply')"
        />
      </div>
    </div>
  </q-card>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: Object, required: true },
  sports: { type: Array, default: () => [] },
  services: { type: Array, default: () => [] },
  branches: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'apply'])

const sportOptions = computed(() => [
  { label: 'All Sports (Semua)', value: 'all' },
  ...props.sports.map((s) => ({ label: s.name, value: s.id }))
])

const branchOptions = computed(() => [
  { label: 'Semua Cabang', value: null },
  ...props.branches.map((b) => ({ label: b.name, value: b.id }))
])

const serviceOptions = computed(() => [
  { label: 'Semua Layanan', value: null },
  ...props.services.map((s) => ({ label: s.name, value: s.id }))
])

function updateField(key, val) {
  emit('update:modelValue', { ...props.modelValue, [key]: val })
}
</script>
