<template>
  <q-page class="q-pa-md column items-center">
    <q-card class="kr-card q-pa-md q-pa-sm-lg" style="width: 100%; max-width: 460px">
      <div class="text-h6 text-weight-bold kr-accent-text q-mb-xs">Pindai QR Lokasi Arena</div>
      <div class="text-caption kr-text-secondary q-mb-md">
        Arahkan kamera ke QR Code yang terpasang di meja resepsionis/pintu masuk cabang untuk mencatat kedatangan Anda secara mandiri.
      </div>

      <QrScannerBox class="q-mb-md" @decoded="onQrDecoded" />

      <div v-if="loading" class="row items-center justify-center q-gutter-x-sm q-py-xs text-primary">
        <q-spinner size="18px" />
        <span class="text-caption text-weight-medium">Mencatat kedatangan...</span>
      </div>

      <q-banner v-if="lastResult" class="bg-positive text-white q-mt-md rounded-borders">
        Kedatangan berhasil dicatat di <strong>{{ lastResult.business?.name }} - {{ lastResult.branch?.name }}</strong>
        pada {{ new Date(lastResult.checked_in_at).toLocaleTimeString('id-ID') }}!
        <div v-if="lastResult.membership?.package?.name" class="text-caption q-mt-xs">
          Menggunakan paket: <strong>{{ lastResult.membership.package.name }}</strong>
          <span v-if="lastResult.membership.remaining_sessions !== null">
            (Sisa {{ lastResult.membership.remaining_sessions }} sesi)
          </span>
        </div>
      </q-banner>
    </q-card>

    <q-dialog v-model="membershipDialog.open" persistent>
      <q-card class="kr-card" style="width: 95vw; max-width: 440px">
        <div class="kr-dialog-header">
          <div>
            <div class="text-h6 text-weight-bold">Pilih Paket Membership</div>
            <div class="text-caption kr-text-secondary">
              {{ membershipDialog.business?.name }} • {{ membershipDialog.branch?.name }}
            </div>
          </div>
          <q-btn flat round dense icon="close" @click="closeMembershipDialog" />
        </div>

        <div class="kr-dialog-body q-gutter-y-sm">
          <div class="text-body2 kr-text-secondary">
            Pilih paket yang ingin digunakan untuk check-in ini, atau lanjutkan tanpa paket:
          </div>
          <q-list bordered separator class="rounded-borders">
            <q-item
              v-for="m in membershipDialog.memberships"
              :key="m.id"
              clickable
              v-ripple
              :disable="loading"
              @click="confirmMembership(m.id)"
            >
              <q-item-section>
                <q-item-label class="text-weight-bold">{{ m.package_name }}</q-item-label>
                <q-item-label caption class="kr-text-secondary">
                  {{ m.remaining_sessions !== null ? `Sisa ${m.remaining_sessions} sesi` : 'Sesi Unlimited' }}
                  <span v-if="m.ends_at"> • Berlaku s/d {{ formatDate(m.ends_at) }}</span>
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="chevron_right" color="primary" />
              </q-item-section>
            </q-item>
          </q-list>
        </div>

        <div class="kr-dialog-actions">
          <q-btn
            flat
            no-caps
            color="grey-8"
            label="Check-In Tanpa Paket"
            :disable="loading"
            @click="confirmWithoutMembership"
          />
          <q-btn flat no-caps label="Batal" :disable="loading" @click="closeMembershipDialog" />
        </div>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref, reactive } from 'vue'
import { customerPortalService } from 'src/services/api.service'
import QrScannerBox from 'src/components/shared/QrScannerBox.vue'

const loading = ref(false)
const lastResult = ref(null)
const membershipDialog = reactive({
  open: false,
  token: '',
  business: null,
  branch: null,
  memberships: []
})

function formatDate(iso) {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(iso))
}

function closeMembershipDialog() {
  membershipDialog.open = false
  membershipDialog.token = ''
  membershipDialog.business = null
  membershipDialog.branch = null
  membershipDialog.memberships = []
}

async function submitScan(payload) {
  loading.value = true
  try {
    const { data } = await customerPortalService.scanBranch(payload)
    const res = data.data
    if (res?.requires_membership_selection) {
      membershipDialog.token = payload.qr_token
      membershipDialog.business = res.business
      membershipDialog.branch = res.branch
      membershipDialog.memberships = res.memberships || []
      membershipDialog.open = true
      return
    }

    closeMembershipDialog()
    lastResult.value = res
    notify.success('Kedatangan Anda berhasil dicatat!')
  } catch (err) {
    notify.error(err, 'QR tidak valid.')
  } finally {
    loading.value = false
  }
}

async function onQrDecoded(token) {
  if (!token || loading.value) return
  await submitScan({
    qr_token: String(token).trim()
  })
}

async function confirmMembership(membershipId) {
  await submitScan({
    qr_token: membershipDialog.token,
    membership_id: membershipId
  })
}

async function confirmWithoutMembership() {
  await submitScan({
    qr_token: membershipDialog.token,
    skip_membership: true
  })
}
</script>
