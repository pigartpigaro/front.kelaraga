<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-gutter-sm q-mb-md">
      <div class="text-h5 text-weight-bold">Kasir &amp; Transaksi</div>
      <div class="row q-gutter-sm">
        <q-btn v-if="tab === 'pos'" color="primary" text-color="white" icon="point_of_sale" label="Transaksi Baru" @click="posOpen = true" />
        <q-btn
          v-else-if="tab === 'expenses' && canManageExpenses"
          color="primary"
          text-color="white"
          icon="receipt_long"
          label="Catat Pengeluaran"
          @click="expenseOpen = true"
        />
      </div>
    </div>

    <q-tabs v-if="canViewExpenses" v-model="tab" dense align="left" active-color="primary" indicator-color="secondary" class="q-mb-md">
      <q-tab name="pos" icon="point_of_sale" label="Kasir & Penjualan" />
      <q-tab name="expenses" icon="payments" label="Pengeluaran Usaha" />
    </q-tabs>

    <q-tab-panels v-model="tab" animated class="bg-transparent">
      <q-tab-panel name="pos" class="q-pa-none">
        <q-table
          :rows="transactions"
          :columns="trxColumns"
          row-key="id"
          :loading="loading"
          flat
          class="kr-table"
          :grid="$q.screen.xs"
        >
          <template #body-cell-status="props">
            <q-td :props="props">
              <q-badge :color="props.value === 'paid' ? 'positive' : 'warning'">{{ $label(props.value) }}</q-badge>
            </q-td>
          </template>
          <template #body-cell-actions="props">
            <q-td :props="props">
              <q-btn size="sm" flat color="primary" icon="print" label="Cetak Struk" @click="printReceipt(props.row)" />
            </q-td>
          </template>
          <template #item="props">
            <MobileCardItem
              :title="props.row.invoice_number"
              :subtitle="`${props.row.customer?.full_name || 'Umum'} • ${props.row.branch?.name || '-'}`"
              :meta="`Rp ${Number(props.row.total_amount).toLocaleString('id-ID')}`"
              :badge="{ label: $label(props.row.status), color: props.row.status === 'paid' ? 'positive' : 'warning' }"
              @detail="openTrxDetail(props.row)"
            />
          </template>
        </q-table>
      </q-tab-panel>

      <q-tab-panel v-if="canViewExpenses" name="expenses" class="q-pa-none">
        <div class="kr-card-elevated q-pa-md row items-center justify-between q-mb-md">
          <span class="text-body2 text-weight-medium">Total Pengeluaran Tercatat</span>
          <span class="text-h6 text-weight-bold text-negative">
            Rp {{ totalExpenses.toLocaleString('id-ID') }}
          </span>
        </div>

        <q-table
          :rows="expenses"
          :columns="expenseColumns"
          row-key="id"
          :loading="loading"
          flat
          class="kr-table"
          :grid="$q.screen.xs"
        >
          <template #item="props">
            <MobileCardItem
              :title="props.row.title"
              :subtitle="`${String(props.row.expense_date).slice(0, 10)} • ${label(props.row.category)}`"
              :meta="`Rp ${Number(props.row.amount).toLocaleString('id-ID')}`"
              :badge="{ label: label(props.row.payment_method), color: 'primary' }"
              @detail="openExpDetail(props.row)"
            />
          </template>
        </q-table>
      </q-tab-panel>
    </q-tab-panels>

    <PosCashierDialog
      v-model="posOpen"
      :initial-customer-id="initialCustomerId"
      :initial-branch-id="initialBranchId"
      @saved="onPosSaved"
    />
    <ReceiptPreviewDialog v-model="receiptOpen" :transaction="receiptTrx" />
    <ExpenseDialog v-model="expenseOpen" @saved="loadAll" />
    <MobileRowDetailDialog
      v-model="detailOpen"
      :title="detailTitle"
      :subtitle="detailSubtitle"
      :fields="detailFields"
    >
      <template #actions>
        <q-btn
          v-if="detailTrx"
          color="primary"
          text-color="white"
          icon="print"
          label="Cetak Struk"
          @click="printReceipt(detailTrx)"
        />
      </template>
    </MobileRowDetailDialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { transactionService, expenseService } from 'src/services/api.service'
import { useBusinessStore } from 'src/stores/business'
import { label } from 'src/utils/labels'
import PosCashierDialog from './comp/PosCashierDialog.vue'
import ReceiptPreviewDialog from './comp/ReceiptPreviewDialog.vue'
import ExpenseDialog from './comp/ExpenseDialog.vue'
import MobileCardItem from 'src/components/shared/MobileCardItem.vue'
import MobileRowDetailDialog from 'src/components/shared/MobileRowDetailDialog.vue'

