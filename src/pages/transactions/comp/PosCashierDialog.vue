<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 920px; width: 96vw">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">Kasir &amp; Keranjang</div>
          <div class="text-caption kr-text-secondary">
            Pilih jenis item, cari produk atau layanan, lalu masukkan ke keranjang
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <q-form @submit.prevent="submit">
        <div class="kr-dialog-body">
          <div class="row q-col-gutter-md">
            <!-- Panel Kiri: Katalog Marketplace -->
            <div class="col-12 col-md-7">
              <div class="row q-col-gutter-sm q-mb-sm">
                <div v-if="!businessStore.selectedBranchId" class="col-12 col-sm-6">
                  <q-select
                    v-model="form.branch_id"
                    :options="branchOptions"
                    emit-value
                    map-options
                    label="Cabang *"
                    outlined
                    dense
                  />
                </div>
                <div :class="businessStore.selectedBranchId ? 'col-12' : 'col-12 col-sm-6'">
                  <q-select
                    v-model="form.customer_id"
                    :options="filteredCustomerOptions"
                    emit-value
                    map-options
                    use-input
                    input-debounce="150"
                    label="Pelanggan (wajib untuk paket membership)"
                    outlined
                    dense
                    clearable
                    @filter="filterCustomers"
                  />
                </div>
              </div>

              <q-tabs
                v-model="activeType"
                dense
                no-caps
                :mobile-arrows="false"
                align="justify"
                active-color="primary"
                indicator-color="secondary"
                class="q-mb-sm bg-grey-2 rounded-borders"
              >
                <q-tab name="service" icon="fitness_center" label="Layanan" />
                <q-tab name="package" icon="card_membership" label="Paket" />
                <q-tab name="product" icon="local_cafe" label="Makanan & Minuman" />
              </q-tabs>

              <q-input
                v-model="searchQuery"
                dense
                outlined
                clearable
                placeholder="Cari nama item..."
                class="q-mb-sm"
              >
                <template #prepend>
                  <q-icon name="search" />
                </template>
              </q-input>

              <div v-if="loadingCatalog" class="row justify-center q-py-xl">
                <q-spinner color="primary" size="32px" />
              </div>

              <div v-else-if="filteredCatalog.length === 0" class="kr-card-elevated q-pa-lg text-center kr-text-secondary">
                <q-icon name="inventory_2" size="36px" class="q-mb-xs" />
                <div class="text-body2">Item tidak ditemukan</div>
              </div>

              <div v-else class="kr-pos-catalog row q-col-gutter-sm">
                <div v-for="item in filteredCatalog" :key="`${item.item_type}-${item.id}`" class="col-12 col-sm-6">
                  <div class="kr-card-elevated q-pa-sm column justify-between full-height kr-pos-item">
                    <div>
                      <div class="row items-start justify-between no-wrap q-gutter-x-xs">
                        <div class="text-body2 text-weight-bold ellipsis-2-lines">{{ item.name }}</div>
                        <q-badge v-if="cartQty(item) > 0" color="secondary" text-color="dark" class="text-weight-bold">
                          {{ cartQty(item) }}x
                        </q-badge>
                      </div>
                      <div class="text-caption kr-text-secondary q-mt-xs">{{ item.subtitle }}</div>
                    </div>

                    <div class="row items-center justify-between q-mt-sm">
                      <span class="text-body2 text-weight-bold kr-accent-text">
                        Rp {{ Number(item.price).toLocaleString('id-ID') }}
                      </span>
                      <q-btn
                        size="sm"
                        color="primary"
                        text-color="white"
                        icon="add_shopping_cart"
                        label="Tambah"
                        dense
                        unelevated
                        class="q-px-sm"
                        :disable="isOutOfStock(item)"
                        @click="addToCart(item)"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Panel Kanan: Keranjang & Pembayaran -->
            <div class="col-12 col-md-5">
              <div class="kr-card-elevated q-pa-md column justify-between full-height">
                <div>
                  <div class="row items-center justify-between q-mb-sm">
                    <div class="row items-center q-gutter-xs">
                      <q-icon name="shopping_cart" size="20px" color="primary" />
                      <span class="text-subtitle1 text-weight-bold">Keranjang</span>
                      <q-badge v-if="totalQty > 0" color="primary" text-color="white">{{ totalQty }}</q-badge>
                    </div>
                    <q-btn
                      v-if="cart.length > 0"
                      flat
                      dense
                      size="sm"
                      color="negative"
                      label="Kosongkan"
                      @click="cart = []"
                    />
                  </div>

                  <q-separator class="q-mb-sm" />

                  <div v-if="cart.length === 0" class="text-center q-py-lg kr-text-secondary">
                    <q-icon name="remove_shopping_cart" size="36px" class="q-mb-xs" />
                    <div class="text-body2">Belum ada item di keranjang</div>
                  </div>

                  <div v-else class="kr-pos-cart q-gutter-y-sm q-mb-md">
                    <div
                      v-for="(entry, idx) in cart"
                      :key="`${entry.item_type}-${entry.id}`"
                      class="bg-white q-pa-sm rounded-borders"
                      style="border: 1px solid rgba(24, 26, 23, 0.08)"
                    >
                      <div class="row items-start justify-between no-wrap">
                        <div class="col">
                          <div class="text-body2 text-weight-medium">{{ entry.name }}</div>
                          <div class="text-caption kr-text-secondary">
                            {{ typeLabel(entry.item_type) }} &bull; Rp {{ Number(entry.price).toLocaleString('id-ID') }}
                          </div>
                        </div>
                        <q-btn flat round dense size="xs" icon="delete_outline" color="negative" @click="removeFromCart(idx)" />
                      </div>

                      <div class="row items-center justify-between q-mt-xs">
                        <div class="row items-center q-gutter-xs">
                          <q-btn outline round dense size="xs" icon="remove" color="dark" @click="decrementQty(idx)" />
                          <span class="text-body2 text-weight-bold q-px-xs">{{ entry.quantity }}</span>
                          <q-btn
                            outline
                            round
                            dense
                            size="xs"
                            icon="add"
                            color="dark"
                            :disable="entry.track_stock && entry.quantity >= entry.stock"
                            @click="incrementQty(idx)"
                          />
                        </div>
                        <span class="text-body2 text-weight-bold">
                          Rp {{ (entry.price * entry.quantity).toLocaleString('id-ID') }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="q-gutter-y-sm q-pt-sm" style="border-top: 1px solid rgba(24, 26, 23, 0.08)">
                  <div class="row q-col-gutter-sm">
                    <div class="col-6">
                      <CurrencyInput
                        v-model="form.discount_amount"
                        label="Diskon (Rp)"
                        outlined
                        dense
                        bg-color="white"
                      />
                    </div>
                    <div class="col-6">
                      <q-select
                        v-model="form.payment_method"
                        :options="payOptions"
                        emit-value
                        map-options
                        label="Metode Bayar"
                        outlined
                        dense
                        bg-color="white"
                      />
                    </div>
                  </div>

                  <div class="row items-center justify-between text-caption kr-text-secondary">
                    <span>Subtotal</span>
                    <span>Rp {{ subtotal.toLocaleString('id-ID') }}</span>
                  </div>
                  <div class="row items-center justify-between">
                    <span class="text-body2 text-weight-bold">Total Tagihan</span>
                    <span class="text-h6 text-weight-bold kr-accent-text">
                      Rp {{ computedTotal.toLocaleString('id-ID') }}
                    </span>
                  </div>

                  <div v-if="form.payment_method === 'cash'" class="q-gutter-y-xs q-pt-xs">
                    <CurrencyInput
                      v-model="form.cash_received"
                      label="Uang Diterima (Rp)"
                      outlined
                      dense
                      bg-color="white"
                      @update:model-value="cashTouched = true"
                    />
                    <div class="row q-gutter-xs">
                      <q-btn
                        outline
                        dense
                        no-caps
                        size="xs"
                        color="primary"
                        label="Uang Pas"
                        @click="setCashExact"
                      />
                      <q-btn
                        v-for="amt in [50000, 100000, 200000]"
                        :key="amt"
                        outline
                        dense
                        no-caps
                        size="xs"
                        color="grey-8"
                        :label="`${(amt / 1000)}rb`"
                        @click="setCashPreset(amt)"
                      />
                    </div>
                    <div class="row items-center justify-between q-pt-xs">
                      <span class="text-body2 text-weight-medium">
                        {{ cashInsufficient ? 'Kurang Bayar' : 'Kembalian' }}
                      </span>
                      <span
                        class="text-subtitle1 text-weight-bold"
                        :class="cashInsufficient ? 'text-negative' : 'text-positive'"
                      >
                        Rp {{ (cashInsufficient ? computedTotal - Number(form.cash_received || 0) : cashChange).toLocaleString('id-ID') }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat label="Batal" v-close-popup />
          <q-btn
            type="submit"
            color="primary"
            text-color="white"
            icon="check_circle"
            label="Bayar & Simpan"
            :disable="cart.length === 0 || cashInsufficient"
            :loading="saving"
          />
        </div>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref, reactive, computed, watch } from 'vue'
import { transactionService, customerService, serviceApi, packageService, productService } from 'src/services/api.service'
import { useBusinessStore } from 'src/stores/business'
import { label } from 'src/utils/labels'
import CurrencyInput from 'src/components/shared/CurrencyInput.vue'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'saved'])
const businessStore = useBusinessStore()

