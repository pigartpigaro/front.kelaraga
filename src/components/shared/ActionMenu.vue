<template>
  <q-btn
    v-if="visibleItems.length"
    flat
    round
    dense
    :size="size"
    icon="more_vert"
    color="grey-8"
    aria-label="Aksi"
    @click.stop
  >
    <q-menu auto-close>
      <q-list dense style="min-width: 170px">
        <template v-for="(item, idx) in visibleItems" :key="item.key || item.label || idx">
          <q-separator v-if="item.separator" />
          <q-item
            v-else
            clickable
            :disable="Boolean(item.disable)"
            @click="item.action?.()"
          >
            <q-item-section v-if="item.icon" avatar style="min-width: 30px; padding-right: 8px">
              <q-icon :name="item.icon" size="xs" :color="item.color || 'grey-8'" />
            </q-item-section>
            <q-item-section :class="item.color === 'negative' ? 'text-negative' : ''">
              {{ item.label }}
            </q-item-section>
          </q-item>
        </template>
      </q-list>
    </q-menu>
  </q-btn>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  size: {
    type: String,
    default: 'sm'
  }
})

const visibleItems = computed(() => {
  const filtered = props.items.filter((item) => item && item.show !== false)
  return filtered.filter((item, idx) => {
    if (!item.separator) return true
    if (idx === 0 || idx === filtered.length - 1) return false
    return !filtered[idx - 1]?.separator
  })
})
</script>
