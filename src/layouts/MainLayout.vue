<template>
  <q-layout view="lHh Lpr lFf" class="kr-bg-primary">
    <q-header bordered class="bg-secondary text-dark">
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="leftDrawerOpen = !leftDrawerOpen" />

        <q-toolbar-title class="row items-center no-wrap">
          <img
            :src="logoMain"
            alt="Kelaraga"
            style="height: 30px; width: auto; object-fit: contain; display: block"
          />
        </q-toolbar-title>

        <!-- Business Switcher -->
        <q-select
          v-if="authStore.staffBusinesses.length > 1"
          :model-value="businessStore.selectedBusinessId"
          :options="businessOptions"
          emit-value
          map-options
          dense
          outlined
          popup-content-class="bg-white text-dark"
          class="q-mr-sm gt-xs kr-header-select"
          style="min-width: 170px"
          @update:model-value="onBusinessChange"
        />

        <!-- Branch Switcher -->
        <q-select
          v-if="branchOptions.length > 0"
          :model-value="businessStore.selectedBranchId"
          :options="branchOptions"
          emit-value
          map-options
          dense
          outlined
          popup-content-class="bg-white text-dark"
          class="q-mr-sm gt-sm kr-header-select"
          style="min-width: 150px"
          @update:model-value="onBranchChange"
        />

        <q-btn
          v-if="authStore.user?.is_super_admin"
          flat
          round
          dense
          icon="qr_code_2"
          to="/app"
          title="Aplikasi Pelanggan"
        >
          <q-tooltip>Beralih ke Aplikasi Pelanggan</q-tooltip>
        </q-btn>
      </q-toolbar>

      <!-- Running Text Peringatan Masa Aktif / Trial -->
      <div
        v-if="runningBanner"
        class="kr-marquee-bar cursor-pointer"
        :class="runningBanner.variant"
        @click="router.push('/admin/subscription')"
      >
        <div class="kr-marquee-track">
          <span class="kr-marquee-text">
            <q-icon :name="runningBanner.icon" size="16px" class="q-mr-xs" />
            {{ runningBanner.text }}
          </span>
          <span class="kr-marquee-text" aria-hidden="true">
            <q-icon :name="runningBanner.icon" size="16px" class="q-mr-xs" />
            {{ runningBanner.text }}
          </span>
        </div>
      </div>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      :behavior="$q.screen.lt.md ? 'mobile' : 'desktop'"
      :overlay="$q.screen.lt.md"
      bordered
      class="kr-bg-secondary"
    >
      <div class="column no-wrap full-height">
        <div class="q-pa-md border-bottom row items-center no-wrap q-gutter-x-sm">
          <img
            v-if="businessStore.currentBusiness?.logo_url"
            :src="businessStore.currentBusiness.logo_url"
            :alt="businessStore.currentBusiness.business_name"
            style="width: 36px; height: 36px; object-fit: contain; border-radius: 8px; background: #fff; border: 1px solid var(--kr-border); flex-shrink: 0"
          />
          <div class="text-subtitle1 text-weight-bold text-dark ellipsis">
            {{ businessStore.currentBusiness?.business_name || 'Kelaraga' }}
          </div>
        </div>

        <!-- Mobile Business & Branch Switcher -->
        <div class="q-pa-sm lt-sm q-gutter-y-xs">
          <q-select
            v-if="authStore.staffBusinesses.length > 1"
            :model-value="businessStore.selectedBusinessId"
            :options="businessOptions"
            emit-value
            map-options
            dense
            outlined
            label="Usaha"
            @update:model-value="onBusinessChange"
          />
          <q-select
            v-if="branchOptions.length > 0"
            :model-value="businessStore.selectedBranchId"
            :options="branchOptions"
            emit-value
            map-options
            dense
            outlined
            label="Cabang"
            @update:model-value="onBranchChange"
          />
        </div>

        <q-list padding class="col scroll">
          <template v-for="group in visibleNavGroups" :key="group.title">
            <q-item-label
              v-if="group.title"
              header
              class="text-caption text-weight-bold kr-text-secondary q-pt-md q-pb-xs"
              style="font-size: 0.68rem; letter-spacing: 0.06em"
            >
              {{ group.title }}
            </q-item-label>
            <q-item
              v-for="item in group.items"
              :key="item.to"
              :clickable="!isMenuLocked(item)"
              :disable="isMenuLocked(item)"
              v-ripple="!isMenuLocked(item)"
              :to="isMenuLocked(item) ? undefined : item.to"
              active-class="bg-secondary text-dark text-weight-bold"
              class="rounded-borders q-mx-xs q-mb-xs"
              :class="{ 'kr-menu-locked': isMenuLocked(item) }"
            >
              <q-item-section avatar>
                <q-icon :name="item.icon" />
              </q-item-section>
              <q-item-section>{{ item.label }}</q-item-section>
              <q-item-section v-if="isMenuLocked(item)" side>
                <q-icon name="lock" size="16px" color="grey-6" />
              </q-item-section>
            </q-item>
          </template>
        </q-list>

        <div class="q-pa-sm">
          <div class="kr-card-elevated q-pa-sm row items-center justify-between no-wrap q-gutter-x-sm">
            <div class="row items-center no-wrap q-gutter-x-sm col" style="min-width: 0">
              <q-avatar size="32px" color="primary" text-color="white" class="text-weight-bold">
                {{ (authStore.user?.name || 'U').slice(0, 1).toUpperCase() }}
              </q-avatar>
              <div class="col" style="min-width: 0">
                <div class="text-body2 text-weight-bold ellipsis">{{ authStore.user?.name }}</div>
                <div class="text-caption kr-text-secondary ellipsis">
                  {{ businessStore.currentBusiness?.role_name || 'Staf' }}
                </div>
              </div>
            </div>
            <q-btn
              flat
              dense
              no-caps
              color="negative"
              icon="logout"
              label="Logout"
              :loading="loggingOut"
              :disable="loggingOut"
              @click="handleLogout"
            />
          </div>
        </div>
      </div>
    </q-drawer>

    <q-page-container>
      <router-view :key="contextKey" />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'
