<script setup lang="ts">
const props = defineProps<{ error: { statusCode?: number } }>()
const missing = computed(() => props.error?.statusCode === 404)
useHead({ title: missing.value ? 'claudia rhys — lost' : 'claudia rhys — something broke' })
</script>

<template>
  <main class="flex min-h-dvh flex-col items-center justify-center gap-24 overflow-x-clip p-20 text-center">
    <p class="font-display text-[9rem] leading-none font-bold tracking-[0.1em] text-red phone:text-[6rem]">{{ missing ? '404' : error?.statusCode || 'oops' }}</p>
    <h1 class="text-[1.4rem] leading-normal tracking-[0.1rem]">{{ missing ? 'this page wandered off into the woods.' : 'something came loose.' }}</h1>
    <a class="btn" href="/">back to the start</a>
  </main>
</template>
