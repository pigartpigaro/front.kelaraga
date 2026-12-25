<template>
  <q-card class="kr-card q-pa-md q-pa-sm-lg">
    <div class="row items-center justify-between q-gutter-sm q-mb-md">
      <div>
        <div class="text-subtitle1 text-weight-bold">Profil Tempat Usaha</div>
        <div class="text-caption kr-text-secondary">Identitas arena, kontak, dan logo usaha</div>
      </div>
      <q-badge color="secondary" text-color="dark">Owner / Admin</q-badge>
    </div>

    <div v-if="loading" class="row justify-center q-py-lg">
      <q-spinner color="primary" size="32px" />
    </div>

    <q-form v-else class="q-gutter-y-md" @submit.prevent="saveProfile">
      <div class="kr-card-elevated q-pa-sm">
        <div class="row items-center q-gutter-md">
          <q-avatar size="68px" rounded class="bg-white" style="border: 1px solid var(--kr-border)">
            <img v-if="logoUrl" :src="logoUrl" alt="Logo Usaha" style="object-fit: contain" />
            <q-icon v-else name="storefront" size="32px" color="grey-6" />
          </q-avatar>

          <div class="col">
            <q-file
              v-model="logoFile"
              accept="image/*"
              label="Unggah Logo Usaha (PNG/JPG, maks 2MB)"
              outlined
              dense
              bg-color="white"
              :loading="uploadingLogo"
              @update:model-value="onLogoSelected"
            >
              <template #prepend>
                <q-icon name="add_photo_alternate" />
              </template>
            </q-file>
            <div v-if="logoUrl" class="q-mt-xs">
              <q-btn
                flat
                dense
                size="sm"
                color="negative"
                icon="delete"
                label="Hapus Logo"
                :loading="uploadingLogo"
                @click="removeLogo"
              />
            </div>
          </div>
        </div>
      </div>

      <q-input v-model="form.name" label="Nama Tempat Usaha" outlined dense required />

      <div class="row q-col-gutter-sm">
        <div class="col-12 col-sm-6">
          <q-input v-model="form.email" type="email" label="Email Usaha" outlined dense />
        </div>
        <div class="col-12 col-sm-6">
          <q-input v-model="form.phone" label="Nomor Telepon" outlined dense />
        </div>
      </div>

      <q-input v-model="form.address" type="textarea" autogrow :rows="2" label="Alamat Usaha" outlined dense />

      <div class="row justify-end">
        <q-btn
          type="submit"
          color="primary"
          text-color="white"
          icon="save"
          label="Simpan Profil Usaha"
          :loading="saving"
        />
      </div>
    </q-form>
  </q-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { businessService } from 'src/services/api.service'
import { useAuthStore } from 'src/stores/auth'
import { notify } from 'src/utils/notify'

const authStore = useAuthStore()
const loading = ref(true)
const saving = ref(false)
const uploadingLogo = ref(false)
const logoFile = ref(null)
const logoUrl = ref('')

const form = reactive({
  name: '',
  email: '',
  phone: '',
  address: ''
})

async function loadBusiness() {
  loading.value = true
  try {
    const { data } = await businessService.get()
    const biz = data.data
    form.name = biz.name || ''
    form.email = biz.email || ''
    form.phone = biz.phone || ''
    form.address = biz.address || ''
    logoUrl.value = biz.logo_url || ''
  } catch (err) {
    notify.error(err, 'Gagal memuat profil usaha.')
  } finally {
    loading.value = false
  }
}

async function onLogoSelected(file) {
  if (!file) return
  uploadingLogo.value = true
  try {
    const { data } = await businessService.uploadLogo(file)
    logoUrl.value = data.data.logo_url || ''
    logoFile.value = null
    await authStore.fetchMe()
    notify.success('Logo usaha berhasil diperbarui.')
  } catch (err) {
    notify.error(err, 'Gagal mengunggah logo.')
  } finally {
    uploadingLogo.value = false
  }
}

async function removeLogo() {
  uploadingLogo.value = true
  try {
    await businessService.deleteLogo()
    logoUrl.value = ''
    logoFile.value = null
    await authStore.fetchMe()
    notify.success('Logo usaha berhasil dihapus.')
  } catch (err) {
    notify.error(err, 'Gagal menghapus logo.')
  } finally {
    uploadingLogo.value = false
  }
}

async function saveProfile() {
  saving.value = true
  try {
    await businessService.update(form)
    await authStore.fetchMe()
    notify.success('Profil usaha berhasil diperbarui.')
  } catch (err) {
    notify.error(err, 'Gagal menyimpan profil usaha.')
  } finally {
    saving.value = false
  }
}

onMounted(loadBusiness)
</script>
