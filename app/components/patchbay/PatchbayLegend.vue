<template>
  <div class="mb-3.5 flex flex-wrap items-center gap-3.5">
    <div class="flex items-center gap-1.5 text-[8px] uppercase tracking-wider" :style="{ color: 'var(--pb-text-dim)' }">
      <div class="h-1.5 w-1.5 shrink-0 rounded-full" :style="{ background: 'var(--pb-mic-dot)' }" />
      MIC
    </div>
    <div class="flex items-center gap-1.5 text-[8px] uppercase tracking-wider" :style="{ color: 'var(--pb-text-dim)' }">
      <div class="h-1.5 w-1.5 shrink-0 rounded-full" :style="{ background: 'var(--pb-line-dot)' }" />
      LINE
    </div>
    <div class="flex items-center gap-1.5 text-[8px] uppercase tracking-wider" :style="{ color: 'var(--pb-text-dim)' }">
      <div class="h-1.5 w-1.5 shrink-0 rounded-full" :style="{ background: 'var(--pb-inst-dot)' }" />
      INST
    </div>
    <div class="flex items-center gap-1.5 text-[8px] uppercase tracking-wider" :style="{ color: 'var(--pb-text-dim)' }">
      <div class="h-1.5 w-1.5 shrink-0 rounded-full" :style="{ background: 'var(--pb-cv-dot)' }" />
      CV
    </div>
    <div class="mx-0.5 h-3 w-px" :style="{ background: 'var(--pb-border)' }" />
    <div class="flex items-center gap-1.5 text-[8px] uppercase tracking-wider" :style="{ color: 'var(--pb-text-dim)' }">
      <div class="h-0.5 w-[18px]" :style="{ background: 'var(--pb-full)' }" />
      FULL NORMAL
    </div>
    <div class="flex items-center gap-1.5 text-[8px] uppercase tracking-wider" :style="{ color: 'var(--pb-text-dim)' }">
      <div class="h-px w-[18px] border-t-2 border-dashed" :style="{ borderColor: 'var(--pb-half)' }" />
      HALF NORMAL
    </div>
    <div class="mx-0.5 h-3 w-px" :style="{ background: 'var(--pb-border)' }" />
    <div class="text-[8px] uppercase" :style="{ color: 'var(--pb-ok)' }">■ FULL</div>
    <div class="text-[8px] uppercase" :style="{ color: 'var(--pb-warn)' }">■ HAS SPARES</div>
    <div class="text-[8px] uppercase" :style="{ color: 'var(--pb-red)' }">■ OVER 24</div>
    <div class="mx-0.5 h-3 w-px" :style="{ background: 'var(--pb-border)' }" />
    <div class="text-[8px] uppercase tracking-wider" :style="{ color: 'var(--pb-text-dim)' }">
      CLICK=SELECT · DBLCLICK=EDIT · DRAG=SWAP
    </div>
  </div>
</template>
