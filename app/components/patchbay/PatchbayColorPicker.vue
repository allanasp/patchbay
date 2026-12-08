<script setup lang="ts">
import { DEVICE_COLOR_KEYS, DEVICE_PALETTE } from '~/types/patchbay'

/* The palette as swatches, plus the browser's own picker for any other colour */
const props = defineProps<{
  modelValue: string
  label: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const { t } = useI18n()

const custom = computed(() => !DEVICE_PALETTE.includes(props.modelValue))

function colorName(c: string) {
  const key = DEVICE_COLOR_KEYS[c]
  return key ? t(`colors.${key}`) : c
}
</script>

<template>
  <div class="picker" role="group" :aria-label="label">
    <button
      v-for="c in DEVICE_PALETTE"
      :key="c"
      type="button"
      class="picker__swatch"
      :style="{ background: c }"
      :aria-label="colorName(c)"
      :title="colorName(c)"
      :aria-pressed="modelValue === c"
      @click="emit('update:modelValue', c)"
    />
    <label class="picker__swatch picker__custom" :class="{ 'picker__custom--on': custom }" :style="{ background: custom ? modelValue : undefined }">
      <span class="sr-only">{{ t('details.colorPicker.custom') }}</span>
      <input
        type="color"
        :value="modelValue"
        @input="(e) => emit('update:modelValue', (e.target as HTMLInputElement).value)"
      >
      <span v-if="!custom" aria-hidden="true">+</span>
    </label>
  </div>
</template>

<style scoped>
.picker {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.picker__swatch {
  position: relative;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 2px solid transparent;
  /* Edge at 3:1 or more on the dark panel, so even a dark custom colour reads as a swatch */
  box-shadow: inset 0 0 0 1px #6e6b62;
  cursor: pointer;
}

.picker__swatch[aria-pressed='true'],
.picker__custom--on {
  border-color: var(--pb-text);
  box-shadow: inset 0 0 0 2px var(--pb-bg);
}

.picker__swatch:focus-visible,
.picker__custom:focus-within {
  outline: 2px solid var(--pb-accent);
  outline-offset: 1px;
}

.picker__custom {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--pb-text-dim);
  font-size: 16px;
}

.picker__custom input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}
</style>
