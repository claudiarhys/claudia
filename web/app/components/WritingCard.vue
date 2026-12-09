<script setup lang="ts">
defineProps<{ piece: Record<string, any>, featured?: boolean }>()
</script>

<template>
  <article class="piece" :class="{ 'piece--featured': featured }">
    <a class="piece__cover" :href="piece.url" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
      <Pic :image="piece.image" :dw="featured ? 370 : 210" :pw="214" alt="" />
    </a>
    <h2 class="piece__title">{{ piece.title }}</h2>
    <p v-if="piece.tagline" class="piece__tagline accent">{{ piece.tagline }}</p>
    <p v-if="piece.excerpt" class="piece__excerpt">{{ piece.excerpt }}</p>
    <a class="btn piece__more" :href="piece.url" target="_blank" rel="noopener">{{ piece.link_label }}<span class="sr-only">: {{ piece.title }}</span></a>
  </article>
</template>

<style scoped>
.piece { text-align: center; display: flex; flex-direction: column; align-items: center; }
.piece__cover { display: block; width: 100%; aspect-ratio: 210 / 136; overflow: hidden; }
.piece__cover :deep(img) { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s var(--ease); }
.piece__cover:hover :deep(img) { transform: scale(1.03); }
.piece__title { margin-top: 0.8rem; font-size: 0.9rem; line-height: 1.2rem; letter-spacing: 0.2rem; text-wrap: balance; }
.piece__tagline { margin-top: 0.2rem; font-size: 0.75rem; line-height: 1rem; letter-spacing: 0; }
.piece__excerpt { width: 19.2rem; max-width: 100%; margin-top: 1.3rem; font-size: 0.8rem; line-height: 1.1rem; letter-spacing: 0; white-space: pre-line; }
.piece__more { margin-top: 1.6rem; height: 1.7rem; }

.piece--featured .piece__cover { aspect-ratio: 370 / 239; }
.piece--featured .piece__title { margin-top: 2.3rem; font-family: var(--display); font-weight: 700; font-size: 2rem; line-height: 2rem; }
.piece--featured .piece__tagline { width: 29.6rem; max-width: 100%; margin-top: 0.5rem; font-size: 0.8rem; }
.piece--featured .piece__excerpt { width: 29.6rem; font-size: 1rem; line-height: 1.3rem; }

@media (max-width: 760px) {
  .piece__title { font-size: 1rem; line-height: 1.3rem; }
  .piece__tagline, .piece__excerpt { font-size: 0.85rem; line-height: 1.15rem; }
  .piece--featured .piece__title { font-size: 1.7rem; line-height: 1.8rem; }
  .piece--featured .piece__tagline, .piece--featured .piece__excerpt { width: 100%; }
}
</style>
