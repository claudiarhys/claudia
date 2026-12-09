<script setup lang="ts">
const props = defineProps<{ error: { statusCode?: number } }>()
const missing = computed(() => props.error?.statusCode === 404)
useHead({ title: missing.value ? 'claudia rhys — lost' : 'claudia rhys — something broke' })
</script>

<template>
  <main class="lost">
    <p class="lost__code">{{ missing ? '404' : error?.statusCode || 'oops' }}</p>
    <h1>{{ missing ? 'this page wandered off into the woods.' : 'something came loose.' }}</h1>
    <a class="btn" href="/">back to the start</a>
  </main>
</template>

<style scoped>
.lost {
  min-height: 100vh; min-height: 100dvh; padding: 2rem;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2.4rem; text-align: center;
}
.lost__code { font-family: var(--display); font-weight: 700; font-size: 9rem; line-height: 1; letter-spacing: 0.1em; color: var(--red); }
h1 { font-size: 1.4rem; line-height: 1.5; letter-spacing: 0.1rem; }
@media (max-width: 760px) { .lost__code { font-size: 6rem; } }
</style>
