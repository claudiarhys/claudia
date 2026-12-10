<script setup lang="ts">
// `hand`: extra classes for single parts of the card. The original's cards were set by hand, each a little
// differently, and the page uses this to put each one back where it was (see pages/narratives.vue).
type Part = 'card' | 'picture' | 'title' | 'tagline' | 'excerpt' | 'button'
const props = withDefaults(defineProps<{ piece: Record<string, any>, featured?: boolean, hand?: Partial<Record<Part, string>> }>(), { hand: () => ({}) })

// On the desktop canvas a small card with an excerpt is a frame, as on the original: the excerpt starts 54 below
// the picture whether the title takes one line or two, and the button sits at the foot, 288 from the top.
// Longer text pushes both down.
const framed = computed(() => !props.featured && !!props.piece.excerpt)
</script>

<template>
  <article class="flex flex-col items-center text-center" :class="[framed && 'desk:min-h-288', hand.card]">
    <a class="group block w-full overflow-hidden" :class="[featured ? 'aspect-370/239' : 'aspect-210/136', hand.picture]" :href="piece.url" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
      <Pic class="size-full object-cover transition-transform duration-400 ease-soft group-hover:scale-103" :image="piece.image" :dw="featured ? 370 : 210" :pw="214" alt="" />
    </a>
    <template v-if="featured">
      <h2 class="mt-[1.833rem] font-display text-[2rem] leading-20 font-bold tracking-[0.2rem] text-balance phone:mt-23 phone:text-[1.7rem] phone:leading-18" :class="hand.title">{{ piece.title }}</h2>
      <p v-if="piece.tagline" class="mt-[0.867rem] w-296 max-w-full text-[0.8rem] leading-10 tracking-normal text-red phone:mt-5 phone:w-full phone:leading-11.5" :class="hand.tagline">{{ piece.tagline }}</p>
      <p v-if="piece.excerpt" class="mt-11 w-296 max-w-full text-[1rem] leading-14 tracking-normal whitespace-pre-line phone:mt-13 phone:w-full phone:leading-13" :class="hand.excerpt">{{ piece.excerpt }}</p>
    </template>
    <template v-else>
      <!-- title and tagline: a box of its own on the desktop canvas only, a little wider than the picture as it was there -->
      <div class="contents desk:-mx-2 desk:flow-root desk:w-214" :class="framed && 'desk:min-h-54 desk:pb-8'">
        <h2 class="mt-8 text-[0.9rem] leading-12 tracking-[0.2rem] text-balance phone:text-[1rem] phone:leading-13" :class="hand.title">{{ piece.title }}</h2>
        <p v-if="piece.tagline" class="mt-4 text-[0.8rem] leading-10 tracking-normal text-red phone:mt-2 phone:text-[0.85rem] phone:leading-11.5" :class="hand.tagline">{{ piece.tagline }}</p>
      </div>
      <p v-if="piece.excerpt" class="w-192 max-w-full text-[0.8rem] leading-11 tracking-normal whitespace-pre-line desk:mb-15 phone:mt-13 phone:text-[0.85rem] phone:leading-11.5" :class="hand.excerpt">{{ piece.excerpt }}</p>
    </template>
    <a
      class="btn h-17 leading-17 desk:w-86 desk:px-0 desk:pl-1 phone:mt-16" :class="[featured ? 'desk:mt-17' : framed ? 'desk:mt-auto' : 'desk:mt-14', hand.button]"
      :href="piece.url" target="_blank" rel="noopener"
    >{{ piece.link_label }}<span class="sr-only">: {{ piece.title }}</span></a>
  </article>
</template>
