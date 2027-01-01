<template>
  <div class="captcha-block">
    <label class="field-label">VERIFIKASI CAPTCHA</label>
    <div class="captcha-row">
      <div class="captcha-image-wrap" :class="{ 'is-compact': compact }">
        <img
          v-if="captchaImage"
          :src="captchaImage"
          alt="Kode CAPTCHA"
          class="captcha-img"
        />
        <div v-else class="captcha-placeholder">
          <q-spinner-dots color="dark" size="20px" />
        </div>
      </div>

      <q-btn
        flat
        round
        dense
        type="button"
        icon="refresh"
        color="dark"
        class="captcha-refresh-btn"
        :loading="loading"
        aria-label="Muat ulang CAPTCHA"
        @click="refresh"
      >
        <q-tooltip>Muat ulang kode</q-tooltip>
      </q-btn>

      <input
        :value="modelValue"
        type="text"
        class="captcha-input"
        :class="{ 'is-compact': compact }"
        placeholder="Ketik 5 kode"
        maxlength="10"
        autocomplete="off"
        autocapitalize="characters"
        spellcheck="false"
        required
        @input="onInput"
      />
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { api } from 'src/boot/axios'

defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  compact: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'update:captchaKey'])

const loading = ref(false)
const captchaImage = ref('')

function onInput(event) {
  emit('update:modelValue', String(event.target.value || '').toUpperCase())
}

async function refresh() {
  loading.value = true
  try {
    const { data } = await api.get('/auth/captcha')
    captchaImage.value = data.data?.captcha_image || ''
    emit('update:captchaKey', data.data?.captcha_key || '')
    emit('update:modelValue', '')
  } finally {
    loading.value = false
  }
}

onMounted(refresh)

defineExpose({ refresh })
</script>

<style scoped lang="scss">
.captcha-block {
  width: 100%;
}

.field-label {
  display: block;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.07em;
  color: #6b7280;
  margin-bottom: 5px;
}

.captcha-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.captcha-image-wrap {
  flex: 0 0 auto;
  height: 44px;
  min-width: 144px;
  border-radius: 11px;
  border: 1.5px solid rgba(24, 26, 23, 0.1);
  background: #f0f2ef;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  &.is-compact {
    height: 38px;
    min-width: 132px;
  }
}

.captcha-img {
  display: block;
  height: 100%;
  width: auto;
  object-fit: contain;
  user-select: none;
}

.captcha-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.captcha-refresh-btn {
  flex: 0 0 auto;
}

.captcha-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 44px;
  padding: 0 12px;
  border-radius: 11px;
  border: 1.5px solid transparent;
  background: #f0f2ef;
  color: #181a17;
  font-size: 0.92rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-family: inherit;
  outline: none;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    box-shadow 0.15s ease;

  &.is-compact {
    height: 38px;
    padding: 0 10px;
    font-size: 0.85rem;
  }

  &::placeholder {
    color: #9ca3af;
    font-weight: 500;
    letter-spacing: normal;
    text-transform: none;
  }

  &:focus {
    background: #ffffff;
    border-color: #181a17;
    box-shadow: 0 0 0 3px rgba(184, 242, 0, 0.35);
  }
}
</style>
