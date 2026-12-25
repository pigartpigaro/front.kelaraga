<template>
  <q-page class="q-pa-md">
    <div class="text-h5 text-weight-bold q-mb-md">Pengaturan &amp; Thermal Printer</div>
    <div class="row q-col-gutter-md">
      <div v-if="canManageBusiness" class="col-12 col-lg-5">
        <BusinessProfileCard />
      </div>
      <div :class="canManageBusiness ? 'col-12 col-lg-7' : 'col-12 col-md-7'">
        <PrinterSettingsCard />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useBusinessStore } from 'src/stores/business'
import BusinessProfileCard from './comp/BusinessProfileCard.vue'
import PrinterSettingsCard from './comp/PrinterSettingsCard.vue'

const businessStore = useBusinessStore()
const canManageBusiness = computed(() => businessStore.hasPermission('business.manage'))
</script>
