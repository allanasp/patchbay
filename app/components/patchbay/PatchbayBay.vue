<script setup lang="ts">
import type { PatchBay } from '~/types/patchbay'

const props = defineProps<{
  bay: PatchBay
  bi: number
}>()

const store = usePatchbayStore()

function updateBayName(v: string) {
  store.updateBayName(props.bi, v)
}

function removeBay() {
  if (!confirm(`Remove Bay ${props.bi + 1}?`)) return
  store.removeBay(props.bi)
}
</script>

<template>
  <div class="overflow-hidden rounded-sm shadow-lg">
    <div
      class="flex items-center gap-2.5 border-b-2 border-[#111] px-3 py-1.5"
      :style="{ background: 'var(--pb-chassis)' }"
    >
      <span
        class="whitespace-nowrap text-[8px] font-semibold tracking-[0.22em]"
        :style="{ color: 'var(--pb-text-dim)' }"
      >
        BAY {{ bi + 1 }}
      </span>
      <input
        :value="bay.name"
        type="text"
        class="w-[480px] border-b border-transparent bg-transparent pb-0 font-mono text-[10px] font-normal uppercase tracking-wide outline-none focus:border-[var(--pb-full)] focus:text-white"
        @input="(e) => updateBayName((e.target as HTMLInputElement).value)"
      >
      <div class="ml-auto flex gap-1">
        <UButton
          variant="ghost"
          size="xs"
          color="red"
          class="uppercase tracking-wider"
          @click="removeBay"
        >
          REMOVE
        </UButton>
      </div>
    </div>
    <div
      class="border-t border-white/50 px-3 py-2 pb-3"
      :style="{ background: 'var(--pb-faceplate)' }"
    >
      <PatchbayFaceplate :bay="bay" :bi="bi" />
    </div>
  </div>
</template>