const route = useRoute()
const router = useRouter()
const businessStore = useBusinessStore()
const canViewExpenses = computed(() => businessStore.hasPermission('expenses.view'))
const canManageExpenses = computed(() => businessStore.hasPermission('expenses.manage'))
const tab = ref('pos')
const loading = ref(false)

const transactions = ref([])
const expenses = ref([])

const posOpen = ref(false)
const initialCustomerId = ref(null)
const initialBranchId = ref(null)
const receiptOpen = ref(false)
const receiptTrx = ref(null)
const expenseOpen = ref(false)
const detailOpen = ref(false)
const detailTitle = ref('')
const detailSubtitle = ref('')
const detailFields = ref([])
const detailTrx = ref(null)

function openTrxDetail(row) {
  detailTrx.value = row
  detailTitle.value = 'Rincian Transaksi'
  detailSubtitle.value = row.invoice_number
  detailFields.value = [
    { label: 'Invoice', value: row.invoice_number },
    { label: 'Pelanggan', value: row.customer?.full_name || 'Umum' },
    { label: 'Cabang', value: row.branch?.name || '-' },
    { label: 'Total', value: `Rp ${Number(row.total_amount).toLocaleString('id-ID')}` },
    { label: 'Dibayar', value: `Rp ${Number(row.paid_amount).toLocaleString('id-ID')}` },
    { label: 'Status', badge: { label: label(row.status), color: row.status === 'paid' ? 'positive' : 'warning' } }
  ]
  detailOpen.value = true
}

function openExpDetail(row) {
  detailTrx.value = null
  detailTitle.value = 'Rincian Pengeluaran'
  detailSubtitle.value = String(row.expense_date).slice(0, 10)
  detailFields.value = [
    { label: 'Tanggal', value: String(row.expense_date).slice(0, 10) },
    { label: 'Keterangan', value: row.title },
    { label: 'Kategori', value: label(row.category) },
    { label: 'Cabang', value: row.branch?.name || '-' },
    { label: 'Metode', value: label(row.payment_method) },
    { label: 'Nominal', value: `Rp ${Number(row.amount).toLocaleString('id-ID')}` }
  ]
  detailOpen.value = true
}

const totalExpenses = computed(() => expenses.value.reduce((acc, e) => acc + Number(e.amount || 0), 0))

const trxColumns = [
  { name: 'invoice_number', label: 'Invoice', field: 'invoice_number', align: 'left' },
  { name: 'customer', label: 'Pelanggan', field: (r) => r.customer?.full_name || 'Umum', align: 'left' },
  { name: 'branch', label: 'Cabang', field: (r) => r.branch?.name, align: 'left' },
  { name: 'total_amount', label: 'Total', field: (r) => 'Rp ' + Number(r.total_amount).toLocaleString('id-ID'), align: 'right' },
  { name: 'paid_amount', label: 'Dibayar', field: (r) => 'Rp ' + Number(r.paid_amount).toLocaleString('id-ID'), align: 'right' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'actions', label: 'Struk', field: 'id', align: 'center' }
]

const expenseColumns = [
  { name: 'expense_date', label: 'Tanggal', field: (r) => String(r.expense_date).slice(0, 10), align: 'left' },
  { name: 'title', label: 'Keterangan', field: 'title', align: 'left' },
  { name: 'category', label: 'Kategori', field: (r) => label(r.category), align: 'left' },
  { name: 'branch', label: 'Cabang', field: (r) => r.branch?.name, align: 'left' },
  { name: 'payment_method', label: 'Metode', field: (r) => label(r.payment_method), align: 'left' },
  { name: 'amount', label: 'Nominal', field: (r) => 'Rp ' + Number(r.amount).toLocaleString('id-ID'), align: 'right' }
]

async function loadAll() {
  loading.value = true
  try {
    const requests = [transactionService.list()]
    if (canViewExpenses.value) {
      requests.push(expenseService.list())
    }
    const [tRes, eRes] = await Promise.all(requests)
    transactions.value = tRes.data.data.data || []
    expenses.value = eRes ? eRes.data.data.data || [] : []
  } finally {
    loading.value = false
  }
}

async function onPosSaved(trx) {
  await loadAll()
  if (trx) {
    receiptTrx.value = trx
    receiptOpen.value = true
  }
}

function printReceipt(trx) {
  receiptTrx.value = trx
  receiptOpen.value = true
}

onMounted(async () => {
  if (route.query.open_pos === '1') {
    initialCustomerId.value = route.query.customer_id ? Number(route.query.customer_id) : null
    initialBranchId.value = route.query.branch_id ? Number(route.query.branch_id) : null
    posOpen.value = true
    router.replace({ path: '/admin/transactions' })
  }
  await loadAll()
})
</script>
