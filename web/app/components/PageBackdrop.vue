<script setup lang="ts">
// The faint full-window texture behind a page.
defineProps<{ image?: { src: string, width: number, height: number } | null, opacity?: number }>()
</script>

<template>
  <div v-if="image" class="backdrop" aria-hidden="true" :style="{ opacity: opacity ?? 1 }">
    <Pic :image="image" :dw="1024" full alt="" />
  </div>
</template>

<style scoped>
.backdrop { position: fixed; inset: 0; z-index: 0; pointer-events: none; }
.backdrop :deep(img) { width: 100%; height: 100%; object-fit: cover; }
</style>
