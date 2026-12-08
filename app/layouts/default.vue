<template>
  <div class="app-shell">
    <slot />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  padding: 20px 20px 140px;
  background: var(--pb-bg);
  color: var(--pb-text);
}

@media print {
  .app-shell {
    min-height: 0;
    padding: 0;
    background: #fff;
  }
}

@media (max-width: 640px) {
  .app-shell {
    padding: 16px 12px 180px;
  }
}
</style>
