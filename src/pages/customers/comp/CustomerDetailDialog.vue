<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 560px">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">Detail Pelanggan</div>
          <div class="text-caption kr-text-secondary">Profil, QR Code, membership, dan riwayat kedatangan</div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <div v-if="detail" class="kr-dialog-body q-gutter-y-md">
        <div class="row items-center justify-between q-col-gutter-md">
          <div class="col">
            <div class="text-subtitle1 text-weight-bold">{{ detail.profile.customer?.full_name }}</div>
            <div class="text-caption kr-text-secondary">
              {{ detail.profile.member_code }} • {{ detail.profile.customer?.phone || '-' }}
            </div>
          </div>
          <div class="col-auto">
            <QrCodeDisplay
              v-if="detail.profile.customer?.active_qr_code?.token"
              :value="detail.profile.customer.active_qr_code.token"
              :size="88"
            />
          </div>
        </div>

        <div>
          <div class="text-subtitle2 text-weight-bold q-mb-xs">
            Membership Aktif ({{ detail.memberships.length }})
          </div>
          <q-list dense bordered class="rounded-borders">
            <q-item v-for="m in detail.memberships" :key="m.id">
              <q-item-section>
                <q-item-label>{{ m.package?.name }}</q-item-label>
                <q-item-label caption class="kr-text-secondary">
                  Sisa Sesi: {{ m.remaining_sessions ?? 'Unlimited' }} • Mulai {{ formatDate(m.starts_at) }} •
                  {{ m.ends_at ? `Berakhir ${formatDate(m.ends_at)}` : 'Tanpa batas' }}
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-badge color="secondary" text-color="dark">{{ $label(m.status) }}</q-badge>
              </q-item-section>
            </q-item>
          </q-list>
        </div>

        <div>
          <div class="text-subtitle2 text-weight-bold q-mb-xs">
            Riwayat Kedatangan ({{ detail.check_ins.length }})
          </div>
          <q-list dense bordered class="rounded-borders">
            <q-item v-for="c in detail.check_ins" :key="c.id">
              <q-item-section>{{ c.branch?.name }} ({{ $label(c.check_in_method) }})</q-item-section>
              <q-item-section side>{{ new Date(c.checked_in_at).toLocaleDateString('id-ID') }}</q-item-section>
            </q-item>
          </q-list>
        </div>
      </div>

      <div class="kr-dialog-actions">
        <q-btn flat label="Tutup" v-close-popup />
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { customerService } from 'src/services/api.service'
import QrCodeDisplay from 'src/components/shared/QrCodeDisplay.vue'

const props = defineProps({
  modelValue: Boolean,
  customerId: { type: Number, default: null }
})
defineEmits(['update:modelValue'])

const detail = ref(null)

function formatDate(iso) {
  if (!iso) return '-'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(iso))
}

watch(
  () => [props.modelValue, props.customerId],
  async ([open, id]) => {
    if (!open || !id) return
    const { data } = await customerService.detail(id)
    detail.value = data.data
  }
)
</script>