const saving = ref(false)
const loadingCatalog = ref(false)
const activeType = ref('service')
const searchQuery = ref('')

const payOptions = ['cash', 'qris', 'transfer', 'card', 'ewallet'].map((v) => ({ value: v, label: label(v) }))
const customers = ref([])
const customerFilter = ref('')
const services = ref([])
const packages = ref([])
const products = ref([])
const cart = ref([])

const form = reactive({
  branch_id: null,
  customer_id: null,
  discount_amount: 0,
  payment_method: 'cash',
  cash_received: 0
})
const cashTouched = ref(false)

const branchOptions = computed(() =>
  businessStore.availableBranches.map((b) => ({ label: b.name, value: b.id }))
)

const customerOptions = computed(() =>
  customers.value.map((c) => ({
    label: c.customer?.full_name || `Pelanggan #${c.customer_id}`,
    value: c.customer_id
  }))
)

const filteredCustomerOptions = computed(() => {
  const q = customerFilter.value.trim().toLowerCase()
  if (!q) return customerOptions.value
  return customerOptions.value.filter((opt) => opt.label.toLowerCase().includes(q))
})

function filterCustomers(val, update) {
  update(() => {
    customerFilter.value = val
  })
}

const catalogByType = computed(() => {
  if (activeType.value === 'service') {
    return services.value.map((s) => ({
      id: s.id,
      item_type: 'service',
      name: s.name,
      price: Number(s.price || 0),
      subtitle: s.sport?.name ? `${s.sport.name} • ${s.duration_minutes || 60} mnt` : `${s.duration_minutes || 60} mnt`,
      track_stock: false,
      stock: 0
    }))
  }
  if (activeType.value === 'package') {
    return packages.value.map((p) => ({
      id: p.id,
      item_type: 'package',
      name: p.name,
      price: Number(p.price || 0),
      subtitle:
        (p.sport?.name ? `${p.sport.name} • ` : '') +
        (p.validity_days ? `${p.validity_days} hari` : 'Tanpa batas hari') +
        (p.total_sessions ? ` • ${p.total_sessions} sesi` : ' • Unlimited sesi'),
      track_stock: false,
      stock: 0
    }))
  }
  return products.value.map((pr) => ({
    id: pr.id,
    item_type: 'product',
    name: pr.name,
    price: Number(pr.price || 0),
    subtitle: `${label(pr.category)} • ` + (pr.track_stock ? `Stok: ${pr.stock}` : 'Stok bebas'),
    track_stock: Boolean(pr.track_stock),
    stock: Number(pr.stock || 0)
  }))
})