import { useBusinessStore } from 'src/stores/business'
import logoMain from 'src/assets/logo/logoblack_512px.png'

const router = useRouter()
const authStore = useAuthStore()
const businessStore = useBusinessStore()
const leftDrawerOpen = ref(false)
const loggingOut = ref(false)

const businessOptions = computed(() =>
  authStore.staffBusinesses.map((b) => ({
    label: b.business_name,
    value: b.business_id
  }))
)

const branchOptions = computed(() => {
  const list = businessStore.availableBranches.map((br) => ({
    label: br.name,
    value: br.id
  }))
  if (!businessStore.currentBusiness?.assigned_branch_id && list.length > 0) {
    return [{ label: 'Semua Cabang', value: null }, ...list]
  }
  return list
})

const contextKey = computed(() => `${businessStore.selectedBusinessId}-${businessStore.selectedBranchId}`)

const navGroups = [
  {
    title: null,
    items: [
      { label: 'Dashboard', icon: 'dashboard', to: '/admin/dashboard', permission: 'dashboard.view' }
    ]
  },
  {
    title: 'TRANSAKSI & OPERASIONAL',
    items: [
      { label: 'Kehadiran & QR', icon: 'qr_code_scanner', to: '/admin/check-in', permission: 'checkins.view' },
      { label: 'Reservasi & Jadwal', icon: 'event', to: '/admin/bookings', permission: 'bookings.view' },
      { label: 'Kasir & Transaksi', icon: 'point_of_sale', to: '/admin/transactions', permission: 'transactions.view' }
    ]
  },
  {
    title: 'MASTER DATA',
    items: [
      { label: 'Pelanggan', icon: 'people', to: '/admin/customers', permission: 'customers.view' },
      { label: 'Layanan & Olahraga', icon: 'fitness_center', to: '/admin/services', permission: 'services.manage' },
      { label: 'Fasilitas', icon: 'stadium', to: '/admin/resources', permission: 'resources.manage' },
      { label: 'Produk & F&B', icon: 'local_cafe', to: '/admin/products', permission: 'products.manage' },
      { label: 'Paket & Membership', icon: 'card_membership', to: '/admin/memberships', permission: 'memberships.manage' }
    ]
  },
  {
    title: 'LAPORAN & PENGATURAN',
    items: [
      { label: 'Laporan Olahraga', icon: 'bar_chart', to: '/admin/reports', permission: 'reports.view' },
      { label: 'Staf & Cabang', icon: 'manage_accounts', to: '/admin/staff', permission: 'staff.manage' },
      { label: 'Pengaturan & Printer', icon: 'print', to: '/admin/settings', permission: null },
      { label: 'Langganan & Pembayaran', icon: 'credit_card', to: '/admin/subscription', permission: null, allowWhenLocked: true }
    ]
  },
  {
    title: 'SUPER ADMIN',
    superAdminOnly: true,
    items: [
      { label: 'Kelola Usaha', icon: 'admin_panel_settings', to: '/admin/super-admin/businesses', permission: null, superAdminOnly: true }
    ]
  }
]

const visibleNavGroups = computed(() =>
  navGroups
    .filter((g) => !g.superAdminOnly || authStore.user?.is_super_admin)
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (item) =>
          (!item.superAdminOnly || authStore.user?.is_super_admin) &&
          businessStore.hasPermission(item.permission)
      )
    }))
    .filter((g) => g.items.length > 0)
)

const runningBanner = computed(() => {
  if (authStore.user?.is_super_admin) return null
  const biz = businessStore.currentBusiness
  if (!biz) return null

  if (!businessStore.isCurrentBusinessAccessible) {
    return {
      variant: 'kr-marquee-danger',
      icon: 'lock',
      text: 'Masa aktif usaha Anda telah berakhir atau sedang dinonaktifkan. Seluruh menu operasional dikunci sementara. Silakan hubungi admin untuk aktivasi kembali.'
    }
  }

  if (businessStore.showTrialWarningBanner) {
    const days = businessStore.trialDaysRemaining
    return {
      variant: 'kr-marquee-warning',
      icon: 'campaign',
      text: `Perhatian: Masa aktif trial usaha Anda tersisa ${days} hari lagi. Segera hubungi admin untuk aktivasi langganan agar akses menu tidak terhenti.`
    }
  }

  return null
})

function isMenuLocked(item) {
  if (authStore.user?.is_super_admin) return false
  if (businessStore.isCurrentBusinessAccessible) return false
  return !item.allowWhenLocked
}

function onBusinessChange(id) {
  businessStore.selectBusiness(id)
}

function onBranchChange(id) {
  businessStore.selectBranch(id)
}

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
.kr-header-select :deep(.q-field__control) {
  background-color: #9dd400 !important;
  color: #181a17 !important;
}

.kr-header-select :deep(.q-field__control::before) {
  border-color: rgba(24, 26, 23, 0.22) !important;
}

.kr-header-select :deep(.q-field__native),
.kr-header-select :deep(.q-field__append) {
  color: #181a17 !important;
  font-weight: 500;
}
</style>
