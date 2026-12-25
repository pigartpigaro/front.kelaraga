<template>
  <q-card class="kr-card q-pa-md">
    <div class="text-subtitle1 text-weight-bold q-mb-sm">{{ title }}</div>
    <q-table
      :rows="rows"
      :columns="columns"
      row-key="name"
      flat
      class="kr-table"
      hide-pagination
      :rows-per-page-options="[0]"
      :grid="$q.screen.xs"
    >
      <template #item="props">
        <MobileCardItem
          :title="getColValue(columns[0], props.row)"
          :subtitle="columns[1] ? `${columns[1].label}: ${getColValue(columns[1], props.row)}` : ''"
          :meta="columns.length > 2 ? `${columns[columns.length - 1].label}: ${getColValue(columns[columns.length - 1], props.row)}` : ''"
          @detail="openDetail(props.row)"
        />
      </template>
    </q-table>

    <MobileRowDetailDialog
      v-model="detailOpen"
      :title="`Rincian ${title}`"
      :subtitle="detailRow ? getColValue(columns[0], detailRow) : ''"
      :fields="detailFields"
    />
  </q-card>
</template>

<script setup>
import { ref, computed } from 'vue'
import MobileCardItem from 'src/components/shared/MobileCardItem.vue'
import MobileRowDetailDialog from 'src/components/shared/MobileRowDetailDialog.vue'

const props = defineProps({
  title: { type: String, required: true },
  rows: { type: Array, default: () => [] },
  columns: { type: Array, default: () => [] }
})

const detailOpen = ref(false)
const detailRow = ref(null)

function getColValue(col, row) {
  if (!col || !row) return '-'
  const val = typeof col.field === 'function' ? col.field(row) : row[col.field]
  return val !== undefined && val !== null && val !== '' ? String(val) : '-'
}

function openDetail(row) {
  detailRow.value = row
  detailOpen.value = true
}

const detailFields = computed(() => {
  if (!detailRow.value) return []
  return props.columns.map((col) => ({
    label: col.label,
    value: getColValue(col, detailRow.value)
  }))
})
</script>
