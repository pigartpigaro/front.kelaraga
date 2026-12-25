<template>
  <q-page class="q-pa-md q-pa-md-lg">
    <div class="q-mb-md">
      <div class="text-h5 text-weight-bold">Langganan &amp; Pembayaran</div>
      <div class="text-body2 kr-text-secondary">
        Informasi masa aktif per cabang dan status langganan {{ scopeLabel }}.
      </div>
    </div>

    <div class="row q-col-gutter-md">
      <!-- Status Masa Aktif -->
      <div class="col-12 col-md-7">
        <q-card flat class="kr-card q-pa-md q-pa-lg-md">
          <div class="row items-center justify-between q-col-gutter-sm q-mb-md">
            <div class="row items-center q-gutter-x-sm">
              <q-avatar
                size="42px"
                :color="statusVisual.avatarColor"
                :text-color="statusVisual.textColor"
              >
                <q-icon :name="statusVisual.icon" size="22px" />
              </q-avatar>
              <div>
                <div class="text-subtitle1 text-weight-bold">{{ statusVisual.title }}</div>
                <div class="text-caption kr-text-secondary">{{ scopeLabel }}</div>
              </div>
            </div>

            <q-badge
              :color="statusVisual.badgeColor"
              :text-color="statusVisual.badgeTextColor"
              class="q-px-sm q-py-xs text-weight-bold"
              rounded
            >
              {{ statusVisual.badge }}
            </q-badge>
          </div>

          <q-banner
            v-if="!businessStore.isCurrentBusinessAccessible"
            rounded
            class="bg-red-1 text-red-10 q-mb-md"
          >
            <template #avatar>
              <q-icon name="lock" color="negative" />
            </template>
            <div class="text-weight-medium">
              Akses menu operasional saat ini dikunci.
            </div>
            <div class="text-caption q-mt-xs">
              Masa aktif trial atau langganan usaha Anda telah berakhir atau sedang dinonaktifkan.
              Anda tetap dapat login, namun menu operasional tidak dapat digunakan sampai usaha diaktifkan kembali oleh Admin.
            </div>
          </q-banner>

          <q-banner
            v-else-if="businessStore.showTrialWarningBanner"
            rounded
            class="bg-amber-1 text-amber-10 q-mb-md"
          >
            <template #avatar>
              <q-icon name="schedule" color="warning" />
            </template>
            <div class="text-weight-medium">
              Masa trial tersisa {{ businessStore.trialDaysRemaining }} hari lagi.
            </div>
            <div class="text-caption q-mt-xs">
              Segera hubungi admin untuk aktivasi langganan agar operasional usaha tidak terhenti.
            </div>
          </q-banner>

          <div class="row q-col-gutter-sm q-mt-xs">
            <div class="col-12 col-sm-6">
              <div class="q-pa-sm rounded-borders" style="background: var(--kr-field)">
                <div class="text-caption kr-text-secondary">Status Langganan</div>
                <div class="text-body1 text-weight-bold q-mt-xs">{{ statusLabel }}</div>
              </div>
            </div>
            <div class="col-12 col-sm-6">
              <div class="q-pa-sm rounded-borders" style="background: var(--kr-field)">
                <div class="text-caption kr-text-secondary">
                  {{ isTrial ? 'Masa Trial Berakhir' : 'Status Akses' }}
                </div>
                <div class="text-body1 text-weight-bold q-mt-xs">
                  {{ isTrial ? formattedTrialEndsAt : (businessStore.isCurrentBusinessAccessible ? 'Aktif' : 'Nonaktif') }}
                </div>
              </div>
            </div>
          </div>

          <div class="row justify-end q-mt-md">
            <q-btn
              outline
              no-caps
              color="dark"
              icon="refresh"
              label="Muat Ulang Status"
              :loading="refreshing"
              @click="refreshStatus"
            />
          </div>
        </q-card>
      </div>

      <!-- Placeholder Menu Pembayaran -->
      <div class="col-12 col-md-5">
        <q-card flat class="kr-card q-pa-md q-pa-lg-md full-height column justify-between">
          <div>
            <div class="row items-center justify-between q-mb-sm">
              <div class="text-subtitle1 text-weight-bold">Pembayaran Langganan</div>
              <q-chip dense color="lime-2" text-color="dark" class="text-weight-medium">
                Segera Hadir
              </q-chip>
            </div>
            <p class="text-body2 kr-text-secondary q-mb-md">
              Pembayaran paket langganan langsung dari aplikasi sedang dalam tahap pengembangan.
              Saat ini aktivasi atau perpanjangan masa aktif dilakukan secara manual oleh Super Admin Kelaraga.
            </p>
          </div>

          <div class="kr-card-elevated q-pa-sm">
            <div class="row items-center no-wrap q-gutter-x-sm">
              <q-icon name="support_agent" size="22px" color="positive" />
              <div class="text-caption">
                Setiap cabang memiliki masa aktif masing-masing. Setelah Super Admin mengaktifkan cabang Anda, klik tombol <strong>Muat Ulang Status</strong> untuk membuka kembali seluruh menu.
              </div>
            </div>
          </div>
        </q-card>
      </div>

      <!-- Status Per Cabang -->
      <div v-if="branches.length" class="col-12">
        <q-card flat class="kr-card q-pa-md">
          <div class="text-subtitle1 text-weight-bold q-mb-sm">Status Langganan Per Cabang</div>
          <q-list bordered separator class="rounded-borders">
            <q-item v-for="br in branches" :key="br.id">
              <q-item-section>
                <q-item-label class="text-weight-bold">{{ br.name }} ({{ br.code }})</q-item-label>
                <q-item-label caption class="kr-text-secondary">
                  <span v-if="br.subscription_status === 'trial'">
                    Trial • Sisa {{ br.trial_days_remaining }} hari
                    <span v-if="br.trial_ends_at"> (s/d {{ formatDate(br.trial_ends_at) }})</span>
                  </span>
                  <span v-else-if="br.subscription_status === 'active' && br.is_active">
                    Langganan Aktif
                  </span>
                  <span v-else>
                    Berakhir / Nonaktif
                  </span>
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-badge :color="branchBadgeColor(br)">
                  {{ branchBadgeLabel(br) }}
                </q-badge>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAuthStore } from 'src/stores/auth'
