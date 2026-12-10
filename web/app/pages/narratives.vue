<script setup lang="ts">
const { site, narratives: page, writings, reels } = await useContent()
usePageSeo(site, page, '/narratives/')

const featured = computed(() => writings.find((w: any) => w.featured) ?? writings[0])
const others = computed(() => writings.filter((w: any) => w !== featured.value))
const left = computed(() => others.value.filter((_: any, i: number) => i % 2 === 0))
const right = computed(() => others.value.filter((_: any, i: number) => i % 2 === 1))

// The original's cards and reels were set by hand, each a little off the grid. This is what each one needs on the
// desktop canvas to sit exactly where it did there, by position; anything added later simply follows the grid.
const hand = {
  left: [
    // its tagline was set a size smaller, and its excerpt 2 lower
    { tagline: 'desk:translate-y-[0.033rem] desk:text-[0.7rem]', excerpt: 'desk:translate-y-2' },
    { tagline: 'desk:-translate-x-2 desk:-translate-y-0.5', button: 'desk:h-16 desk:leading-16' },
  ],
  right: [
    { tagline: 'desk:translate-y-2' },
    // the whole card a little to the left, with a picture 2 shorter
    { card: 'desk:-translate-x-[0.225rem]', picture: 'desk:my-1 desk:aspect-210/134 desk:translate-x-0.5' },
  ],
}
// the reels were not evenly spaced, and the second one's play mark is ink where the others' are red
const reelHand = ['text-red', 'text-ink desk:left-[1.075rem]', 'text-red desk:left-7.5', 'text-red desk:-left-[0.175rem]']
</script>

<template>
  <main class="relative overflow-x-clip pb-116 phone:pb-50">
    <PageBackdrop :image="page.background" :opacity="page.background_opacity" />
    <div class="canvas z-1">
      <!-- nothing here is quite centred on the original: the lettering sits 1 to the left, the words 2 and the button 2.5 to the right -->
      <header class="pt-101 text-center phone:pt-119">
        <h1 class="ml-138 h-150 w-746 animation-delay-500 motion-safe:animate-loom phone:mx-auto phone:h-auto phone:w-290">
          <Pic class="w-full desk:h-full desk:object-cover" :image="page.heading" :dw="746" :pw="290" eager />
        </h1>
        <RichText class="mt-21 ml-244 w-540 text-body animation-delay-500 motion-safe:animate-fade phone:mx-auto phone:w-302" :blocks="page.intro" />
        <a
          v-if="page.cta_url" class="btn relative mt-58 animation-delay-500 motion-safe:animate-fade desk:left-2.5 desk:w-189 desk:px-0 desk:pl-1 phone:mt-28"
          :href="page.cta_url" target="_blank" rel="noopener"
        >{{ page.cta_label }}</a>
      </header>

      <!-- desktop: columns at 85, 327 and 731.75; the left one starts half a pixel lower -->
      <section
        class="mt-39 ml-85 grid w-854 grid-cols-[21rem_37rem_21rem] items-start gap-x-32 animation-delay-500 motion-safe:animate-fade phone:mx-auto phone:mt-50 phone:w-214 phone:grid-cols-[1fr] phone:gap-y-50"
        aria-label="writing"
      >
        <div class="grid gap-y-66 desk:mt-0.5 phone:gap-y-50">
          <WritingCard v-for="(w, i) in left" :key="w.slug" :piece="w" :hand="hand.left[i]" />
        </div>
        <WritingCard v-if="featured" :piece="featured" featured class="mt-28 phone:-order-1 phone:mt-0" />
        <div class="grid gap-y-66 desk:relative desk:left-[0.275rem] phone:gap-y-50">
          <WritingCard v-for="(w, i) in right" :key="w.slug" :piece="w" :hand="hand.right[i]" />
        </div>
      </section>

      <!-- Desktop: the reels and their heading fade in as one, following the scroll. Phone: piece by piece. -->
      <section v-if="reels.length" v-reveal.scroll="{ span: 375, ease: 'in' }" class="mt-69 desk:reveal phone:mt-70" aria-label="reels">
        <h2 v-reveal class="ml-398 w-224 phone:reveal phone:mx-auto phone:w-161"><Pic class="w-full" :image="page.reel_heading" :dw="224" :pw="161" /></h2>
        <ul class="mt-51 ml-86 flex w-851 justify-between phone:mx-auto phone:mt-20 phone:w-288 phone:flex-wrap phone:justify-center phone:gap-x-18 phone:gap-y-16">
          <li v-for="(r, i) in reels" :key="r.slug" v-reveal class="relative w-146 desk:even:-mt-35 phone:reveal phone:w-135" :class="reelHand[i] ?? 'text-red'"><ReelPlayer :reel="r" /></li>
        </ul>
      </section>

      <!-- on the desktop canvas this shrinks towards 90% as it comes up the window, instead of fading in -->
      <RichText
        v-reveal.scroll="{ span: 300, ease: 'both', scale: 0.9 }" class="mx-auto mt-71 w-296 text-center text-[1.4rem] leading-20 tracking-normal text-red phone:reveal phone:mt-50"
        link="desk:link-dots-lit phone:link-dotted" :blocks="page.outro"
      />
    </div>
  </main>
</template>
