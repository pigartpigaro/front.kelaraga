<template>
  <q-card class="kr-card q-pa-md full-height">
    <div class="text-subtitle1 text-weight-bold q-mb-sm">Aktivitas Terbaru</div>
    <q-list v-if="activities.length" separator class="kr-list-scroll">
      <q-item v-for="act in activities" :key="act.id" dense class="q-py-xs">
        <q-item-section>
          <q-item-label class="text-body2">{{ act.action }}</q-item-label>
          <q-item-label caption class="kr-text-secondary">
            {{ act.user?.name || 'Sistem' }} • {{ new Date(act.created_at).toLocaleString('id-ID') }}
          </q-item-label>
        </q-item-section>
      </q-item>
    </q-list>
    <EmptyState v-else title="Belum ada aktivitas" />
  </q-card>
</template>

<script setup>
import EmptyState from 'src/components/shared/EmptyState.vue'

defineProps({
  activities: { type: Array, default: () => [] }
})
</script>
