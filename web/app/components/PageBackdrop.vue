<script setup lang="ts">
// The faint full-window texture behind a page.
defineProps<{ image?: { src: string, width: number, height: number } | null, opacity?: number }>()
</script>

<template>
  <div v-if="image" class="pointer-events-none fixed inset-0 z-0" aria-hidden="true" :style="{ opacity: opacity ?? 1 }">
    <Pic class="size-full object-cover" :image="image" :dw="1024" full alt="" />
  </div>
</template>
