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

    <!-- Dialog Tagihan Reservasi Saat Scan Pengelola -->
    <q-dialog v-model="bookingDialog.open" persistent>
      <q-card class="kr-card" style="width: 95vw; max-width: 460px">
        <div class="kr-dialog-header">
          <div>
            <div class="text-h6 text-weight-bold">Tagihan Reservasi</div>
            <div class="text-caption kr-text-secondary">
              {{ bookingDialog.customer?.full_name }} • {{ bookingDialog.booking?.booking_code }}
            </div>
          </div>
          <q-btn flat round dense icon="close" :disable="bookingDialog.paying" @click="closeBookingDialog" />
        </div>

        <div class="kr-dialog-body q-gutter-y-md">
          <div class="kr-card-elevated q-pa-sm q-gutter-y-xs">
            <div
              v-for="(item, idx) in bookingDialog.booking?.items || []"
              :key="idx"
              class="row items-center justify-between text-body2"
            >
              <div>
                <div class="text-weight-medium">{{ item.service_name || 'Layanan' }}</div>
                <div v-if="item.resource_name" class="text-caption kr-text-secondary">
                  Fasilitas: {{ item.resource_name }}
                </div>
              </div>
              <div class="text-weight-bold">Rp {{ Number(item.subtotal || 0).toLocaleString('id-ID') }}</div>
            </div>
            <q-separator class="q-my-xs" />
            <div class="row items-center justify-between">
              <span class="text-body2 text-weight-bold">Total Tagihan</span>
              <span class="text-h6 text-weight-bold kr-accent-text">
                Rp {{ bookingTotal.toLocaleString('id-ID') }}
              </span>
            </div>
          </div>

          <q-select
            v-model="bookingDialog.payment_method"
            :options="payOptions"
            emit-value
            map-options
            label="Metode Bayar"
            outlined
            dense
          />

          <div v-if="bookingDialog.payment_method === 'cash'" class="q-gutter-y-xs">
            <CurrencyInput
              v-model="bookingDialog.cash_received"
              label="Uang Diterima (Rp)"
              outlined
              dense
            />
            <div class="row q-gutter-xs">
              <q-btn
                outline
                dense
                no-caps
                size="xs"
                color="primary"
                label="Uang Pas"
                @click="bookingDialog.cash_received = bookingTotal"
              />
              <q-btn
                v-for="amt in [50000, 100000, 200000]"
                :key="amt"
                outline
                dense
                no-caps
                size="xs"
                color="grey-8"
                :label="`${amt / 1000}rb`"
                @click="bookingDialog.cash_received = amt"
              />
            </div>
            <div class="row items-center justify-between q-pt-xs">
              <span class="text-body2 text-weight-medium">
                {{ cashInsufficient ? 'Kurang Bayar' : 'Kembalian' }}
              </span>
              <span class="text-subtitle1 text-weight-bold" :class="cashInsufficient ? 'text-negative' : 'text-positive'">
                Rp {{ (cashInsufficient ? bookingTotal - Number(bookingDialog.cash_received || 0) : cashChange).toLocaleString('id-ID') }}
              </span>
            </div>
          </div>

          <div v-if="bookingDialog.memberships.length > 0" class="q-gutter-y-xs">
            <q-separator class="q-my-xs" />
            <div class="text-caption text-weight-bold kr-text-secondary">
              Atau Potong dari Paket Membership Aktif:
            </div>
            <q-list bordered separator class="rounded-borders">
              <q-item
                v-for="m in bookingDialog.memberships"
                :key="m.id"
                clickable
                v-ripple
                :disable="bookingDialog.paying"
                @click="usePackageForBooking(m.id)"
              >
                <q-item-section>
                  <q-item-label class="text-weight-medium">{{ m.package_name }}</q-item-label>
                  <q-item-label caption class="kr-text-secondary">
                    {{ m.remaining_sessions !== null ? `Sisa ${m.remaining_sessions} sesi` : 'Sesi Unlimited' }}
                  </q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-badge color="primary" text-color="white">Pakai Paket</q-badge>
                </q-item-section>
              </q-item>
            </q-list>
          </div>
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat no-caps label="Batal" :disable="bookingDialog.paying" @click="closeBookingDialog" />
          <q-btn
            color="primary"
            text-color="white"
            no-caps
            icon="check_circle"
            label="Bayar & Catat Kedatangan"
            :disable="cashInsufficient"
            :loading="bookingDialog.paying"
            @click="payAndCheckIn"
          />
        </div>
      </q-card>
    </q-dialog>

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
import { useRouter } from 'vue-router'
import { checkInService, transactionService } from 'src/services/api.service'
import { useBusinessStore } from 'src/stores/business'
import { label } from 'src/utils/labels'
import QrScannerBox from 'src/components/shared/QrScannerBox.vue'
import CurrencyInput from 'src/components/shared/CurrencyInput.vue'

