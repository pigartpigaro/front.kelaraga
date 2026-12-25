<template>
  <q-card class="kr-card q-pa-md q-pa-sm-lg">
    <div class="text-subtitle1 text-weight-bold">Pindai QR Pelanggan</div>
    <div class="text-caption kr-text-secondary q-mt-xs q-mb-md">
      Buka kamera untuk memindai QR Code pribadi pelanggan. Kedatangan tercatat otomatis setelah QR terbaca.
    </div>

    <div class="q-gutter-y-md">
      <q-select
        v-if="!businessStore.selectedBranchId && branchOptions.length"
        v-model="branchId"
        :options="branchOptions"
        emit-value
        map-options
        label="Pilih Cabang"
        outlined
        dense
        required
      />

      <QrScannerBox @decoded="onQrDecoded" />

      <div v-if="submitting" class="row items-center justify-center q-gutter-x-sm q-py-xs text-primary">
        <q-spinner size="18px" />
        <span class="text-caption text-weight-medium">Mencatat kedatangan...</span>
      </div>
    </div>

    <q-dialog v-model="membershipDialog.open" persistent>
      <q-card class="kr-card" style="width: 95vw; max-width: 440px">
        <div class="kr-dialog-header">
          <div>
            <div class="text-h6 text-weight-bold">Pilih Paket Membership</div>
            <div class="text-caption kr-text-secondary">
              {{ membershipDialog.customer?.full_name }} • {{ membershipDialog.memberships.length }} paket aktif
            </div>
          </div>
          <q-btn flat round dense icon="close" @click="closeMembershipDialog" />
        </div>

        <div class="kr-dialog-body q-gutter-y-sm">
          <q-list bordered separator class="rounded-borders">
            <q-item
              v-for="m in membershipDialog.memberships"
              :key="m.id"
              clickable
              v-ripple
              :disable="submitting"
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
            :disable="submitting"
            @click="confirmWithoutMembership"
          />
          <q-btn flat no-caps label="Batal" :disable="submitting" @click="closeMembershipDialog" />
        </div>
      </q-card>
    </q-dialog>
  </q-card>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref, reactive, computed } from 'vue'
import { checkInService } from 'src/services/api.service'
import { useBusinessStore } from 'src/stores/business'
import QrScannerBox from 'src/components/shared/QrScannerBox.vue'

const emit = defineEmits(['checked-in'])
const businessStore = useBusinessStore()

const branchId = ref(null)
const submitting = ref(false)
const membershipDialog = reactive({
  open: false,
  token: '',
  customer: null,
  memberships: []
})

const branchOptions = computed(() =>
  businessStore.availableBranches.map((b) => ({ label: b.name, value: b.id }))
)

function formatDate(iso) {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(iso))
}

function closeMembershipDialog() {
  membershipDialog.open = false
  membershipDialog.token = ''
  membershipDialog.customer = null
  membershipDialog.memberships = []
}

async function submitScan(payload) {
  submitting.value = true
  try {
    const { data } = await checkInService.scanCustomer(payload)
    const res = data.data
    if (res?.requires_membership_selection) {
      membershipDialog.token = payload.qr_token
      membershipDialog.customer = res.customer
      membershipDialog.memberships = res.memberships || []
      membershipDialog.open = true
      return
    }

    closeMembershipDialog()
    const pkgName = res?.membership?.package?.name
    notify.success(pkgName ? `Check-in dicatat (Paket: ${pkgName}).` : 'Kedatangan pelanggan berhasil dicatat!')
    emit('checked-in')
  } catch (err) {
    notify.error(err, 'Gagal mencatat kedatangan.')
  } finally {
    submitting.value = false
  }
}

async function onQrDecoded(token) {
  if (!token || submitting.value) return
  await submitScan({
    qr_token: String(token).trim(),
    branch_id: businessStore.selectedBranchId || branchId.value
  })
}

async function confirmMembership(membershipId) {
  await submitScan({
    qr_token: membershipDialog.token,
    branch_id: businessStore.selectedBranchId || branchId.value,
    membership_id: membershipId
  })
}

async function confirmWithoutMembership() {
  await submitScan({
    qr_token: membershipDialog.token,
    branch_id: businessStore.selectedBranchId || branchId.value,
    skip_membership: true
  })
}
</script>