const filteredCatalog = computed(() => {
  const q = (searchQuery.value || '').trim().toLowerCase()
  if (!q) return catalogByType.value
  return catalogByType.value.filter(
    (item) => item.name.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q)
  )
})

const totalQty = computed(() => cart.value.reduce((sum, item) => sum + item.quantity, 0))
const subtotal = computed(() => cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0))
const computedTotal = computed(() => Math.max(0, subtotal.value - Number(form.discount_amount || 0)))
const cashInsufficient = computed(
  () => form.payment_method === 'cash' && Number(form.cash_received || 0) < computedTotal.value
)
const cashChange = computed(() => Math.max(0, Number(form.cash_received || 0) - computedTotal.value))

watch(computedTotal, (nextTotal) => {
  if (!cashTouched.value) {
    form.cash_received = nextTotal
  }
})

function setCashExact() {
  cashTouched.value = false
  form.cash_received = computedTotal.value
}

function setCashPreset(amount) {
  cashTouched.value = true
  form.cash_received = amount
}

function typeLabel(type) {
  if (type === 'service') return 'Layanan'
  if (type === 'package') return 'Paket'
  return 'F&B'
}

function cartQty(item) {
  const found = cart.value.find((e) => e.item_type === item.item_type && e.id === item.id)
  return found ? found.quantity : 0
}