const emit = defineEmits(['checked-in'])
const router = useRouter()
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

const payOptions = ['cash', 'qris', 'transfer', 'card', 'ewallet'].map((v) => ({ value: v, label: label(v) }))
const bookingDialog = reactive({
  open: false,
  token: '',
  branchId: null,
  customer: null,
  booking: null,
  memberships: [],
  payment_method: 'cash',
  cash_received: 0,
  paying: false
})
const bookingTotal = computed(() => Number(bookingDialog.booking?.total_amount || 0))
const cashInsufficient = computed(
  () => bookingDialog.payment_method === 'cash' && Number(bookingDialog.cash_received || 0) < bookingTotal.value
)
const cashChange = computed(() => Math.max(0, Number(bookingDialog.cash_received || 0) - bookingTotal.value))

function closeBookingDialog() {
  bookingDialog.open = false
  bookingDialog.token = ''
  bookingDialog.branchId = null
  bookingDialog.customer = null
  bookingDialog.booking = null
  bookingDialog.memberships = []
  bookingDialog.payment_method = 'cash'
  bookingDialog.cash_received = 0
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
    if (res?.requires_booking_payment) {
      bookingDialog.token = payload.qr_token
      bookingDialog.branchId = payload.branch_id || res.branch?.id || null
      bookingDialog.customer = res.customer
      bookingDialog.booking = res.booking
      bookingDialog.memberships = res.memberships || []
      bookingDialog.payment_method = 'cash'
      bookingDialog.cash_received = 0
      bookingDialog.open = true
      return
    }
    if (res?.requires_membership_selection) {
      membershipDialog.token = payload.qr_token
      membershipDialog.customer = res.customer
      membershipDialog.memberships = res.memberships || []
      membershipDialog.open = true
      return
    }

    closeMembershipDialog()
    const pkgName = res?.membership?.package?.name
    emit('checked-in')

    if (!res?.membership_id && businessStore.hasPermission('transactions.create')) {
      notify.success('Kedatangan dicatat! Mengarahkan ke menu kasir...')
      router.push({
        path: '/admin/transactions',
        query: {
          open_pos: '1',
          customer_id: res?.customer_id ? String(res.customer_id) : undefined,
          branch_id: res?.branch_id ? String(res.branch_id) : undefined
        }
      })
      return
    }

    notify.success(pkgName ? `Check-in dicatat (Paket: ${pkgName}).` : 'Kedatangan pelanggan berhasil dicatat!')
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

async function payAndCheckIn() {
  if (!bookingDialog.booking || !bookingDialog.customer) return
  bookingDialog.paying = true
  try {
    await transactionService.create({
      branch_id: bookingDialog.branchId,
      customer_id: bookingDialog.customer.id,
      booking_id: bookingDialog.booking.id,
      items: (bookingDialog.booking.items || []).map((item) => ({
        item_type: 'service',
        service_id: item.service_id,
        quantity: item.quantity || 1
      })),
      payments: [{ payment_method: bookingDialog.payment_method, amount: bookingTotal.value }],
      notes: `Pembayaran reservasi ${bookingDialog.booking.booking_code}`
    })

    await checkInService.scanCustomer({
      qr_token: bookingDialog.token,
      branch_id: bookingDialog.branchId,
      skip_membership: true,
      notes: `Reservasi ${bookingDialog.booking.booking_code}`
    })

    closeBookingDialog()
    notify.success('Pembayaran lunas & kedatangan berhasil dicatat!')
    emit('checked-in')
  } catch (err) {
    notify.error(err, 'Gagal memproses pembayaran reservasi.')
  } finally {
    bookingDialog.paying = false
  }
}
async function usePackageForBooking(membershipId) {
  const payload = {
    qr_token: bookingDialog.token,
    branch_id: bookingDialog.branchId,
    membership_id: membershipId,
    notes: `Reservasi ${bookingDialog.booking?.booking_code || ''}`.trim()
  }
  closeBookingDialog()
  await submitScan(payload)
}
</script>
