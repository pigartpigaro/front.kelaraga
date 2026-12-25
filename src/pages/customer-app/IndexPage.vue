<template>
  <q-page class="q-pa-md">
    <q-card class="kr-card q-pa-md q-pa-sm-lg column items-center text-center q-mb-md">
      <div class="text-subtitle1 text-weight-bold kr-accent-text">QR Code Pribadi Saya</div>
      <div class="text-caption kr-text-secondary q-mb-md" style="max-width: 320px">
        Tunjukkan QR ini ke petugas di arena olahraga mana pun yang tergabung di Kelaraga.
      </div>

      <QrCodeDisplay v-if="qrToken" :value="qrToken" :size="$q.screen.xs ? 180 : 200" :label="customerName" />
      <q-spinner v-else color="primary" size="40px" />

      <q-btn
        outline
        color="primary"
        icon="refresh"
        label="Terbitkan Ulang QR"
        class="q-mt-md"
        :loading="regenerating"
        @click="regenerate"
      />
    </q-card>

    <q-card class="kr-card q-pa-md">
      <div class="text-subtitle1 text-weight-bold q-mb-sm">Arena yang Diikuti</div>
      <q-list v-if="joinedBusinesses.length" separator>
        <q-item v-for="b in joinedBusinesses" :key="b.business_id" class="q-px-none">
          <q-item-section>
            <q-item-label class="text-weight-medium">{{ b.business_name }}</q-item-label>
            <q-item-label caption class="kr-text-secondary">Kode Member: {{ b.member_code }}</q-item-label>
          </q-item-section>
          <q-item-section side>
            <q-badge color="positive">{{ $label(b.status) }}</q-badge>
          </q-item-section>
        </q-item>
      </q-list>
      <EmptyState v-else title="Belum bergabung dengan arena" description="Pindai QR lokasi atau buat reservasi untuk bergabung." />
    </q-card>
  </q-page>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref, computed, onMounted } from 'vue'
import { customerPortalService } from 'src/services/api.service'
import { useAuthStore } from 'src/stores/auth'
import QrCodeDisplay from 'src/components/shared/QrCodeDisplay.vue'
import EmptyState from 'src/components/shared/EmptyState.vue'

const authStore = useAuthStore()
const qrToken = ref('')
const customerName = ref('')
const regenerating = ref(false)

const joinedBusinesses = computed(() => authStore.customerBusinesses)

async function loadQr() {
  const { data } = await customerPortalService.getMyQr()
  qrToken.value = data.data.qr?.token || ''
  customerName.value = data.data.customer?.full_name || authStore.user?.name || ''
}

async function regenerate() {
  regenerating.value = true
  try {
    const { data } = await customerPortalService.regenerateQr()
    qrToken.value = data.data.token
    notify.success('QR Code pribadi berhasil diperbarui.')
  } finally {
    regenerating.value = false
  }
}

onMounted(async () => {
  await Promise.all([loadQr(), authStore.fetchMe()])
})
</script>
