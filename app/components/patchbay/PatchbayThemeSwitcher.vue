<script setup lang="ts">
import type { PatchbayTheme } from '~/types/patchbay'

const { setTheme, loadTheme } = useTheme()
const store = usePatchbayStore()

const themes: { id: PatchbayTheme; title: string; bg: string; ring: string }[] = [
  { id: '', title: 'Amber', bg: '#d4cfc6', ring: '#2a2a2a' },
  { id: 't-green', title: 'Phosphor', bg: '#1a2a1a', ring: '#00ff88' },
  { id: 't-blue', title: 'Slate', bg: '#c8d6e8', ring: '#0d1117' },
  { id: 't-tape', title: 'Warm Tape', bg: '#c8a87a', ring: '#2a1e0e' },
  { id: 't-paper', title: 'Paper', bg: '#faf8f4', ring: '#2a2520' },
]

onMounted(loadTheme)

function select(t: PatchbayTheme) {
  setTheme(t)
}
</script>

<template>
  <div class="flex gap-1.5 items-center">
    <button
      v-for="t in themes"
      :key="t.id"
      type="button"
      class="h-4 w-4 shrink-0 rounded-full border-2 border-transparent transition-all hover:scale-110"
      :class="{ 'border-current': store.theme === t.id }"
      :style="{
        background: t.bg,
        boxShadow: `inset 0 0 0 3px ${t.ring}`,
      }"
      :title="t.title"
      @click="select(t.id)"
    />
  </div>
</template>
