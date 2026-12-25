<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 520px">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">{{ isEdit ? 'Edit Paket Membership' : 'Tambah Paket Membership' }}</div>
          <div class="text-caption kr-text-secondary">Master data paket berdasarkan masa aktif, sesi, atau kuota</div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <q-form @submit.prevent="submit">
        <div class="kr-dialog-body q-gutter-y-md">
          <q-select
            v-if="!businessStore.selectedBranchId"
            v-model="form.branch_id"
            :options="businessStore.availableBranches.map((b) => ({ label: b.name, value: b.id }))"
            emit-value
            map-options
            label="Cabang"
            outlined
            dense
            required
          />
          <q-select
            v-model="form.sport_id"
            :options="sportOptions"
            emit-value
            map-options
            label="Kategori Olahraga"
            outlined
            dense
            required
          />
          <q-input v-model="form.name" label="Nama Paket (misal: Gym Bulanan, 10 Sesi Padel)" outlined dense required />

          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-select
                v-model="form.package_type"
                :options="typeOptions"
                emit-value
                map-options
                label="Tipe Paket"
                outlined
                dense
              />
            </div>
            <div class="col-12 col-sm-6">
              <CurrencyInput v-model="form.price" label="Harga Total Paket (Rp)" outlined dense required />
            </div>
          </div>

          <div class="row q-col-gutter-sm">
            <div class="col-6">
              <q-input v-model.number="form.validity_days" type="number" min="1" label="Masa Aktif (hari)" outlined dense />
            </div>
            <div class="col-6">
              <q-input
                v-model.number="form.total_sessions"
                type="number"
                min="1"
                label="Jumlah Sesi (opsional)"
                outlined
                dense
              />
            </div>
          </div>

          <q-select
            v-model="form.service_ids"
            :options="services.map((s) => ({ label: `${s.name} (${s.sport?.name})`, value: s.id }))"
            emit-value
            map-options
            multiple
            use-chips
            label="Layanan yang Termasuk (opsional)"
            outlined
            dense
          />

          <q-input v-model="form.description" label="Deskripsi (opsional)" outlined dense type="textarea" rows="2" />

          <div class="kr-card-elevated q-pa-sm q-px-md row items-center justify-between">
            <div>
              <div class="text-body2 text-weight-medium">Status Paket</div>
              <div class="text-caption kr-text-secondary">
                {{ form.is_active ? 'Tampil di Kasir & aktivasi membership' : 'Disembunyikan / tidak aktif' }}
              </div>
            </div>
            <q-toggle v-model="form.is_active" color="positive" :label="form.is_active ? 'Aktif' : 'Nonaktif'" left-label />
          </div>
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat label="Batal" v-close-popup />
          <q-btn type="submit" color="primary" text-color="white" :label="isEdit ? 'Simpan Perubahan' : 'Simpan Paket'" :loading="saving" />
        </div>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { packageService, serviceApi, sportService } from 'src/services/api.service'
import { label } from 'src/utils/labels'
import { notify } from 'src/utils/notify'
import { useBusinessStore } from 'src/stores/business'
import CurrencyInput from 'src/components/shared/CurrencyInput.vue'

const props = defineProps({
  modelValue: Boolean,
  pkg: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])
const businessStore = useBusinessStore()
const saving = ref(false)
const services = ref([])
const sports = ref([])
const isEdit = computed(() => Boolean(props.pkg?.id))

const sportOptions = computed(() => {
  const bid = businessStore.selectedBranchId || form.branch_id
  return sports.value
    .filter((sp) => !bid || !sp.branch_id || Number(sp.branch_id) === Number(bid))
    .map((sp) => ({ label: sp.name, value: sp.id }))
})

const typeOptions = ['duration', 'session', 'quota', 'combo'].map((v) => ({ value: v, label: label(v) }))

const defaultForm = () => ({
  branch_id: businessStore.selectedBranchId || businessStore.availableBranches[0]?.id || null,
  sport_id: null,
  name: '',
  package_type: 'duration',
  price: 250000,
  validity_days: 30,
  total_sessions: null,
  service_ids: [],
  description: '',
  is_active: true
})

const form = reactive(defaultForm())

watch(
  () => [props.modelValue, props.pkg],
  async ([open]) => {
    if (!open) return
    if (props.pkg) {
      Object.assign(form, {
        branch_id: props.pkg.branch_id || businessStore.selectedBranchId || businessStore.availableBranches[0]?.id || null,
        sport_id: props.pkg.sport_id || null,
        name: props.pkg.name,
        package_type: props.pkg.package_type || 'duration',
        price: Number(props.pkg.price || 0),
        validity_days: props.pkg.validity_days || null,
        total_sessions: props.pkg.total_sessions || null,
        service_ids: (props.pkg.items || []).map((i) => i.service_id),
        description: props.pkg.description || '',
        is_active: props.pkg.is_active ?? true
      })
    } else {
      Object.assign(form, defaultForm())
    }
    const [svcRes, spRes] = await Promise.all([
      serviceApi.list({ active_only: 1 }),
      sportService.list({ active_only: 1 })
    ])
    services.value = svcRes.data.data || []
    sports.value = spRes.data.data || []
    if (!form.sport_id && sportOptions.value.length) {
      form.sport_id = sportOptions.value[0].value
    }
  }
)

async function submit() {
  saving.value = true
  const payload = {
    branch_id: businessStore.selectedBranchId || form.branch_id,
    sport_id: form.sport_id,
    name: form.name,
    package_type: form.package_type,
    price: form.price,
    validity_days: form.validity_days || null,
    total_sessions: form.total_sessions || null,
    description: form.description || null,
    is_active: form.is_active,
    items: (form.service_ids || []).map((id) => ({
      service_id: id,
      session_quota: form.total_sessions || null
    }))
  }
  try {
    if (isEdit.value) {
      await packageService.update(props.pkg.id, payload)
      notify.success('Paket berhasil diperbarui.')
    } else {
      await packageService.create(payload)
      notify.success('Paket berhasil ditambahkan.')
    }
    emit('update:modelValue', false)
    emit('saved')
  } finally {
    saving.value = false
  }
}
</script>
