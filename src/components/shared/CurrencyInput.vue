<template>
  <q-input
    ref="inputRef"
    :model-value="displayValue"
    inputmode="numeric"
    :placeholder="placeholder"
    v-bind="$attrs"
    @update:model-value="onInput"
  />
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: {
    type: [Number, String],
    default: 0
  },
  placeholder: {
    type: String,
    default: '0'
  }
})

const emit = defineEmits(['update:modelValue'])

const inputRef = ref(null)
const typedZero = ref(false)

function formatNumber(num) {
  return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const displayValue = computed(() => {
  const num = Number(props.modelValue || 0)
  if (!num) return typedZero.value ? '0' : ''
  return formatNumber(num)
})

function onInput(val) {
  const str = String(val ?? '')
  const el = inputRef.value?.nativeEl
  const selectionStart = el ? el.selectionStart : str.length
  const digitsBeforeCursor = str.slice(0, selectionStart).replace(/\D/g, '').length

  const digits = str.replace(/\D/g, '')
  if (digits === '') {
    typedZero.value = false
    emit('update:modelValue', 0)
    return
  }

  const numeric = Number(digits)
  typedZero.value = numeric === 0
  emit('update:modelValue', numeric)

  nextTick(() => {
    if (!el) return
    const formatted = numeric === 0 ? '0' : formatNumber(numeric)
    let newPos = 0
    let seenDigits = 0
    while (newPos < formatted.length && seenDigits < digitsBeforeCursor) {
      if (/\d/.test(formatted[newPos])) {
        seenDigits += 1
      }
      newPos += 1
    }
    el.setSelectionRange(newPos, newPos)
  })
}
</script>
