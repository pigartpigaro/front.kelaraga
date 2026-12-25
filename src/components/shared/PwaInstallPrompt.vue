<template>
  <transition name="kr-pwa-slide">
    <div v-if="visible" class="kr-pwa-banner-wrap" :style="{ bottom: bottomOffset }">
      <div class="kr-pwa-banner q-pa-sm q-px-md">
        <div class="row items-center no-wrap q-gutter-x-sm">
          <img
            :src="appIcon"
            alt="Kelaraga"
            style="width: 40px; height: 40px; border-radius: 10px; object-fit: cover; flex-shrink: 0"
          />

          <div class="col" style="min-width: 0">
            <div class="text-body2 text-weight-bold text-dark ellipsis">Pasang Aplikasi Kelaraga</div>
            <div class="text-caption kr-text-secondary ellipsis">
              Akses lebih cepat dari layar utama HP Anda.
            </div>
          </div>

          <div class="row items-center no-wrap q-gutter-x-xs">
            <q-btn
              unelevated
              dense
              no-caps
              color="primary"
              text-color="white"
              icon="download"
              label="Install"
              class="q-px-sm"
              @click="installApp"
            />
            <q-btn
              flat
              dense
              round
              icon="close"
              color="grey-7"
              aria-label="Tutup"
              @click="dismiss"
            />
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute } from 'vue-router'
import { notify } from 'src/utils/notify'
import appIcon from 'src/assets/logo/icon_192px.png'

const $q = useQuasar()
const route = useRoute()

const deferredPrompt = ref(null)
const isInstalled = ref(false)
const dismissed = ref(false)
const isIos = ref(false)

const isMobileBrowser = computed(() => {
  if (typeof navigator === 'undefined') return false
  return $q.screen.lt.md || $q.platform.is.mobile || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
})

const bottomOffset = computed(() => (route.path.startsWith('/app') ? '70px' : '16px'))

const visible = computed(() => {
  if (isInstalled.value || dismissed.value || !isMobileBrowser.value) return false
  return true
})

function checkInstalled() {
  if (typeof window === 'undefined') return false
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.navigator.standalone === true
  if (standalone) {
    localStorage.setItem('kr_pwa_installed', '1')
    return true
  }
  return localStorage.getItem('kr_pwa_installed') === '1'
}

function handleBeforeInstallPrompt(e) {
  e.preventDefault()
  if (checkInstalled()) {
    isInstalled.value = true
    return
  }
  deferredPrompt.value = e
}

function handleAppInstalled() {
  localStorage.setItem('kr_pwa_installed', '1')
  isInstalled.value = true
  deferredPrompt.value = null
}

async function installApp() {
  if (deferredPrompt.value) {
    deferredPrompt.value.prompt()
    const { outcome } = await deferredPrompt.value.userChoice
    if (outcome === 'accepted') {
      localStorage.setItem('kr_pwa_installed', '1')
      isInstalled.value = true
    }
    deferredPrompt.value = null
    return
  }

  if (isIos.value) {
    notify.info('Ketuk ikon Bagikan (Share) di browser lalu pilih "Tambah ke Layar Utama".')
  } else {
    notify.info('Ketuk menu browser (⋮) di pojok kanan atas lalu pilih "Tambahkan ke layar utama" atau "Install aplikasi".')
  }
}

function dismiss() {
  dismissed.value = true
  sessionStorage.setItem('kr_pwa_prompt_dismissed', '1')
}

onMounted(() => {
  isInstalled.value = checkInstalled()
  dismissed.value = sessionStorage.getItem('kr_pwa_prompt_dismissed') === '1'

  const ua = navigator.userAgent || ''
  isIos.value = /iPhone|iPad|iPod/i.test(ua) && !window.MSStream

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  window.addEventListener('appinstalled', handleAppInstalled)
})

onUnmounted(() => {
  window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  window.removeEventListener('appinstalled', handleAppInstalled)
})
</script>

<style scoped>
.kr-pwa-banner-wrap {
  position: fixed;
  left: 12px;
  right: 12px;
  z-index: 2500;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.kr-pwa-banner {
  pointer-events: auto;
  width: 100%;
  max-width: 480px;
  background-color: #ffffff;
  border: 1px solid var(--kr-border);
  border-radius: 16px;
  box-shadow: 0 12px 32px rgba(24, 26, 23, 0.14);
}

.kr-pwa-slide-enter-active,
.kr-pwa-slide-leave-active {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease;
}

.kr-pwa-slide-enter-from,
.kr-pwa-slide-leave-to {
  transform: translateY(20px);
  opacity: 0;
}
</style>
