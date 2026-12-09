<script setup lang="ts">
const { site, narratives: page, writings, reels } = await useContent()
usePageSeo(site, page, '/narratives/')

const featured = computed(() => writings.find((w: any) => w.featured) ?? writings[0])
const others = computed(() => writings.filter((w: any) => w !== featured.value))
const left = computed(() => others.value.filter((_: any, i: number) => i % 2 === 0))
const right = computed(() => others.value.filter((_: any, i: number) => i % 2 === 1))
</script>

<template>
  <main class="writing">
    <PageBackdrop :image="page.background" :opacity="page.background_opacity" />
    <div class="canvas">
      <header class="head">
        <h1 class="head__heading enter-zoom" style="--d: 0.05s"><Pic :image="page.heading" :dw="746" :pw="290" eager /></h1>
        <RichText class="head__intro t-body enter" style="--d: 0.2s" :blocks="page.intro" />
        <a v-if="page.cta_url" class="btn head__cta enter" style="--d: 0.3s" :href="page.cta_url" target="_blank" rel="noopener">{{ page.cta_label }}</a>
      </header>

      <section class="pieces enter" style="--d: 0.3s" aria-label="writing">
        <div class="pieces__col">
          <WritingCard v-for="w in left" :key="w.slug" :piece="w" />
        </div>
        <WritingCard v-if="featured" :piece="featured" featured class="pieces__feature" />
        <div class="pieces__col">
          <WritingCard v-for="w in right" :key="w.slug" :piece="w" />
        </div>
      </section>

      <section v-if="reels.length" class="reels" aria-label="reels">
        <h2 v-reveal class="reveal reels__heading"><Pic :image="page.reel_heading" :dw="224" :pw="161" /></h2>
        <ul class="reels__row">
          <li v-for="r in reels" :key="r.slug" v-reveal class="reveal"><ReelPlayer :reel="r" /></li>
        </ul>
      </section>

      <RichText v-reveal class="reveal outro accent" :blocks="page.outro" />
    </div>
  </main>
</template>

<style scoped>
.writing { position: relative; padding-bottom: 11.6rem; }
.canvas { z-index: 1; }

.head { padding-top: 10.1rem; text-align: center; }
.head__heading { width: 74.6rem; margin: 0 auto; }
.head__heading :deep(img), .reels__heading :deep(img) { width: 100%; }
.head__intro { width: 54rem; margin: 2.1rem auto 0; }
.head__cta { margin-top: 5.8rem; }

.pieces {
  width: 85.9rem; margin: 3.9rem auto 0;
  display: grid; grid-template-columns: 21rem 37rem 21rem; justify-content: space-between; align-items: start;
}
.pieces__col { display: grid; row-gap: 7.3rem; }
.pieces__feature { margin-top: 2.8rem; }

.reels { margin-top: 6.9rem; }
.reels__heading { width: 22.4rem; margin: 0 auto; }
.reels__row {
  list-style: none; padding: 0; width: 85.1rem; margin: 5.1rem auto 0;
  display: flex; justify-content: space-between;
}
.reels__row > li { width: 14.6rem; }
.reels__row > li:nth-child(even) { margin-top: -3.5rem; }

.outro { width: 29.6rem; margin: 7.1rem auto 0; text-align: center; font-size: 1.4rem; line-height: 2rem; letter-spacing: 0; }

@media (max-width: 760px) {
  .writing { padding-bottom: 5rem; }
  .head { padding-top: 11.9rem; }
  .head__heading { width: 29rem; }
  .head__intro { width: 30.2rem; }
  .head__cta { margin-top: 2.8rem; }
  .pieces { width: 21.4rem; grid-template-columns: 1fr; row-gap: 5rem; margin-top: 5rem; }
  .pieces__col { row-gap: 5rem; }
  .pieces__feature { order: -1; margin-top: 0; }
  .reels { margin-top: 7rem; }
  .reels__heading { width: 16.1rem; }
  .reels__row { width: 28.8rem; flex-wrap: wrap; justify-content: center; gap: 1.6rem 1.8rem; margin-top: 2rem; }
  .reels__row > li { width: 13.5rem; }
  .reels__row > li:nth-child(even) { margin-top: 0; }
  .outro { margin-top: 5rem; }
}
</style>
