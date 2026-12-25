<template>
  <q-card class="kr-card q-pa-md q-pa-sm-lg">
    <div class="row items-center justify-between q-gutter-sm q-mb-md">
      <div>
        <div class="text-subtitle1 text-weight-bold">Bluetooth Thermal Printer (ESC/POS)</div>
        <div class="text-caption kr-text-secondary">Mendukung ukuran kertas 58mm &amp; 80mm</div>
      </div>
      <q-badge :color="printerStore.connected ? 'positive' : 'warning'">
        {{ printerStore.connected ? printerStore.deviceName : 'Mode Fallback / Belum Terhubung' }}
      </q-badge>
    </div>

    <div class="q-gutter-y-md">
      <q-banner v-if="printerStore.mode === 'browser_fallback'" dense class="kr-card-elevated text-dark rounded-borders">
        Web Bluetooth tidak tersedia di browser/koneksi ini. Sistem otomatis menggunakan fallback cetak browser (Print Preview 58mm/80mm). Untuk koneksi Bluetooth langsung, gunakan Chrome/Edge/Android Chrome melalui HTTPS.
      </q-banner>

      <q-select
        :model-value="printerStore.paperWidth"
        :options="['58mm', '80mm']"
        behavior="menu"
        label="Ukuran Kertas"
        outlined
        dense
        @update:model-value="printerStore.setPaperWidth($event)"
      />

      <div class="kr-card-elevated q-pa-sm q-gutter-y-xs">
        <div class="row items-center justify-between no-wrap q-gutter-sm">
          <div>
            <div class="text-body2 text-weight-medium">Gunakan Logo Profil Usaha</div>
            <div class="text-caption kr-text-secondary">
              Mengambil logo langsung dari profil tempat usaha aktif
            </div>
          </div>
          <q-toggle v-model="useProfileLogo" color="positive" />
        </div>

        <div v-if="useProfileLogo" class="q-pt-xs">
          <div
            v-if="profileLogoUrl"
            class="row items-center q-gutter-sm q-pa-xs bg-white rounded-borders"
            style="border: 1px solid var(--kr-border)"
          >
            <img :src="profileLogoUrl" alt="Logo Profil Usaha" style="max-height: 48px; max-width: 140px; object-fit: contain" />
            <span class="text-caption kr-text-secondary">Logo profil akan dicetak di bagian atas struk.</span>
          </div>
          <div v-else class="text-caption text-warning">
            Logo profil usaha belum diunggah. Unggah logo pada kartu Profil Tempat Usaha atau nonaktifkan opsi ini.
          </div>
        </div>
      </div>

      <q-input
        v-model="headerText"
        label="Header Struk"
        outlined
        dense
      />

      <q-input
        v-model="footerText"
        type="textarea"
        autogrow
        :rows="3"
        label="Footer Struk (bisa tekan Enter untuk beberapa baris)"
        outlined
        dense
      />
    </div>

    <div class="row q-gutter-sm q-mt-md">
      <q-btn
        color="primary"
        text-color="white"
        icon="bluetooth_searching"
        label="Hubungkan Bluetooth"
        @click="connect"
      />
      <q-btn outline color="primary" icon="refresh" label="Sambungkan Ulang" @click="reconnect" />
      <q-btn outline color="secondary" icon="print" label="Cetak Uji Coba" @click="testPrint" />
      <q-btn flat color="positive" icon="save" label="Simpan Template" @click="saveTemplate" />
    </div>
  </q-card>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref, computed } from 'vue'
import { usePrinterStore } from 'src/stores/printer'
import { useBusinessStore } from 'src/stores/business'

const printerStore = usePrinterStore()
const businessStore = useBusinessStore()

const useProfileLogo = ref(printerStore.useProfileLogo)
const headerText = ref(printerStore.headerText)
const footerText = ref(printerStore.footerText)

const profileLogoUrl = computed(() => businessStore.currentBusiness?.logo_url || '')

async function connect() {
  try {
    await printerStore.connectBluetooth()
    notify.success('Printer Bluetooth terhubung.')
  } catch (err) {
    notify.error(err)
  }
}

async function reconnect() {
  try {
    await printerStore.reconnect()
    notify.info(printerStore.connected ? 'Printer terhubung kembali.' : 'Belum ada perangkat tersimpan.')
  } catch (err) {
    notify.error(err)
  }
}

function saveTemplate() {
  printerStore.setTemplate({
    useProfileLogo: useProfileLogo.value,
    headerText: headerText.value,
    footerText: footerText.value
  })
  notify.success('Template struk disimpan.')
}

async function testPrint() {
  saveTemplate()
  try {
    await printerStore.testPrint()
    notify.success('Perintah cetak uji coba dijalankan.')
  } catch (err) {
    notify.error(err)
  }
}
</script>
