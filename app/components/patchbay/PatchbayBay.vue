<script setup lang="ts">
import type { PatchBay } from '~/types/patchbay'

const props = defineProps<{
  bay: PatchBay
  bi: number
}>()

const store = usePatchbayStore()
const confirmRemove = ref(false)

function updateBayName(v: string) {
  store.updateBayName(props.bi, v)
}

function removeBay() {
  confirmRemove.value = false
  store.removeBay(props.bi)
}
</script>

<template>
  <section class="bay" :aria-label="`Bay ${bi + 1}`">
    <div class="bay__head">
      <span class="bay__num">BAY {{ bi + 1 }}</span>
      <label :for="`bay-name-${bay.id}`" class="sr-only">Navn på bay {{ bi + 1 }}</label>
      <input
        :id="`bay-name-${bay.id}`"
        :value="bay.name"
        type="text"
        class="bay__name"
        spellcheck="false"
        @input="(e) => updateBayName((e.target as HTMLInputElement).value)"
      >
      <button type="button" class="bay__remove" @click="confirmRemove = true">
        Fjern
      </button>
    </div>
    <div class="bay__face">
      <PatchbayFaceplate :bay="bay" :bi="bi" />
    </div>

    <GTModal
      :open="confirmRemove"
      :title="`Fjern bay ${bi + 1}?`"
      @update:open="(v: boolean) => (confirmRemove = v)"
    >
      <p>Alle stik i denne bay forsvinder. Det kan ikke fortrydes.</p>
      <template #footer>
        <GTButton variant="outlined" size="sm" @click="confirmRemove = false">
          Fortryd
        </GTButton>
        <GTButton variant="negative" size="sm" @click="removeBay">
          Fjern bay
        </GTButton>
      </template>
    </GTModal>
  </section>
</template>

<style scoped>
.bay {
  overflow: hidden;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45);
}

.bay__head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: var(--pb-chassis);
  border-bottom: 2px solid #050505;
}

.bay__num {
  color: var(--pb-text-dim);
  font-family: 'Staatliches', sans-serif;
  font-size: 15px;
  letter-spacing: 0.14em;
  white-space: nowrap;
}

.bay__name {
  flex: 1 1 auto;
  min-width: 0;
  background: transparent;
  border: 0;
  border-bottom: 1px solid transparent;
  color: var(--pb-text);
  font: inherit;
  font-size: 13px;
  letter-spacing: 0.04em;
  text-overflow: ellipsis;
  text-transform: uppercase;
  outline: none;
}

.bay__name:focus {
  border-bottom-color: var(--pb-full);
}

.bay__remove {
  flex: none;
  padding: 4px 8px;
  background: transparent;
  border: 1px solid transparent;
  color: var(--pb-text-dim);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.bay__remove:hover,
.bay__remove:focus-visible {
  border-color: var(--pb-red);
  color: var(--pb-red);
}

.bay__face {
  padding: 8px 12px 12px;
  background: var(--pb-faceplate);
  border-top: 1px solid rgba(255, 255, 255, 0.5);
}
</style>
