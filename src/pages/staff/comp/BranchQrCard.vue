<template>
  <q-card class="kr-card q-pa-md column items-center relative-position">
    <ActionMenu
      v-if="editable && businessStore.hasPermission('branches.manage')"
      class="absolute-top-right q-ma-xs"
      :items="[{ label: 'Edit Cabang', icon: 'edit', color: 'primary', action: () => $emit('edit', branch) }]"
    />

    <div class="row items-center q-gutter-x-xs">
      <div class="text-subtitle1 text-weight-bold">{{ branch.name }}</div>
      <q-badge v-if="branch.is_active === false" color="negative">Nonaktif</q-badge>
    </div>
    <div class="text-caption kr-text-secondary q-mb-sm">{{ branch.code || '-' }} • {{ branch.city || '-' }}</div>

    <QrCodeDisplay
      v-if="branch.active_qr_code?.token"
      :value="branch.active_qr_code.token"
      :size="150"
      :label="branch.active_qr_code.label"
    />

    <q-btn
      v-if="businessStore.hasPermission('branches.manage')"
      size="sm"
      outline
      no-caps
      color="primary"
      icon="refresh"
      label="Rotasi QR Cabang"
      class="q-mt-sm"
      :loading="rotating"
      @click="rotate"
    />
  </q-card>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref } from 'vue'
import { businessService } from 'src/services/api.service'
import { useBusinessStore } from 'src/stores/business'
import QrCodeDisplay from 'src/components/shared/QrCodeDisplay.vue'
import ActionMenu from 'src/components/shared/ActionMenu.vue'

const props = defineProps({
  branch: { type: Object, required: true },
  editable: { type: Boolean, default: false }
})
const emit = defineEmits(['rotated', 'edit'])
const businessStore = useBusinessStore()
const rotating = ref(false)

async function rotate() {
  rotating.value = true
  try {
    await businessService.rotateBranchQr(props.branch.id)
    notify.success('QR Cabang berhasil dirotasi.')
    emit('rotated')
  } finally {
    rotating.value = false
  }
}
</script>
