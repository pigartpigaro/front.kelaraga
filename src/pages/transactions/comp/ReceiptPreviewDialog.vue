<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card class="kr-card" style="width: 95vw; max-width: 400px">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">Struk Transaksi</div>
          <div class="text-caption kr-text-secondary">
            {{ transaction?.invoice_number || 'Preview Struk' }}
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <div class="kr-dialog-body">
        <div v-if="transaction" class="kr-receipt-paper q-pa-md">
          <div v-if="headerLogo" class="text-center q-mb-xs">
            <img :src="headerLogo" alt="Logo" class="kr-receipt-logo" />
          </div>
          <div class="text-center text-weight-bold">{{ headerText }}</div>
          <div v-if="transaction.branch?.name" class="text-center text-caption">
            {{ transaction.branch.name }}
          </div>

          <div class="kr-receipt-divider" />

          <div class="kr-receipt-meta">
            <div>No: {{ transaction.invoice_number || '-' }}</div>
            <div>Tgl: {{ formattedDate }}</div>
            <div>Pelanggan: {{ transaction.customer?.full_name || 'Umum' }}</div>
          </div>

          <div class="kr-receipt-divider" />

          <div
            v-for="(item, idx) in transaction.items || []"
            :key="item.id || idx"
            class="row justify-between no-wrap q-my-xs"
          >
            <span class="col q-pr-sm">{{ item.item_name }} x{{ item.quantity }}</span>
            <span class="text-no-wrap">{{ formatRp(item.subtotal) }}</span>
          </div>

          <div class="kr-receipt-divider" />

          <div v-if="Number(transaction.discount_amount || 0) > 0" class="row justify-between q-my-xs">
            <span>Diskon</span>
            <span>-{{ formatRp(transaction.discount_amount) }}</span>
          </div>
          <div class="row justify-between text-weight-bold q-my-xs">
            <span>TOTAL</span>
            <span>Rp {{ formatRp(transaction.total_amount) }}</span>
          </div>
          <div class="row justify-between q-my-xs">
            <span>DIBAYAR</span>
            <span>Rp {{ formatRp(transaction.paid_amount) }}</span>
          </div>
          <div v-if="transaction._cash_received !== null && transaction._cash_received !== undefined" class="row justify-between q-my-xs">
            <span>TUNAI</span>
            <span>Rp {{ formatRp(transaction._cash_received) }}</span>
          </div>
          <div v-if="transaction._change_amount !== null && transaction._change_amount !== undefined" class="row justify-between q-my-xs">
            <span>KEMBALIAN</span>
            <span>Rp {{ formatRp(transaction._change_amount) }}</span>
          </div>

          <div class="kr-receipt-divider" />

          <div class="text-center kr-receipt-footer">{{ footerText }}</div>
        </div>
      </div>

      <div class="kr-dialog-actions">
        <q-btn flat no-caps label="Tutup" v-close-popup />
        <q-btn
          color="primary"
          text-color="white"
          no-caps
          icon="print"
          label="Cetak Struk"
          :loading="printing"
          @click="handlePrint"
        />
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref } from 'vue'
import { usePrinterStore } from 'src/stores/printer'
import { useBusinessStore } from 'src/stores/business'
import { notify } from 'src/utils/notify'

const props = defineProps({
  modelValue: Boolean,
  transaction: { type: Object, default: null }
})
defineEmits(['update:modelValue'])

const printerStore = usePrinterStore()
const businessStore = useBusinessStore()
const printing = ref(false)

const headerLogo = computed(() =>
  printerStore.useProfileLogo ? businessStore.currentBusiness?.logo_url || '' : ''
)
const headerText = computed(() => printerStore.headerText || 'KELARAGA ARENA')
const footerText = computed(() => printerStore.footerText || 'Terima kasih atas kunjungan Anda!')

const formattedDate = computed(() => {
  const raw = props.transaction?.created_at || Date.now()
  return new Date(raw).toLocaleString('id-ID')
})

function formatRp(val) {
  return Number(val || 0).toLocaleString('id-ID')
}

async function handlePrint() {
  if (!props.transaction) return
  printing.value = true
  try {
    await printerStore.printReceipt(props.transaction)
    notify.success('Struk dikirim ke printer / preview.')
  } catch (err) {
    notify.error(err, 'Gagal mencetak struk.')
  } finally {
    printing.value = false
  }
}
</script>

<style scoped>
.kr-receipt-paper {
  background: #fff;
  color: #111;
  border: 1px dashed rgba(24, 26, 23, 0.22);
  border-radius: 10px;
  font-family: 'Courier New', Courier, monospace;
  font-size: 12px;
  line-height: 1.45;
}

.kr-receipt-logo {
  max-width: 70%;
  max-height: 56px;
  object-fit: contain;
}

.kr-receipt-divider {
  border-top: 1px dashed rgba(24, 26, 23, 0.35);
  margin: 8px 0;
}

.kr-receipt-footer {
  white-space: pre-line;
}
</style>
