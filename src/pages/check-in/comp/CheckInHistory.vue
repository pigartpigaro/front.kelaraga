<template>
  <q-card class="kr-card q-pa-md">
    <div class="row items-center justify-between q-col-gutter-sm q-mb-md">
      <div class="row items-center q-gutter-x-sm">
        <div class="text-subtitle1 text-weight-bold">Riwayat Kedatangan</div>
        <q-badge v-if="total > 0" color="secondary" text-color="dark">{{ total }} data</q-badge>
      </div>
      <div class="row items-center q-gutter-xs">
        <q-input
          :model-value="search"
          outlined
          dense
          clearable
          debounce="350"
          placeholder="Cari nama pelanggan..."
          style="min-width: 200px"
          @update:model-value="$emit('search', $event || '')"
        >
          <template #prepend>
            <q-icon name="search" />
          </template>
        </q-input>
        <q-btn flat round dense icon="refresh" :loading="loading" @click="$emit('refresh')" />
      </div>
    </div>

    <div v-if="items.length" class="kr-checkin-scroll">
      <q-list separator>
        <q-item v-for="item in items" :key="item.id">
          <q-item-section>
            <q-item-label class="text-weight-medium">{{ item.customer?.full_name }}</q-item-label>
            <q-item-label caption class="kr-text-secondary">
              {{ item.branch?.name }} • {{ $label(item.check_in_method) }} •
              {{ new Date(item.checked_in_at).toLocaleString('id-ID') }}
              <span v-if="item.membership?.package?.name"> • Paket: {{ item.membership.package.name }}</span>
            </q-item-label>
          </q-item-section>
          <q-item-section side>
            <div class="row items-center q-gutter-xs">
              <q-badge :color="item.status === 'active' ? 'positive' : 'grey-7'">{{ $label(item.status) }}</q-badge>
              <ActionMenu
                v-if="item.status === 'active'"
                :items="[{ label: 'Catat Keluar', icon: 'logout', color: 'primary', action: () => $emit('checkout', item.id) }]"
              />
            </div>
          </q-item-section>
        </q-item>
      </q-list>
    </div>
    <EmptyState v-else title="Belum ada kedatangan" />

    <div v-if="lastPage > 1" class="row justify-center q-mt-md">
      <q-pagination
        :model-value="page"
        :max="lastPage"
        direction-links
        color="dark"
        @update:model-value="$emit('page-change', $event)"
      />
    </div>
  </q-card>
</template>

<script setup>
import EmptyState from 'src/components/shared/EmptyState.vue'
import ActionMenu from 'src/components/shared/ActionMenu.vue'

defineProps({
  items: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  search: { type: String, default: '' },
  page: { type: Number, default: 1 },
  lastPage: { type: Number, default: 1 },
  total: { type: Number, default: 0 }
})

defineEmits(['refresh', 'checkout', 'search', 'page-change'])
</script>

<style scoped>
.kr-checkin-scroll {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 4px;
}
</style>
