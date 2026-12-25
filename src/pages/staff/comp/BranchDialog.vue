<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 500px; width: 95vw">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">{{ isEdit ? 'Edit Cabang' : 'Tambah Cabang Baru' }}</div>
          <div class="text-caption kr-text-secondary">
            {{ isEdit ? 'Perbarui informasi dan status cabang' : 'Tambahkan lokasi cabang baru beserta QR Code otomatis' }}
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <q-form @submit.prevent="submit">
        <div class="kr-dialog-body q-gutter-y-md">
          <q-input v-model="form.name" label="Nama Cabang" outlined dense required />

          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-input v-model="form.code" label="Kode Cabang (opsional)" outlined dense />
            </div>
            <div class="col-12 col-sm-6">
              <q-input v-model="form.city" label="Kota (opsional)" outlined dense />
            </div>
          </div>

          <q-input v-model="form.phone" label="Nomor Telepon (opsional)" outlined dense />
          <q-input v-model="form.address" type="textarea" autogrow :rows="2" label="Alamat Cabang (opsional)" outlined dense />

          <div v-if="isEdit" class="kr-card-elevated q-pa-sm q-px-md row items-center justify-between">
            <span class="text-body2 text-weight-medium">Status Cabang</span>
            <q-toggle v-model="form.is_active" color="positive" :label="form.is_active ? 'Aktif' : 'Nonaktif'" left-label />
          </div>
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat label="Batal" v-close-popup />
          <q-btn
            type="submit"
            color="primary"
            text-color="white"
            :label="isEdit ? 'Simpan Perubahan' : 'Simpan Cabang'"
            :loading="saving"
          />
        </div>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { businessService } from 'src/services/api.service'
import { useAuthStore } from 'src/stores/auth'
import { notify } from 'src/utils/notify'

const props = defineProps({
  modelValue: Boolean,
  branch: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])

const authStore = useAuthStore()
const saving = ref(false)
const isEdit = computed(() => Boolean(props.branch?.id))

const form = reactive({
  name: '',
  code: '',
  city: '',
  phone: '',
  address: '',
  is_active: true
})

watch(
  () => [props.modelValue, props.branch],
  ([open]) => {
    if (!open) return
    if (props.branch) {
      form.name = props.branch.name || ''
      form.code = props.branch.code || ''
      form.city = props.branch.city || ''
      form.phone = props.branch.phone || ''
      form.address = props.branch.address || ''
      form.is_active = Boolean(props.branch.is_active ?? true)
    } else {
      form.name = ''
      form.code = ''
      form.city = ''
      form.phone = ''
      form.address = ''
      form.is_active = true
    }
  }
)

async function submit() {
  saving.value = true
  try {
    if (isEdit.value) {
      await businessService.updateBranch(props.branch.id, form)
      notify.success('Cabang berhasil diperbarui.')
    } else {
      await businessService.createBranch(form)
      notify.success('Cabang baru berhasil ditambahkan.')
    }
    await authStore.fetchMe()
    emit('update:modelValue', false)
    emit('saved')
  } catch (err) {
    notify.error(err, 'Gagal menyimpan cabang.')
  } finally {
    saving.value = false
  }
}
</script>
