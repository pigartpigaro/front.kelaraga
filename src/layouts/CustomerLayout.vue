<template>
  <q-layout view="hHh lpR fFf" class="kr-bg-primary">
    <q-header bordered class="bg-secondary text-dark">
      <q-toolbar class="kr-customer-toolbar">
        <q-toolbar-title class="row items-center no-wrap ellipsis">
          <img
            :src="logoMain"
            alt="Kelaraga"
            style="height: 28px; width: auto; object-fit: contain; display: block"
          />
          <span class="text-caption text-dark text-weight-medium q-ml-sm gt-xs">Aplikasi Pelanggan</span>
        </q-toolbar-title>

        <q-btn
          v-if="authStore.user?.is_super_admin"
          flat
          dense
          :round="$q.screen.xs"
          icon="admin_panel_settings"
          :label="$q.screen.gt.xs ? 'Panel Admin' : undefined"
          to="/admin/dashboard"
          class="q-mr-xs"
        >
          <q-tooltip v-if="$q.screen.xs">Panel Admin</q-tooltip>
        </q-btn>
        <q-btn
          flat
          round
          dense
          icon="logout"
          title="Logout"
          :loading="loggingOut"
          :disable="loggingOut"
          @click="handleLogout"
        >
          <q-tooltip>Logout</q-tooltip>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <div class="kr-customer-shell">
        <router-view />
      </div>
    </q-page-container>

    <q-footer bordered class="kr-bg-secondary kr-customer-footer">
      <q-tabs
        dense
        no-caps
        :mobile-arrows="false"
        active-color="dark"
        indicator-color="transparent"
        class="text-grey-7 kr-bottom-tabs q-px-xs"
        align="justify"
      >
        <q-route-tab to="/app" exact icon="qr_code_2" label="QR Saya" />
        <q-route-tab to="/app/scan" icon="qr_code_scanner" label="Pindai" />
        <q-route-tab to="/app/explore" icon="storefront" label="Arena" />
        <q-route-tab to="/app/history" icon="history" label="Riwayat" />
      </q-tabs>
    </q-footer>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { notify } from 'src/utils/notify'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'
import logoMain from 'src/assets/logo/logoblack_512px.png'

const router = useRouter()
const authStore = useAuthStore()
const loggingOut = ref(false)

async function handleLogout() {
  if (loggingOut.value) return
  loggingOut.value = true
  try {
    await authStore.logout()
    notify.info('Anda telah logout.')
    await router.push('/login')
  } finally {
    loggingOut.value = false
  }
}
</script>

<style scoped>
.kr-customer-shell {
  max-width: 720px;
  margin: 0 auto;
  width: 100%;
}

.kr-customer-footer {
  padding-bottom: env(safe-area-inset-bottom);
}

.kr-bottom-tabs :deep(.q-tab) {
  min-width: 0;
  padding: 6px 4px;
  margin: 4px 2px;
  border-radius: 12px;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.kr-bottom-tabs :deep(.q-tab--active) {
  background-color: var(--kr-lime);
  color: var(--kr-charcoal) !important;
  font-weight: 700;
}

.kr-bottom-tabs :deep(.q-tab--active .q-tab__label) {
  font-weight: 700;
}

.kr-bottom-tabs :deep(.q-tab__label) {
  font-size: 11px;
  line-height: 1.2;
}
</style>
