<script setup lang="ts">
defineProps<{ piece: Record<string, any>, featured?: boolean }>()
</script>

<template>
  <article class="flex flex-col items-center text-center">
    <a class="group block w-full overflow-hidden" :class="featured ? 'aspect-370/239' : 'aspect-210/136'" :href="piece.url" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
      <Pic class="size-full object-cover transition-transform duration-400 ease-soft group-hover:scale-103" :image="piece.image" :dw="featured ? 370 : 210" :pw="214" alt="" />
    </a>
    <template v-if="featured">
      <h2 class="mt-23 font-display text-[2rem] leading-20 font-bold tracking-[0.2rem] text-balance phone:text-[1.7rem] phone:leading-18">{{ piece.title }}</h2>
      <p v-if="piece.tagline" class="mt-5 w-296 max-w-full text-[0.8rem] leading-10 tracking-normal text-red phone:w-full phone:leading-11.5">{{ piece.tagline }}</p>
      <p v-if="piece.excerpt" class="mt-13 w-296 max-w-full text-[1rem] leading-13 tracking-normal whitespace-pre-line phone:w-full">{{ piece.excerpt }}</p>
    </template>
    <template v-else>
      <h2 class="mt-8 text-[0.9rem] leading-12 tracking-[0.2rem] text-balance phone:text-[1rem] phone:leading-13">{{ piece.title }}</h2>
      <p v-if="piece.tagline" class="mt-2 text-[0.75rem] leading-10 tracking-normal text-red phone:text-[0.85rem] phone:leading-11.5">{{ piece.tagline }}</p>
      <p v-if="piece.excerpt" class="mt-13 w-192 max-w-full text-[0.8rem] leading-11 tracking-normal whitespace-pre-line phone:text-[0.85rem] phone:leading-11.5">{{ piece.excerpt }}</p>
    </template>
    <a class="btn mt-16 h-17" :href="piece.url" target="_blank" rel="noopener">{{ piece.link_label }}<span class="sr-only">: {{ piece.title }}</span></a>
  </article>
</template>
