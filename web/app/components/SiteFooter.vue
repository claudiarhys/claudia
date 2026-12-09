<script setup lang="ts">
defineProps<{ site: Record<string, any> }>()
</script>

<template>
  <footer class="foot">
    <span>{{ site.footer_left }}</span>
    <span lang="gd">{{ site.footer_center }}</span>
    <span>{{ site.footer_right }}</span>
  </footer>
</template>

<style scoped>
.foot {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 40;
  height: 4.8rem; padding: 0 2rem;
  display: grid; grid-template-columns: 1fr auto 1fr; align-items: center;
  background: var(--flame); color: var(--ink);
  font-family: var(--display); font-weight: 700; font-size: 1.4rem; letter-spacing: 0.265em; line-height: 1;
}
.foot span:last-child { text-align: right; }

@media (max-width: 760px) {
  .foot {
    position: relative; z-index: 2; height: auto; padding: 0.7rem 1rem 0.9rem;
    display: flex; justify-content: center; flex-wrap: wrap; gap: 0 0.7rem;
    font-size: 0.9rem; letter-spacing: 0.08rem; line-height: 1.4rem;
  }
  .foot span + span::before { content: '|'; margin-right: 0.7rem; }
}
</style>