import { useBusinessStore } from 'src/stores/business'
import { notify } from 'src/utils/notify'

const authStore = useAuthStore()
const businessStore = useBusinessStore()
const refreshing = ref(false)

const currentBiz = computed(() => businessStore.currentBusiness)
const currentTarget = computed(() => businessStore.activeSubscriptionTarget)
const branches = computed(() => businessStore.availableBranches || [])
const businessName = computed(() => currentBiz.value?.business_name || 'Usaha Anda')
const scopeLabel = computed(() =>
  businessStore.currentBranch ? `${businessName.value} — ${businessStore.currentBranch.name}` : businessName.value
)
const isTrial = computed(() => currentTarget.value?.subscription_status === 'trial')

const statusLabel = computed(() => {
  const status = currentTarget.value?.subscription_status
  if (status === 'active') return 'Aktif'
  if (status === 'expired') return 'Berakhir'
  return `Trial (${businessStore.trialDaysRemaining} hari tersisa)`
})

const formattedTrialEndsAt = computed(() => {
  const raw = currentTarget.value?.trial_ends_at
  if (!raw) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(raw))
})

function formatDate(raw) {
  if (!raw) return '-'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(raw))
}

function branchBadgeColor(br) {
  if (!br.is_active || !br.is_accessible) return 'negative'
  if (br.subscription_status === 'active') return 'positive'
  return 'warning'
}

function branchBadgeLabel(br) {
  if (!br.is_active || !br.is_accessible) return 'Nonaktif / Berakhir'
  if (br.subscription_status === 'active') return 'Aktif'
  return `Trial (${br.trial_days_remaining}h)`
}

const statusVisual = computed(() => {
  if (!businessStore.isCurrentBusinessAccessible) {
    return {
      title: 'Akses Usaha Terkunci',
      badge: 'Nonaktif / Berakhir',
      badgeColor: 'negative',
      badgeTextColor: 'white',
      avatarColor: 'red-1',
      textColor: 'negative',
      icon: 'lock'
    }
  }
  if (isTrial.value) {
    return {
      title: 'Masa Trial 3 Hari',
      badge: `${businessStore.trialDaysRemaining} Hari Tersisa`,
      badgeColor: businessStore.trialDaysRemaining <= 2 ? 'warning' : 'lime-4',
      badgeTextColor: 'dark',
      avatarColor: businessStore.trialDaysRemaining <= 2 ? 'amber-1' : 'lime-2',
      textColor: 'dark',
      icon: 'hourglass_top'
    }
  }
  return {
    title: 'Langganan Aktif',
    badge: 'Aktif',
    badgeColor: 'positive',
    badgeTextColor: 'white',
    avatarColor: 'green-1',
    textColor: 'positive',
    icon: 'verified'
  }
})

async function refreshStatus() {
  refreshing.value = true
  try {
    await authStore.fetchMe()
    businessStore.initFromAuth()
    if (businessStore.isCurrentBusinessAccessible) {
      notify.success('Status usaha aktif. Seluruh menu sudah dapat digunakan.')
    } else {
      notify.warning('Usaha Anda masih belum aktif atau masa trial telah berakhir.')
    }
  } finally {
    refreshing.value = false
  }
}
</script>
