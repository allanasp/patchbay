<script setup lang="ts">
const signals = [
  { key: 'mic', label: 'Mic' },
  { key: 'line', label: 'Line' },
  { key: 'inst', label: 'Inst' },
  { key: 'cv', label: 'CV' },
]
</script>

<template>
  <div class="legend">
    <ul class="legend__group" aria-label="Signaltyper">
      <li v-for="s in signals" :key="s.key">
        <span class="legend__dot" :style="{ background: `var(--pb-${s.key}-dot)` }" />
        {{ s.label }}
      </li>
    </ul>
    <ul class="legend__group" aria-label="Normaling">
      <li><span class="legend__line" /> Full normal</li>
      <li><span class="legend__line legend__line--half" /> Half normal</li>
    </ul>
    <ul class="legend__group" aria-label="Pladsmærker">
      <li><span class="legend__sq" :style="{ background: 'var(--pb-ok)' }" /> Fuld række</li>
      <li><span class="legend__sq" :style="{ background: 'var(--pb-warn)' }" /> Ledige stik</li>
      <li><span class="legend__sq" :style="{ background: 'var(--pb-red)' }" /> Over 24</li>
    </ul>
    <p class="legend__help">
      <span class="legend__desk">Klik vælger, shift-klik eller træk vælger flere, dobbeltklik redigerer, træk og slip bytter.</span>
      <span class="legend__touch">Tryk på et stik for at vælge og redigere det.</span>
    </p>
  </div>
</template>

<style scoped>
.legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 24px;
  margin-bottom: 16px;
  color: var(--pb-text-dim);
  font-size: 13px;
}

.legend__group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.legend__group li {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.legend__line {
  width: 18px;
  height: 0;
  border-top: 2px solid var(--pb-full);
}

.legend__line--half {
  border-top: 2px dashed var(--pb-half);
}

.legend__sq {
  width: 8px;
  height: 8px;
}

.legend__help {
  margin: 0;
}

.legend__touch {
  display: none;
}

@media (hover: none) {
  .legend__desk { display: none; }
  .legend__touch { display: inline; }
}
</style>
