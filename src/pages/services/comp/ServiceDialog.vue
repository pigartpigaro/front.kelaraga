<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 500px">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">{{ isEdit ? 'Edit Layanan' : 'Tambah Layanan' }}</div>
          <div class="text-caption kr-text-secondary">
            {{ isEdit ? 'Perbarui detail layanan dan status aktifnya' : 'Hubungkan layanan dengan kategori olahraga' }}
          </div>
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
            :options="sports.map((s) => ({ label: s.name, value: s.id }))"
            emit-value
            map-options
            label="Kategori Olahraga"
            outlined
            dense
            required
          />
          <q-input v-model="form.name" label="Nama Layanan" outlined dense required />
          <q-select
            v-model="form.service_type"
            :options="serviceTypeOptions"
            emit-value
            map-options
            label="Tipe Layanan"
            outlined
            dense
          />
          <div class="row q-col-gutter-sm">
            <div class="col-6">
              <CurrencyInput v-model="form.price" label="Harga (Rp)" outlined dense required />
            </div>
            <div class="col-6">
              <q-input v-model.number="form.duration_minutes" type="number" min="1" label="Durasi (menit)" outlined dense required />
            </div>
          </div>
          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-checkbox v-model="form.requires_resource" dense label="Memerlukan Fasilitas" />
            </div>
            <div class="col-12 col-sm-6">
              <q-checkbox v-model="form.requires_booking" dense label="Memerlukan Reservasi" />
            </div>
          </div>

          <div class="kr-card-elevated q-pa-sm q-px-md row items-center justify-between">
            <div>
              <div class="text-body2 text-weight-medium">Status Layanan</div>
              <div class="text-caption kr-text-secondary">
                {{ form.is_active ? 'Tampil dan dapat dipilih pelanggan' : 'Disembunyikan / tidak aktif' }}
              </div>
            </div>
            <q-toggle v-model="form.is_active" color="positive" :label="form.is_active ? 'Aktif' : 'Nonaktif'" left-label />
          </div>
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat label="Batal" v-close-popup />
          <q-btn type="submit" color="primary" text-color="white" :label="isEdit ? 'Simpan Perubahan' : 'Simpan'" :loading="saving" />
        </div>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref, reactive, computed, watch } from 'vue'
import { serviceApi } from 'src/services/api.service'
import { label } from 'src/utils/labels'
import { useBusinessStore } from 'src/stores/business'
import CurrencyInput from 'src/components/shared/CurrencyInput.vue'

const props = defineProps({
  modelValue: Boolean,
  sports: { type: Array, default: () => [] },
  service: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])
const businessStore = useBusinessStore()
const saving = ref(false)
const isEdit = computed(() => Boolean(props.service?.id))

const serviceTypeOptions = ['regular', 'court_rental', 'class', 'personal_training', 'facility_rental'].map((v) => ({
  value: v,
  label: label(v)
}))

const defaultForm = () => ({
  branch_id: businessStore.selectedBranchId || businessStore.availableBranches[0]?.id || null,
  sport_id: null,
  name: '',
  service_type: 'regular',
  price: 50000,
  duration_minutes: 60,
  requires_resource: false,
  requires_booking: false,
  is_active: true
})

const form = reactive(defaultForm())

watch(
  () => [props.modelValue, props.service],
  ([open]) => {
    if (!open) return
    if (props.service) {
      Object.assign(form, {
        branch_id: props.service.branch_id || businessStore.selectedBranchId || businessStore.availableBranches[0]?.id || null,
        sport_id: props.service.sport_id,
        name: props.service.name,
        service_type: props.service.service_type || 'regular',
        price: Number(props.service.price || 0),
        duration_minutes: Number(props.service.duration_minutes || 60),
        requires_resource: Boolean(props.service.requires_resource),
        requires_booking: Boolean(props.service.requires_booking),
        is_active: props.service.is_active ?? true
      })
    } else {
      Object.assign(form, defaultForm())
    }
  }
)

async function submit() {
  saving.value = true
  const payload = {
    ...form,
    branch_id: businessStore.selectedBranchId || form.branch_id
  }
  try {
    if (isEdit.value) {
      await serviceApi.update(props.service.id, payload)
      notify.success('Layanan berhasil diperbarui.')
    } else {
      await serviceApi.create(payload)
      notify.success('Layanan berhasil ditambahkan.')
    }
    emit('update:modelValue', false)
    emit('saved')
  } finally {
    saving.value = false
  }
}
</script>
