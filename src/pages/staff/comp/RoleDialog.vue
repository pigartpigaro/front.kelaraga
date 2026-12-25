<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 620px; width: 95vw">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">
            {{ isProtected ? `Detail Role: ${role?.name}` : isEdit ? 'Edit Role & Hak Akses' : 'Buat Role Baru' }}
          </div>
          <div class="text-caption kr-text-secondary">
            {{ isProtected ? 'Role pemilik bersifat permanen (hanya lihat)' : 'Atur nama role dan pilih hak akses modul untuk usaha ini' }}
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <q-form @submit.prevent="submit">
        <div class="kr-dialog-body">
          <div class="q-gutter-y-sm q-mb-md">
            <q-input v-model="form.name" label="Nama Role" outlined dense :readonly="isProtected" required />
            <q-input v-model="form.description" label="Deskripsi (opsional)" outlined dense :readonly="isProtected" />
          </div>

          <div>
            <div class="row items-center justify-between q-mb-sm">
              <div class="text-subtitle2 text-weight-bold">
                Hak Akses ({{ form.permission_ids.length }} / {{ permissions.length }} dipilih)
              </div>
              <div v-if="!isProtected" class="row q-gutter-xs">
                <q-btn flat dense size="sm" color="primary" label="Pilih Semua" @click="selectAll" />
                <q-btn flat dense size="sm" color="negative" label="Reset" @click="form.permission_ids = []" />
              </div>
            </div>

            <div class="q-gutter-y-sm" style="max-height: 320px; overflow-y: auto; padding-right: 4px">
              <div
                v-for="(groupPerms, groupName) in groupedPermissions"
                :key="groupName"
                class="kr-card-elevated q-pa-sm"
              >
                <div class="text-caption text-weight-bold text-uppercase kr-text-secondary q-mb-xs">
                  {{ groupName || 'Umum' }}
                </div>
                <div class="row q-col-gutter-xs">
                  <div v-for="perm in groupPerms" :key="perm.id" class="col-12 col-sm-6">
                    <q-checkbox
                      v-model="form.permission_ids"
                      :val="perm.id"
                      :label="perm.name"
                      :disable="isProtected"
                      dense
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat :label="isProtected ? 'Tutup' : 'Batal'" v-close-popup />
          <q-btn
            v-if="!isProtected"
            type="submit"
            color="primary"
            text-color="white"
            :label="isEdit ? 'Simpan Perubahan' : 'Simpan Role'"
            :loading="saving"
          />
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
  permissions: { type: Array, default: () => [] },
  role: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])
const saving = ref(false)
const isEdit = computed(() => Boolean(props.role?.id))
const isProtected = computed(() => ['business_owner', 'super_admin'].includes(props.role?.slug))

const form = reactive({
  name: '',
  description: '',
  permission_ids: []
})

const menuPermissionSections = [
  { title: 'Dashboard', slugs: ['dashboard.view'] },
  { title: 'Kehadiran & QR', slugs: ['checkins.view', 'checkins.scan'] },
  { title: 'Reservasi & Jadwal', slugs: ['bookings.view', 'bookings.manage', 'service_usages.manage'] },
  {
    title: 'Kasir & Transaksi',
    slugs: ['transactions.view', 'transactions.create', 'transactions.refund', 'expenses.view', 'expenses.manage']
  },
  { title: 'Pelanggan', slugs: ['customers.view', 'customers.manage'] },
  { title: 'Layanan & Olahraga', slugs: ['services.manage', 'sports.manage'] },
  { title: 'Fasilitas', slugs: ['resources.manage'] },
  { title: 'Produk & F&B', slugs: ['products.manage'] },
  { title: 'Paket & Membership', slugs: ['packages.manage', 'memberships.manage'] },
  { title: 'Laporan Olahraga', slugs: ['reports.view'] },
  { title: 'Staf, Cabang & Usaha', slugs: ['staff.manage', 'branches.manage', 'business.manage'] }
]

const groupedPermissions = computed(() => {
  const bySlug = new Map(props.permissions.map((p) => [p.slug, p]))
  const used = new Set()
  const sections = {}

  for (const section of menuPermissionSections) {
    const items = []
    for (const slug of section.slugs) {
      const perm = bySlug.get(slug)
      if (perm) {
        items.push(perm)
        used.add(perm.id)
      }
    }
    if (items.length > 0) {
      sections[section.title] = items
    }
  }

  const remaining = props.permissions.filter((p) => !used.has(p.id))
  if (remaining.length > 0) {
    sections.Lainnya = remaining
  }

  return sections
})

function selectAll() {
  form.permission_ids = props.permissions.map((p) => p.id)
}

watch(
  () => [props.modelValue, props.role],
  ([open]) => {
    if (!open) return
    if (props.role) {
      form.name = props.role.name
      form.description = props.role.description || ''
      form.permission_ids = (props.role.permissions || []).map((p) => p.id)
    } else {
      form.name = ''
      form.description = ''
      form.permission_ids = []
    }
  }
)

async function submit() {
  if (isProtected.value) return
  if (form.permission_ids.length === 0) {
    notify.warning('Pilih minimal satu hak akses.')
    return
  }
  saving.value = true
  try {
    if (isEdit.value) {
      await staffService.updateRole(props.role.id, form)
      notify.success('Hak akses role berhasil diperbarui.')
    } else {
      await staffService.createRole(form)
      notify.success('Role baru berhasil dibuat.')
    }
    emit('update:modelValue', false)
    emit('saved')
  } catch (err) {
    notify.error(err, 'Gagal menyimpan role.')
  } finally {
    saving.value = false
  }
}
</script>
