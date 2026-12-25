<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 500px">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">{{ isEdit ? 'Edit Staf' : 'Tambah Staf' }}</div>
          <div class="text-caption kr-text-secondary">
            {{ isEdit ? 'Atur role hak akses, penugasan cabang, dan status aktif' : 'Buat akun staf dan tetapkan hak aksesnya' }}
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <q-form autocomplete="off" @submit.prevent="submit">
        <div class="kr-dialog-body q-gutter-y-md">
          <template v-if="!isEdit">
            <q-input
              v-model="form.name"
              label="Nama Lengkap"
              autocomplete="off"
              outlined
              dense
              required
              @update:model-value="onNameInput"
            />
            <div class="row q-col-gutter-sm">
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
                <q-input v-model="form.password" type="password" label="Password (default: password)" autocomplete="new-password" outlined dense />
              </div>
            </div>
          </template>
          <div v-else class="kr-card-elevated q-pa-sm q-px-md">
            <div class="text-subtitle2 text-weight-bold">{{ staff.name }}</div>
            <div class="text-caption kr-text-secondary">@{{ staff.username }}</div>
          </div>

          <q-select
            v-model="form.role_id"
            :options="roles.map((r) => ({ label: r.name, value: r.id }))"
            emit-value
            map-options
            behavior="menu"
            label="Role / Hak Akses"
            outlined
            dense
            required
          />

          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-select
                v-model="form.branch_id"
                :options="branchOptions"
                emit-value
                map-options
                behavior="menu"
                label="Penugasan Cabang"
                outlined
                dense
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input v-model="form.position" label="Jabatan (opsional)" outlined dense />
            </div>
          </div>

          <div v-if="isEdit" class="kr-card-elevated q-pa-sm q-px-md row items-center justify-between">
            <span class="text-body2 text-weight-medium">Status Akun Staf</span>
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
import { ref, reactive, computed, watch } from 'vue'
import { staffService } from 'src/services/api.service'
import { notify } from 'src/utils/notify'

const props = defineProps({
  modelValue: Boolean,
  roles: { type: Array, default: () => [] },
  branches: { type: Array, default: () => [] },
  staff: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])
const saving = ref(false)
const usernameTouched = ref(false)
const isEdit = computed(() => Boolean(props.staff?.id))

function onNameInput(val) {
  if (!usernameTouched.value) {
    form.username = String(val || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
  }
}

const branchOptions = computed(() => [
  { label: 'Semua Cabang', value: null },
  ...props.branches.map((b) => ({ label: b.name, value: b.id }))
])

const defaultForm = () => ({
  name: '',
  username: '',
  password: '',
  role_id: null,
  branch_id: null,
  position: '',
  is_active: true
})

const form = reactive(defaultForm())

watch(
  () => [props.modelValue, props.staff],
  ([open]) => {
    if (!open) return
    if (props.staff) {
      Object.assign(form, {
        role_id: props.staff.role_id || props.staff.role?.id || null,
        branch_id: props.staff.branch_id ?? null,
        position: props.staff.position || '',
        is_active: props.staff.is_active ?? true
      })
    } else {
      usernameTouched.value = false
      Object.assign(form, defaultForm())
    }
  }
)

async function submit() {
  saving.value = true
  try {
    if (isEdit.value) {
      await staffService.update(props.staff.id, {
        role_id: form.role_id,
        branch_id: form.branch_id,
        position: form.position || null,
        is_active: form.is_active
      })
      notify.success('Data staf berhasil diperbarui.')
    } else {
      await staffService.create({
        name: form.name,
        username: form.username,
        password: form.password || 'password',
        role_id: form.role_id,
        branch_id: form.branch_id,
        position: form.position || null
      })
      notify.success('Staf berhasil ditambahkan.')
    }
    emit('update:modelValue', false)
    emit('saved')
  } finally {
    saving.value = false
  }
}
</script>
