<template>
  <div class="column items-center">
    <div
      class="bg-white q-pa-sm rounded-borders shadow-2 cursor-pointer kr-qr-box"
      title="Ketuk untuk memperbesar QR"
      @click="openZoom"
    >
      <canvas ref="canvasRef" />
    </div>
    <div v-if="label" class="text-caption kr-text-secondary q-mt-xs text-center">
      {{ label }}
    </div>
    <q-btn
      flat
      dense
      no-caps
      size="sm"
      color="primary"
      icon="zoom_out_map"
      label="Perbesar QR"
      class="q-mt-xs"
      @click="openZoom"
    />

    <q-dialog v-model="zoomOpen" maximized transition-show="scale" transition-hide="scale">
      <div class="kr-qr-overlay column flex-center q-pa-md" @click="zoomOpen = false">
        <q-btn
          round
          unelevated
          color="white"
          text-color="dark"
          icon="close"
          class="kr-qr-close"
          aria-label="Tutup"
          @click.stop="zoomOpen = false"
        />

        <div class="bg-white q-pa-lg rounded-borders shadow-10 column items-center" style="border-radius: 20px" @click.stop>
          <canvas ref="zoomCanvasRef" />
          <div v-if="label" class="text-subtitle1 text-weight-bold text-dark q-mt-md text-center">
            {{ label }}
          </div>
          <div class="text-caption text-grey-7 q-mt-xs">
            Arahkan kamera pemindai ke QR Code ini
          </div>
        </div>
      </div>
    </q-dialog>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'
import QRCode from 'qrcode'

const props = defineProps({
  value: { type: String, required: true },
  size: { type: Number, default: 180 },
  label: { type: String, default: '' }
})

const canvasRef = ref(null)
const zoomCanvasRef = ref(null)
const zoomOpen = ref(false)

async function renderQrTo(canvas, width) {
  if (!canvas || !props.value) return
  await QRCode.toCanvas(canvas, props.value, {
    width,
    margin: 2,
    color: {
      dark: '#181A17',
      light: '#FFFFFF'
    }
  })
}

async function renderQr() {
  await renderQrTo(canvasRef.value, props.size)
}

async function openZoom() {
  zoomOpen.value = true
  await nextTick()
  const maxWidth = typeof window !== 'undefined' ? Math.min(340, window.innerWidth - 96) : 300
  await renderQrTo(zoomCanvasRef.value, Math.max(220, maxWidth))
}

watch(() => props.value, renderQr)
onMounted(renderQr)
</script>

<style scoped>
.kr-qr-box {
  transition: transform 0.15s ease;
}

.kr-qr-box:active {
  transform: scale(0.97);
}

.kr-qr-overlay {
  width: 100%;
  height: 100%;
  background: rgba(24, 26, 23, 0.72);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  position: relative;
}

.kr-qr-close {
  position: absolute;
  top: 16px;
  right: 16px;
}
</style>
