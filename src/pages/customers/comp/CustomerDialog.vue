<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 480px; width: 95vw">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">{{ isEdit ? 'Edit Pelanggan' : 'Tambah Pelanggan' }}</div>
          <div class="text-caption kr-text-secondary">
            {{ isEdit ? 'Perbarui profil dan status pelanggan' : 'Daftarkan member baru untuk arena Anda' }}
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <q-form autocomplete="off" @submit.prevent="submit">
        <div class="kr-dialog-body q-gutter-y-md">
          <q-input
            v-model="form.full_name"
            label="Nama Lengkap"
            autocomplete="off"
            outlined
            dense
            required
            @update:model-value="onNameInput"
          />
          <div v-if="!isEdit" class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="form.username"
                label="Username Login"
                autocomplete="off"
                outlined
                dense
                required
                @update:model-value="usernameTouched = true"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="form.password"
                label="Password (default: password)"
                type="password"
                autocomplete="new-password"
                outlined
                dense
              />
            </div>
          </div>
          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-input v-model="form.email" label="Email (opsional)" type="email" outlined dense />
            </div>
            <div class="col-12 col-sm-6">
              <q-input v-model="form.phone" label="No. HP" outlined dense />
            </div>
          </div>
          <q-select
            v-if="isEdit"
            v-model="form.status"
            :options="statusOptions"
            emit-value
            map-options
            label="Status Pelanggan"
            outlined
            dense
          />
          <q-input v-model="form.notes" label="Catatan (opsional)" outlined dense />
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat label="Batal" v-close-popup />
          <q-btn type="submit" color="primary" text-color="white" label="Simpan" :loading="saving" />
        </div>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref, reactive, computed, watch } from 'vue'
import { customerService } from 'src/services/api.service'

const props = defineProps({
  modelValue: Boolean,
  customer: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])
const saving = ref(false)
const usernameTouched = ref(false)
const isEdit = computed(() => Boolean(props.customer?.customer_id))

const statusOptions = [
  { value: 'active', label: 'Aktif' },
  { value: 'inactive', label: 'Nonaktif' },
  { value: 'suspended', label: 'Ditangguhkan (Suspended)' }
]

const form = reactive({
  full_name: '',
  username: '',
  password: '',
  email: '',
  phone: '',
  notes: '',
  status: 'active'
})

function toUsername(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

function onNameInput(val) {
  if (!isEdit.value && !usernameTouched.value) {
    form.username = toUsername(val)
  }
}

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    if (props.customer) {
      Object.assign(form, {
        full_name: props.customer.customer?.full_name || '',
        username: '',
        password: '',
        email: props.customer.customer?.user?.email || '',
        phone: props.customer.customer?.phone || '',
        notes: props.customer.notes || '',
        status: props.customer.status || 'active'
      })
    } else {
      usernameTouched.value = false
      Object.assign(form, {
        full_name: '',
        username: '',
        password: '',
        email: '',
        phone: '',
        notes: '',
        status: 'active'
      })
    }
  }
)

async function submit() {
  saving.value = true
  try {
    if (isEdit.value) {
      await customerService.update(props.customer.customer_id, {
        full_name: form.full_name,
        email: form.email || null,
        phone: form.phone || null,
        notes: form.notes || null,
        status: form.status
      })
      notify.success('Data pelanggan diperbarui.')
    } else {
      await customerService.create(form)
      notify.success('Pelanggan ditambahkan.')
    }
    emit('update:modelValue', false)
    emit('saved')
  } catch (err) {
    notify.error(err, isEdit.value ? 'Gagal memperbarui pelanggan.' : 'Gagal menambah pelanggan.')
  } finally {
    saving.value = false
  }
}
</script>
