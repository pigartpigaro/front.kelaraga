<template>
  <div class="q-gutter-y-sm">
    <div class="row items-center justify-between">
      <q-btn
        :color="scanning ? 'negative' : 'primary'"
        :text-color="scanning ? 'white' : 'white'"
        :icon="scanning ? 'videocam_off' : 'qr_code_scanner'"
        :label="scanning ? 'Hentikan Kamera' : 'Buka Kamera Scan QR'"
        class="full-width"
        @click="toggleCamera"
      />
    </div>

    <div
      v-show="scanning"
      :id="elementId"
      class="kr-scanner-box rounded-borders overflow-hidden"
    />

    <q-banner v-if="cameraError" dense class="kr-card-elevated text-dark rounded-borders">
      {{ cameraError }}
    </q-banner>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import { Html5Qrcode } from 'html5-qrcode'

const emit = defineEmits(['decoded'])

const elementId = `kr-qr-reader-${Math.random().toString(36).slice(2, 8)}`
const scanning = ref(false)
const cameraError = ref('')
let scanner = null

async function startCamera() {
  cameraError.value = ''
  try {
    scanner = new Html5Qrcode(elementId)
    scanning.value = true
    await scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 220, height: 220 } },
      async (decodedText) => {
        await stopCamera()
        emit('decoded', decodedText)
      },
      () => {}
    )
  } catch {
    scanning.value = false
    cameraError.value =
      'Kamera tidak dapat diakses (pastikan izin kamera diaktifkan & menggunakan HTTPS/localhost). Anda tetap dapat memasukkan token secara manual di bawah.'
  }
}

async function stopCamera() {
  if (scanner) {
    try {
      if (scanner.isScanning) {
        await scanner.stop()
      }
      await scanner.clear()
    } catch {
      // ignore cleanup error
    }
    scanner = null
  }
  scanning.value = false
}

function toggleCamera() {
  if (scanning.value) {
    stopCamera()
  } else {
    startCamera()
  }
}

onUnmounted(stopCamera)
</script>

<style scoped lang="scss">
.kr-scanner-box {
  width: 100%;
  min-height: 240px;
  background: #181a17;
  border: 2px solid var(--kr-lime);
}
</style>
