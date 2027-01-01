<template>
  <q-page class="q-pa-md q-pa-md-lg">
    <div class="q-mb-md">
      <div class="text-h5 text-weight-bold">Langganan &amp; Pembayaran</div>
      <div class="text-body2 kr-text-secondary">
        Informasi masa aktif, pilihan paket langganan UDEV, dan pembayaran {{ scopeLabel }}.
      </div>
    </div>

    <div class="row q-col-gutter-md">
      <!-- Status Masa Aktif -->
      <div class="col-12 col-md-5">
        <q-card flat class="kr-card q-pa-md q-pa-lg-md full-height column justify-between">
          <div>
            <div class="row items-center justify-between q-col-gutter-sm q-mb-md">
              <div class="row items-center q-gutter-x-sm">
                <q-avatar
                  size="42px"
                  :color="statusVisual.avatarColor"
                  :text-color="statusVisual.textColor"
                >
                  <q-icon :name="statusVisual.icon" size="22px" />
                </q-avatar>
                <div>
                  <div class="text-subtitle1 text-weight-bold">{{ statusVisual.title }}</div>
                  <div class="text-caption kr-text-secondary">{{ scopeLabel }}</div>
                </div>
              </div>

              <q-badge
                :color="statusVisual.badgeColor"
                :text-color="statusVisual.badgeTextColor"
                class="q-px-sm q-py-xs text-weight-bold"
                rounded
              >
                {{ statusVisual.badge }}
              </q-badge>
            </div>

            <q-banner
              v-if="!businessStore.isCurrentBusinessAccessible"
              rounded
              class="bg-red-1 text-red-10 q-mb-md"
            >
              <template #avatar>
                <q-icon name="lock" color="negative" />
              </template>
              <div class="text-weight-medium">Akses menu operasional saat ini dikunci.</div>
              <div class="text-caption q-mt-xs">
                Masa aktif usaha Anda telah berakhir. Pilih paket langganan di samping untuk mengaktifkan kembali seluruh menu secara otomatis.
              </div>
            </q-banner>

            <q-banner
              v-else-if="businessStore.showTrialWarningBanner"
              rounded
              class="bg-amber-1 text-amber-10 q-mb-md"
            >
              <template #avatar>
                <q-icon name="schedule" color="warning" />
              </template>
              <div class="text-weight-medium">
                Masa trial tersisa {{ remainingDays }} hari lagi.
              </div>
              <div class="text-caption q-mt-xs">
                Perpanjang sekarang — sisa masa aktif Anda tetap ditambahkan otomatis saat pembayaran berhasil.
              </div>
            </q-banner>

            <div class="row q-col-gutter-sm q-mt-xs">
              <div class="col-12 col-sm-6">
                <div class="q-pa-sm rounded-borders" style="background: var(--kr-field)">
                  <div class="text-caption kr-text-secondary">Status Langganan</div>
                  <div class="text-body1 text-weight-bold q-mt-xs">{{ statusLabel }}</div>
                </div>
              </div>
              <div class="col-12 col-sm-6">
                <div class="q-pa-sm rounded-borders" style="background: var(--kr-field)">
                  <div class="text-caption kr-text-secondary">
                    {{ isTrial ? 'Masa Trial Berakhir' : 'Masa Aktif Berakhir' }}
                  </div>
                  <div class="text-body1 text-weight-bold q-mt-xs">
                    {{ formattedExpiresAt }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="row justify-end q-mt-md">
            <q-btn
              outline
              no-caps
              color="dark"
              icon="refresh"
              label="Muat Ulang Status"
              :loading="refreshing"
              @click="refreshStatus"
            />
          </div>
        </q-card>
      </div>

      <!-- Paket Langganan & Pembayaran UDEV -->
      <div class="col-12 col-md-7">
        <q-card flat class="kr-card q-pa-md q-pa-lg-md">
          <div class="row items-center justify-between q-mb-sm">
            <div>
              <div class="text-subtitle1 text-weight-bold">Paket Langganan UDEV</div>
              <div class="text-caption kr-text-secondary">
                Pilih paket dan durasi. Sisa masa aktif yang ada otomatis ditambahkan saat pembayaran lunas.
              </div>
            </div>
            <q-btn
              flat
              round
              dense
              icon="refresh"
              color="dark"
              :loading="loadingPlans"
              @click="loadPlans"
            >
              <q-tooltip>Muat ulang paket</q-tooltip>
            </q-btn>
          </div>

          <!-- Loading Plans -->
          <div v-if="loadingPlans" class="q-pa-lg text-center">
            <q-spinner-dots color="primary" size="36px" />
            <div class="text-caption kr-text-secondary q-mt-sm">Memuat katalog paket dari UDEV...</div>
          </div>

          <!-- Empty / Error Plans -->
          <div v-else-if="plans.length === 0" class="q-pa-md text-center rounded-borders" style="background: var(--kr-field)">
            <q-icon name="inventory_2" size="36px" color="grey-6" />
            <div class="text-body2 text-weight-medium q-mt-xs">Belum ada paket langganan tersedia</div>
            <div class="text-caption kr-text-secondary q-mt-xs">{{ plansError || 'Periksa konfigurasi paket pada UDEV Billing.' }}</div>
          </div>

          <template v-else>
            <!-- Daftar Kartu Paket -->
            <div class="row q-col-gutter-sm q-mb-md">
              <div v-for="plan in plans" :key="plan.code" class="col-12 col-sm-6">
                <div
                  class="kr-plan-card q-pa-md rounded-borders cursor-pointer"
                  :class="{ 'kr-plan-card--active': selectedPlanCode === plan.code }"
                  @click="selectPlan(plan.code)"
                >
                  <div class="row items-center justify-between no-wrap q-gutter-xs">
                    <div class="text-subtitle2 text-weight-bold ellipsis">{{ plan.name }}</div>
                    <q-icon
                      :name="selectedPlanCode === plan.code ? 'check_circle' : 'radio_button_unchecked'"
                      :color="selectedPlanCode === plan.code ? 'dark' : 'grey-5'"
                      size="20px"
                    />
                  </div>
                  <div class="text-h6 text-weight-bolder q-mt-xs">
                    {{ formatRupiah(plan.price) }}
                    <span class="text-caption text-weight-regular kr-text-secondary">
                      / {{ plan.duration_days }} hari
                    </span>
                  </div>
                  <div v-if="plan.description" class="text-caption kr-text-secondary q-mt-xs">
                    {{ plan.description }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Pilih Durasi Periode -->
            <div class="q-mb-md">
              <div class="text-caption text-weight-bold kr-text-secondary q-mb-xs">DURASI PERPANJANGAN</div>
              <div class="row q-gutter-xs">
                <q-btn
                  v-for="p in periodOptions"
                  :key="p"
                  :unelevated="periodCount === p"
                  :outline="periodCount !== p"
                  no-caps
                  dense
                  size="sm"
                  :color="periodCount === p ? 'dark' : 'grey-7'"
                  class="q-px-md"
                  :label="`${p} Periode (${p * selectedPlanDuration} hari)`"
                  @click="changePeriod(p)"
                />
              </div>
            </div>

            <!-- Ringkasan Harga (Preview dari UDEV) -->
            <div class="q-pa-sm rounded-borders q-mb-md" style="background: var(--kr-field)">
              <div v-if="loadingPreview" class="row items-center q-gutter-x-sm q-pa-xs">
                <q-spinner-dots color="primary" size="22px" />
                <span class="text-caption kr-text-secondary">Menghitung rincian tagihan...</span>
              </div>
              <template v-else-if="previewData">
                <div class="row items-center justify-between text-caption q-mb-xs">
                  <span class="kr-text-secondary">Paket ({{ previewData.plan?.duration_days }} hari)</span>
                  <span>{{ formatRupiah(previewData.pricing?.normal_price) }}</span>
                </div>
                <div
                  v-if="Number(previewData.pricing?.discount_amount || 0) > 0"
                  class="row items-center justify-between text-caption text-positive q-mb-xs"
                >
                  <span>Diskon Referral ({{ previewData.pricing?.referral_code }})</span>
                  <span>- {{ formatRupiah(previewData.pricing?.discount_amount) }}</span>
                </div>
                <q-separator class="q-my-xs" />
                <div class="row items-center justify-between">
                  <span class="text-body2 text-weight-bold">Total Pembayaran</span>
                  <span class="text-subtitle1 text-weight-bolder">
                    {{ formatRupiah(previewData.pricing?.final_price) }}
                  </span>
                </div>
              </template>
              <div v-else-if="previewError" class="text-caption text-negative">
                {{ previewError }}
              </div>
            </div>

            <!-- Metode Pembayaran -->
            <div v-if="paymentMethodOptions.length > 0" class="q-mb-md">
              <div class="text-caption text-weight-bold kr-text-secondary q-mb-xs">METODE PEMBAYARAN</div>
              <q-select
                v-model="selectedPaymentMethodKey"
                :options="paymentMethodOptions"
                emit-value
                map-options
                outlined
                dense
              >
                <template #option="scope">
                  <q-item v-bind="scope.itemProps">
                    <q-item-section avatar>
                      <q-icon :name="scope.opt.icon" color="dark" />
                    </q-item-section>
                    <q-item-section>
                      <q-item-label>{{ scope.opt.label }}</q-item-label>
                      <q-item-label caption>{{ scope.opt.caption }}</q-item-label>
                    </q-item-section>
                  </q-item>
                </template>
              </q-select>
            </div>

            <q-btn
              unelevated
              no-caps
              color="dark"
              icon="payments"
              label="Bayar Sekarang"
              class="full-width text-weight-bold"
              style="height: 44px"
              :loading="checkingOut"
              :disable="!selectedPlanCode || loadingPreview || !businessStore.selectedBusinessId"
              @click="handleCheckout"
            />
          </template>
        </q-card>
      </div>

      <!-- Status Per Cabang -->
      <div v-if="branches.length" class="col-12 col-md-5">
        <q-card flat class="kr-card q-pa-md">
          <div class="text-subtitle1 text-weight-bold q-mb-sm">Status Langganan Per Cabang</div>
          <q-list bordered separator class="rounded-borders">
            <q-item v-for="br in branches" :key="br.id">
              <q-item-section>
                <q-item-label class="text-weight-bold">{{ br.name }} ({{ br.code }})</q-item-label>
                <q-item-label caption class="kr-text-secondary">
                  <span v-if="br.subscription_status === 'trial'">
                    Trial • Sisa {{ br.trial_days_remaining }} hari
                    <span v-if="br.trial_ends_at"> (s/d {{ formatDate(br.trial_ends_at) }})</span>
                  </span>
                  <span v-else-if="br.subscription_status === 'active' && br.is_active">
                    Langganan Aktif
                    <span v-if="br.trial_ends_at"> (s/d {{ formatDate(br.trial_ends_at) }})</span>
                  </span>
                  <span v-else>
                    Berakhir / Nonaktif
                  </span>
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-badge :color="branchBadgeColor(br)">
                  {{ branchBadgeLabel(br) }}
                </q-badge>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>

      <!-- Riwayat Tagihan UDEV -->
      <div class="col-12 col-md-7">
        <q-card flat class="kr-card q-pa-md">
          <div class="row items-center justify-between q-mb-sm">
            <div class="text-subtitle1 text-weight-bold">Riwayat Tagihan</div>
            <q-btn
              flat
              round
              dense
              icon="refresh"
              color="dark"
              :loading="loadingTransactions"
              @click="loadTransactions"
            />
          </div>

          <div v-if="loadingTransactions" class="q-pa-md text-center">
            <q-spinner-dots color="primary" size="30px" />
          </div>
          <div v-else-if="transactions.length === 0" class="text-caption kr-text-secondary q-pa-sm">
            Belum ada riwayat tagihan langganan.
          </div>
          <q-list v-else bordered separator class="rounded-borders">
            <q-item v-for="trx in transactions" :key="trx.invoice_number">
              <q-item-section>
                <q-item-label class="text-weight-bold">{{ trx.invoice_number }}</q-item-label>
                <q-item-label caption class="kr-text-secondary">
                  {{ trx.plan?.name || 'Paket Langganan' }}
                  <span v-if="trx.plan?.duration_days">({{ trx.plan.duration_days }} hari)</span>
                  · {{ formatRupiah(trx.pricing?.final_price ?? trx.amount) }}
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <div class="row items-center q-gutter-xs">
                  <q-badge :color="invoiceStatusColor(trx.status)">
                    {{ invoiceStatusLabel(trx.status) }}
                  </q-badge>
                  <q-btn
                    v-if="trx.status === 'pending'"
                    outline
                    dense
                    no-caps
                    size="sm"
                    color="dark"
                    label="Cek / Bayar"
                    @click="openExistingInvoice(trx.invoice_number)"
                  />
                </div>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>
    </div>

    <!-- Dialog Instruksi Pembayaran -->
    <q-dialog v-model="payDialog.open" persistent>
      <q-card class="kr-card" style="width: 100%; max-width: 460px">
        <q-card-section class="row items-center justify-between q-pb-sm">
          <div>
            <div class="text-subtitle1 text-weight-bold">Pembayaran Langganan</div>
            <div class="text-caption kr-text-secondary">{{ payDialog.invoice?.invoice_number }}</div>
          </div>
          <q-btn flat round dense icon="close" @click="closePayDialog" />
        </q-card-section>

        <q-card-section v-if="payDialog.invoice" class="q-gutter-y-md">
          <!-- Status Lunas -->
          <div v-if="payDialog.invoice.status === 'paid'" class="text-center q-pa-md">
            <q-avatar size="64px" color="green-1" text-color="positive">
              <q-icon name="verified" size="38px" />
            </q-avatar>
            <div class="text-h6 text-weight-bold text-positive q-mt-md">Pembayaran Berhasil!</div>
            <div class="text-body2 kr-text-secondary q-mt-xs">
              Masa aktif usaha Anda telah ditambahkan {{ payDialog.invoice.plan?.duration_days || 30 }} hari.
            </div>
            <q-btn
              unelevated
              no-caps
              color="dark"
              label="Selesai"
              class="q-mt-md full-width"
              @click="closePayDialog"
            />
          </div>

          <!-- Status Pending / Instruksi Bayar -->
          <template v-else>
            <div class="q-pa-sm rounded-borders" style="background: var(--kr-field)">
              <div class="row items-center justify-between text-caption">
                <span class="kr-text-secondary">Paket</span>
                <span class="text-weight-medium">
                  {{ payDialog.invoice.plan?.name }} ({{ payDialog.invoice.plan?.duration_days }} hari)
                </span>
              </div>
              <div class="row items-center justify-between q-mt-xs">
                <span class="text-body2 text-weight-bold">Total Tagihan</span>
                <span class="text-subtitle1 text-weight-bolder">
                  {{ formatRupiah(payDialog.invoice.pricing?.final_price ?? payDialog.invoice.payment?.amount) }}
                </span>
              </div>
              <div
                v-if="payDialog.invoice.payment?.checkout_expires_at || payDialog.invoice.due_at"
                class="row items-center justify-between text-caption q-mt-xs"
              >
                <span class="kr-text-secondary">Batas Waktu</span>
                <span>{{ formatDate(payDialog.invoice.payment?.checkout_expires_at || payDialog.invoice.due_at) }}</span>
              </div>
            </div>

            <!-- QRIS -->
            <div v-if="payDialog.qrDataUrl" class="column items-center q-pa-sm">
              <img
                :src="payDialog.qrDataUrl"
                alt="QRIS Pembayaran"
                style="width: 230px; height: 230px; border-radius: 12px; border: 1px solid var(--kr-border)"
              />
              <div class="text-caption kr-text-secondary text-center q-mt-sm">
                {{ payDialog.invoice.payment?.payment_instruction?.message || 'Pindai QRIS menggunakan aplikasi e-wallet atau mobile banking Anda.' }}
              </div>
            </div>

            <!-- Virtual Account -->
            <div
              v-else-if="payDialog.invoice.payment?.payment_code"
              class="q-pa-md rounded-borders text-center"
              style="background: var(--kr-field)"
            >
              <div class="text-caption kr-text-secondary">
                Virtual Account {{ (payDialog.invoice.payment?.bank || payDialog.invoice.payment?.payment_instruction?.bank || '').toUpperCase() }}
              </div>
              <div class="text-h6 text-weight-bolder q-my-xs" style="letter-spacing: 0.06em">
                {{ payDialog.invoice.payment.payment_code }}
              </div>
              <q-btn
                outline
                dense
                no-caps
                size="sm"
                color="dark"
                icon="content_copy"
                label="Salin Nomor VA"
                @click="copyText(payDialog.invoice.payment.payment_code)"
              />
              <div v-if="payDialog.invoice.payment?.payment_instruction?.message" class="text-caption kr-text-secondary q-mt-sm">
                {{ payDialog.invoice.payment.payment_instruction.message }}
              </div>
            </div>

            <!-- Checkout URL / E-Wallet -->
            <div v-if="payDialog.invoice.payment?.checkout_url" class="text-center">
              <q-btn
                unelevated
                no-caps
                color="primary"
                icon="open_in_new"
                label="Buka Halaman Pembayaran"
                class="full-width"
                @click="openCheckoutUrl(payDialog.invoice.payment.checkout_url)"
              />
            </div>

            <!-- Jika checkout belum siap / expired -->
            <div
              v-if="['expired', 'failed', 'cancelled'].includes(payDialog.invoice.payment?.status)"
              class="q-pa-sm rounded-borders bg-amber-1 text-amber-10 text-caption"
            >
              Sesi pembayaran sebelumnya sudah berakhir. Klik tombol di bawah untuk membuat kode bayar baru.
              <q-btn
                unelevated
                dense
                no-caps
                color="dark"
                label="Ulangi Pembayaran"
                class="q-mt-sm full-width"
                :loading="checkingOut"
                @click="retryCheckout(payDialog.invoice.invoice_number)"
              />
            </div>

            <div class="row items-center justify-between q-pt-xs">
              <span class="text-caption kr-text-secondary">
                Status diperiksa otomatis setiap 5 detik...
              </span>
              <q-btn
                outline
                dense
                no-caps
                color="dark"
                icon="refresh"
                label="Cek Status"
                :loading="payDialog.checking"
                @click="checkInvoiceStatus(true)"
              />
            </div>
          </template>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import QRCode from 'qrcode'
import { useAuthStore } from 'src/stores/auth'
import { useBusinessStore } from 'src/stores/business'
import { subscriptionBillingService } from 'src/services/api.service'
import { notify } from 'src/utils/notify'

const authStore = useAuthStore()
const businessStore = useBusinessStore()

const refreshing = ref(false)
const loadingPlans = ref(false)
const plansError = ref('')
const plans = ref([])
const selectedPlanCode = ref(null)
const periodCount = ref(1)
const periodOptions = [1, 3, 6, 12]

const loadingPreview = ref(false)
const previewError = ref('')
const previewData = ref(null)
const selectedPaymentMethodKey = ref('dana|qris')

const checkingOut = ref(false)
const loadingTransactions = ref(false)
const transactions = ref([])

const payDialog = reactive({
  open: false,
  checking: false,
  invoice: null,
  qrDataUrl: ''
})

let pollTimer = null

const currentBiz = computed(() => businessStore.currentBusiness)
const currentTarget = computed(() => businessStore.activeSubscriptionTarget)
const branches = computed(() => businessStore.availableBranches || [])
const businessName = computed(() => currentBiz.value?.business_name || 'Usaha Anda')
const scopeLabel = computed(() =>
  businessStore.currentBranch ? `${businessName.value} — ${businessStore.currentBranch.name}` : businessName.value
)
const isTrial = computed(() => currentTarget.value?.subscription_status === 'trial')

const remainingDays = computed(() => {
  const raw = currentTarget.value?.trial_ends_at
  if (raw) {
    const diffMs = new Date(raw).getTime() - Date.now()
    if (diffMs > 0) return Math.ceil(diffMs / 86400000)
    return 0
  }
  return businessStore.trialDaysRemaining
})

const statusLabel = computed(() => {
  const status = currentTarget.value?.subscription_status
  if (status === 'active') {
    return remainingDays.value > 0 ? `Aktif (${remainingDays.value} hari tersisa)` : 'Aktif'
  }
  if (status === 'expired') return 'Berakhir'
  return `Trial (${remainingDays.value} hari tersisa)`
})

const formattedExpiresAt = computed(() => {
  const raw = currentTarget.value?.trial_ends_at
  if (!raw) return businessStore.isCurrentBusinessAccessible ? 'Aktif' : '-'
  return formatDate(raw)
})

const selectedPlan = computed(() => plans.value.find((p) => p.code === selectedPlanCode.value) || null)
const selectedPlanDuration = computed(() => Number(selectedPlan.value?.duration_days || 30))

const paymentMethodOptions = computed(() => {
  const gateways = previewData.value?.available_gateways || []
  const providers = gateways.map((g) => String(g.provider || '').toLowerCase())
  const options = []

  // Default gateway aktif Kelaraga di UDEV menggunakan DANA
  if (providers.length === 0 || providers.includes('dana')) {
    options.push(
      { value: 'dana|qris', provider: 'dana', payment_method: 'qris', label: 'QRIS (DANA)', caption: 'Scan dengan DANA, GoPay, OVO, atau Mobile Banking', icon: 'qr_code_2' },
      { value: 'dana|dana_wallet', provider: 'dana', payment_method: 'dana_wallet', label: 'DANA E-Wallet', caption: 'Bayar langsung lewat aplikasi/web DANA', icon: 'account_balance_wallet' },
      { value: 'dana|va_bri', provider: 'dana', payment_method: 'va_bri', label: 'BRI Virtual Account (DANA)', caption: 'Transfer melalui Virtual Account BRI', icon: 'account_balance' },
      { value: 'dana|va_cimb', provider: 'dana', payment_method: 'va_cimb', label: 'CIMB Niaga VA (DANA)', caption: 'Transfer melalui Virtual Account CIMB Niaga', icon: 'account_balance' },
      { value: 'dana|va_btpn', provider: 'dana', payment_method: 'va_btpn', label: 'BTPN / Jenius VA (DANA)', caption: 'Transfer melalui Virtual Account BTPN', icon: 'account_balance' },
      { value: 'dana|va_pani', provider: 'dana', payment_method: 'va_pani', label: 'Panin Bank VA (DANA)', caption: 'Transfer melalui Virtual Account Panin Bank', icon: 'account_balance' }
    )
  }

  if (providers.includes('midtrans')) {
    options.push(
      { value: 'midtrans|qris', provider: 'midtrans', payment_method: 'qris', label: 'QRIS (Midtrans)', caption: 'Scan QRIS Nasional dari semua e-wallet & bank', icon: 'qr_code_2' },
      { value: 'midtrans|va_bca', provider: 'midtrans', payment_method: 'va_bca', label: 'BCA Virtual Account', caption: 'Transfer melalui m-BCA / KlikBCA / ATM BCA', icon: 'account_balance' },
      { value: 'midtrans|va_bni', provider: 'midtrans', payment_method: 'va_bni', label: 'BNI Virtual Account', caption: 'Transfer melalui BNI Mobile / ATM BNI', icon: 'account_balance' },
      { value: 'midtrans|va_bri', provider: 'midtrans', payment_method: 'va_bri', label: 'BRI Virtual Account', caption: 'Transfer melalui BRImo / ATM BRI', icon: 'account_balance' },
      { value: 'midtrans|va_mandiri', provider: 'midtrans', payment_method: 'va_mandiri', label: 'Mandiri Bill Payment', caption: 'Bayar melalui Livin by Mandiri', icon: 'account_balance' },
      { value: 'midtrans|va_permata', provider: 'midtrans', payment_method: 'va_permata', label: 'Permata Virtual Account', caption: 'Transfer melalui PermataMobile X', icon: 'account_balance' },
      { value: 'midtrans|gopay', provider: 'midtrans', payment_method: 'gopay', label: 'GoPay', caption: 'Bayar langsung lewat aplikasi Gojek / GoPay', icon: 'account_balance_wallet' }
    )
  }

  return options
})

const statusVisual = computed(() => {
  if (!businessStore.isCurrentBusinessAccessible) {
    return {
      title: 'Akses Usaha Terkunci',
      badge: 'Nonaktif / Berakhir',
      badgeColor: 'negative',
      badgeTextColor: 'white',
      avatarColor: 'red-1',
      textColor: 'negative',
      icon: 'lock'
    }
  }
  if (isTrial.value) {
    return {
      title: 'Masa Trial',
      badge: `${remainingDays.value} Hari Tersisa`,
      badgeColor: remainingDays.value <= 2 ? 'warning' : 'lime-4',
      badgeTextColor: 'dark',
      avatarColor: remainingDays.value <= 2 ? 'amber-1' : 'lime-2',
      textColor: 'dark',
      icon: 'hourglass_top'
    }
  }
  return {
    title: 'Langganan Aktif',
    badge: remainingDays.value > 0 ? `${remainingDays.value} Hari Tersisa` : 'Aktif',
    badgeColor: 'positive',
    badgeTextColor: 'white',
    avatarColor: 'green-1',
    textColor: 'positive',
    icon: 'verified'
  }
})

function formatRupiah(val) {
  return 'Rp ' + Number(val || 0).toLocaleString('id-ID')
}

function formatDate(raw) {
  if (!raw) return '-'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(raw))
}

function branchBadgeColor(br) {
  if (!br.is_active || !br.is_accessible) return 'negative'
  if (br.subscription_status === 'active') return 'positive'
  return 'warning'
}

function branchBadgeLabel(br) {
  if (!br.is_active || !br.is_accessible) return 'Nonaktif / Berakhir'
  if (br.subscription_status === 'active') return 'Aktif'
  return `Trial (${br.trial_days_remaining}h)`
}

function invoiceStatusColor(status) {
  if (status === 'paid') return 'positive'
  if (status === 'pending') return 'warning'
  return 'grey-7'
}

function invoiceStatusLabel(status) {
  if (status === 'paid') return 'Lunas'
  if (status === 'pending') return 'Menunggu'
  if (status === 'expired') return 'Kedaluwarsa'
  if (status === 'cancelled') return 'Dibatalkan'
  return status || '-'
}

async function loadPlans() {
  loadingPlans.value = true
  plansError.value = ''
  try {
    const { data } = await subscriptionBillingService.getPlans()
    plans.value = data.data || []
    if (plans.value.length > 0) {
      if (!selectedPlanCode.value || !plans.value.some((p) => p.code === selectedPlanCode.value)) {
        selectedPlanCode.value = plans.value[0].code
      }
      await loadPreview()
    }
  } catch (err) {
    plansError.value = err.response?.data?.message || 'Gagal memuat paket dari UDEV.'
  } finally {
    loadingPlans.value = false
  }
}

async function loadPreview() {
  if (!selectedPlanCode.value || !businessStore.selectedBusinessId) return
  loadingPreview.value = true
  previewError.value = ''
  try {
    const { data } = await subscriptionBillingService.preview({
      subscription_plan_code: selectedPlanCode.value,
      period_count: periodCount.value
    })
    previewData.value = data.data || null

    const opts = paymentMethodOptions.value
    if (opts.length > 0 && !opts.some((o) => o.value === selectedPaymentMethodKey.value)) {
      selectedPaymentMethodKey.value = opts[0].value
    }
  } catch (err) {
    previewData.value = null
    previewError.value = err.response?.data?.message || 'Gagal menghitung preview tagihan.'
  } finally {
    loadingPreview.value = false
  }
}

async function loadTransactions() {
  if (!businessStore.selectedBusinessId) return
  loadingTransactions.value = true
  try {
    const { data } = await subscriptionBillingService.getTransactions()
    transactions.value = data.data || []
  } catch {
    transactions.value = []
  } finally {
    loadingTransactions.value = false
  }
}

function selectPlan(code) {
  if (selectedPlanCode.value === code) return
  selectedPlanCode.value = code
  loadPreview()
}

function changePeriod(p) {
  if (periodCount.value === p) return
  periodCount.value = p
  loadPreview()
}

function parseSelectedMethod() {
  const found = paymentMethodOptions.value.find((o) => o.value === selectedPaymentMethodKey.value)
  if (!found) return {}
  return { provider: found.provider, payment_method: found.payment_method }
}

async function preparePaymentDialog(invoice) {
  payDialog.invoice = invoice
  payDialog.qrDataUrl = ''

  const qrContent = invoice?.payment?.qr_content || invoice?.payment?.payment_instruction?.qr_content
  if (qrContent) {
    try {
      payDialog.qrDataUrl = await QRCode.toDataURL(qrContent, { width: 260, margin: 2 })
    } catch {
      payDialog.qrDataUrl = ''
    }
  }

  payDialog.open = true
  startPolling()
}

async function handleCheckout() {
  if (!selectedPlanCode.value) return
  checkingOut.value = true
  try {
    const { provider, payment_method } = parseSelectedMethod()
    const { data } = await subscriptionBillingService.checkout({
      subscription_plan_code: selectedPlanCode.value,
      period_count: periodCount.value,
      provider,
      payment_method
    })
    await preparePaymentDialog(data.data)
    loadTransactions()
  } finally {
    checkingOut.value = false
  }
}

async function retryCheckout(invoiceNumber) {
  checkingOut.value = true
  try {
    const { provider, payment_method } = parseSelectedMethod()
    const { data } = await subscriptionBillingService.checkout({
      invoice_number: invoiceNumber,
      provider,
      payment_method
    })
    await preparePaymentDialog(data.data)
  } finally {
    checkingOut.value = false
  }
}

async function openExistingInvoice(invoiceNumber) {
  payDialog.checking = true
  try {
    const { data } = await subscriptionBillingService.getInvoice(invoiceNumber)
    const invoice = data.data?.invoice
    if (invoice) {
      await preparePaymentDialog(invoice)
      if (invoice.status === 'paid') {
        await onPaymentSucceeded(data.data?.applied)
      }
    }
  } finally {
    payDialog.checking = false
  }
}

async function checkInvoiceStatus(manual = false) {
  const invoiceNumber = payDialog.invoice?.invoice_number
  if (!invoiceNumber || payDialog.checking) return

  payDialog.checking = true
  try {
    const { data } = await subscriptionBillingService.getInvoice(invoiceNumber)
    const invoice = data.data?.invoice
    if (invoice) {
      payDialog.invoice = invoice
      const qrContent = invoice?.payment?.qr_content || invoice?.payment?.payment_instruction?.qr_content
      if (qrContent && !payDialog.qrDataUrl) {
        payDialog.qrDataUrl = await QRCode.toDataURL(qrContent, { width: 260, margin: 2 }).catch(() => '')
      }

      if (invoice.status === 'paid') {
        await onPaymentSucceeded(data.data?.applied)
      } else if (manual) {
        notify.info('Pembayaran masih menunggu konfirmasi.')
      }
    }
  } finally {
    payDialog.checking = false
  }
}

async function onPaymentSucceeded(applied) {
  stopPolling()
  await authStore.fetchMe()
  businessStore.initFromAuth()
  await loadTransactions()
  notify.success(
    applied
      ? 'Pembayaran berhasil! Masa aktif usaha telah ditambahkan.'
      : 'Pembayaran sudah lunas dan masa aktif usaha Anda sudah diperbarui.'
  )
}

function startPolling() {
  stopPolling()
  if (payDialog.invoice?.status !== 'pending') return
  pollTimer = window.setInterval(() => {
    if (payDialog.open && payDialog.invoice?.status === 'pending') {
      checkInvoiceStatus(false)
    } else {
      stopPolling()
    }
  }, 5000)
}

function stopPolling() {
  if (pollTimer) {
    window.clearInterval(pollTimer)
    pollTimer = null
  }
}

function closePayDialog() {
  stopPolling()
  payDialog.open = false
}

function openCheckoutUrl(url) {
  window.open(url, '_blank', 'noopener,noreferrer')
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(String(text))
    notify.success('Nomor Virtual Account berhasil disalin.')
  } catch {
    notify.warning('Gagal menyalin otomatis. Silakan salin manual.')
  }
}

async function refreshStatus() {
  refreshing.value = true
  try {
    await loadTransactions()
    await authStore.fetchMe()
    businessStore.initFromAuth()
    if (businessStore.isCurrentBusinessAccessible) {
      notify.success('Status usaha aktif. Seluruh menu sudah dapat digunakan.')
    } else {
      notify.warning('Usaha Anda masih belum aktif atau masa trial telah berakhir.')
    }
  } finally {
    refreshing.value = false
  }
}

onMounted(() => {
  loadPlans()
  loadTransactions()
})

onBeforeUnmount(() => {
  stopPolling()
})
</script>

<style scoped>
.kr-plan-card {
  border: 1.5px solid var(--kr-border);
  background: #ffffff;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.kr-plan-card--active {
  border-color: #181a17;
  background: rgba(184, 242, 0, 0.14);
}
</style>