function isOutOfStock(item) {
  if (!item.track_stock) return false
  return item.stock <= 0 || cartQty(item) >= item.stock
}

function addToCart(item) {
  const existing = cart.value.find((e) => e.item_type === item.item_type && e.id === item.id)
  if (existing) {
    if (existing.track_stock && existing.quantity >= existing.stock) {
      notify.warning(`Stok ${item.name} tersisa ${existing.stock}.`)
      return
    }
    existing.quantity += 1
    return
  }
  cart.value.push({ ...item, quantity: 1 })
}

function incrementQty(idx) {
  const entry = cart.value[idx]
  if (entry.track_stock && entry.quantity >= entry.stock) return
  entry.quantity += 1
}

function decrementQty(idx) {
  if (cart.value[idx].quantity <= 1) {
    cart.value.splice(idx, 1)
    return
  }
  cart.value[idx].quantity -= 1
}

function removeFromCart(idx) {
  cart.value.splice(idx, 1)
}

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    cart.value = []
    searchQuery.value = ''
    activeType.value = 'service'
    form.branch_id = null
    form.customer_id = null
    form.discount_amount = 0
    form.payment_method = 'cash'
    form.cash_received = 0
    cashTouched.value = false

    loadingCatalog.value = true
    try {
      const [cRes, sRes, pRes, prRes] = await Promise.all([
        customerService.list({ per_page: 200 }),
        serviceApi.list({ active_only: 1 }),
        packageService.list({ active_only: 1 }),
        productService.list({ active_only: 1 })
      ])
      customers.value = cRes.data.data.data || []
      services.value = sRes.data.data || []
      packages.value = pRes.data.data || []
      products.value = prRes.data.data || []
    } catch (err) {
      notify.error(err)
    } finally {
      loadingCatalog.value = false
    }
  }
)

async function submit() {
  const branchId = businessStore.selectedBranchId || form.branch_id
  if (!branchId) {
    notify.warning('Pilih cabang terlebih dahulu.')
    return
  }
  if (cart.value.length === 0) {
    notify.warning('Keranjang masih kosong.')
    return
  }
  const hasPackage = cart.value.some((item) => item.item_type === 'package')
  if (hasPackage && !form.customer_id) {
    notify.warning('Pilih pelanggan terlebih dahulu untuk pembelian paket membership.')
    return
  }
  if (cashInsufficient.value) {
    notify.warning('Uang tunai yang diterima kurang dari total tagihan.')
    return
  }

  saving.value = true
  try {
    const { data } = await transactionService.create({
      branch_id: branchId,
      customer_id: form.customer_id,
      discount_amount: Number(form.discount_amount || 0),
      items: cart.value.map((entry) => ({
        item_type: entry.item_type,
        service_id: entry.item_type === 'service' ? entry.id : null,
        package_id: entry.item_type === 'package' ? entry.id : null,
        product_id: entry.item_type === 'product' ? entry.id : null,
        quantity: entry.quantity
      })),
      payments: [{ payment_method: form.payment_method, amount: computedTotal.value }]
    })
    const createdTrx = {
      ...data.data,
      _cash_received: form.payment_method === 'cash' ? Number(form.cash_received || 0) : null,
      _change_amount: form.payment_method === 'cash' ? cashChange.value : null
    }
    notify.success('Transaksi berhasil disimpan.')
    emit('saved', createdTrx)
    emit('update:modelValue', false)
  } catch (err) {
    notify.error(err)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.kr-pos-catalog {
  max-height: 360px;
  overflow-y: auto;
  padding-right: 4px;
}

.kr-pos-cart {
  max-height: 240px;
  overflow-y: auto;
  padding-right: 4px;
}

.kr-pos-item {
  border: 1px solid rgba(24, 26, 23, 0.08);
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.kr-pos-item:hover {
  border-color: var(--q-primary);
}
</style>
