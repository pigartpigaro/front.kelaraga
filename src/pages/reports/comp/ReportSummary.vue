<template>
  <div class="row q-col-gutter-md">
    <div class="col-6 col-md-3">
      <StatCard
        label="Pendapatan Bersih"
        :value="formatRp(summary.net_revenue)"
        :subtitle="`${summary.total_transactions} transaksi`"
        icon="payments"
      />
    </div>
    <div class="col-6 col-md-3">
      <StatCard
        label="Pengeluaran Usaha"
        :value="formatRp(summary.total_expenses)"
        subtitle="Biaya operasional"
        icon="receipt_long"
      />
    </div>
    <div class="col-6 col-md-3">
      <StatCard
        label="Laba Bersih"
        :value="formatRp(summary.net_profit)"
        subtitle="Pendapatan - Pengeluaran"
        icon="account_balance_wallet"
      />
    </div>
    <div class="col-6 col-md-3">
      <StatCard
        label="Kunjungan (Kedatangan)"
        :value="summary.total_visits"
        :subtitle="`Tanpa Kategori Olahraga: ${summary.unassigned_sport_visits}`"
        icon="login"
      />
    </div>
  </div>
</template>

<script setup>
import StatCard from 'src/components/shared/StatCard.vue'

defineProps({
  summary: { type: Object, required: true }
})

function formatRp(val) {
  return 'Rp ' + Number(val || 0).toLocaleString('id-ID')
}
</script>
