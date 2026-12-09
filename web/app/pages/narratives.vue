<script setup lang="ts">
const { site, narratives: page, writings, reels } = await useContent()
usePageSeo(site, page, '/narratives/')

const featured = computed(() => writings.find((w: any) => w.featured) ?? writings[0])
const others = computed(() => writings.filter((w: any) => w !== featured.value))
const left = computed(() => others.value.filter((_: any, i: number) => i % 2 === 0))
const right = computed(() => others.value.filter((_: any, i: number) => i % 2 === 1))
</script>

<template>
  <main class="relative overflow-x-clip pb-116 phone:pb-50">
    <PageBackdrop :image="page.background" :opacity="page.background_opacity" />
    <div class="canvas z-1">
      <header class="pt-101 text-center phone:pt-119">
        <h1 class="mx-auto w-746 animation-delay-50 motion-safe:animate-zoom-in phone:w-290"><Pic class="w-full" :image="page.heading" :dw="746" :pw="290" eager /></h1>
        <RichText class="mx-auto mt-21 w-540 text-body animation-delay-200 motion-safe:animate-rise phone:w-302" :blocks="page.intro" />
        <a v-if="page.cta_url" class="btn mt-58 animation-delay-300 motion-safe:animate-rise phone:mt-28" :href="page.cta_url" target="_blank" rel="noopener">{{ page.cta_label }}</a>
      </header>

      <section
        class="mx-auto mt-39 grid w-859 grid-cols-[21rem_37rem_21rem] items-start justify-between animation-delay-300 motion-safe:animate-rise phone:mt-50 phone:w-214 phone:grid-cols-[1fr] phone:gap-y-50"
        aria-label="writing"
      >
        <div class="grid gap-y-73 phone:gap-y-50">
          <WritingCard v-for="w in left" :key="w.slug" :piece="w" />
        </div>
        <WritingCard v-if="featured" :piece="featured" featured class="mt-28 phone:-order-1 phone:mt-0" />
        <div class="grid gap-y-73 phone:gap-y-50">
          <WritingCard v-for="w in right" :key="w.slug" :piece="w" />
        </div>
      </section>

      <section v-if="reels.length" class="mt-69 phone:mt-70" aria-label="reels">
        <h2 v-reveal class="reveal mx-auto w-224 phone:w-161"><Pic class="w-full" :image="page.reel_heading" :dw="224" :pw="161" /></h2>
        <ul class="mx-auto mt-51 flex w-851 justify-between phone:mt-20 phone:w-288 phone:flex-wrap phone:justify-center phone:gap-x-18 phone:gap-y-16">
          <li v-for="r in reels" :key="r.slug" v-reveal class="reveal w-146 desk:even:-mt-35 phone:w-135"><ReelPlayer :reel="r" /></li>
        </ul>
      </section>

      <RichText v-reveal class="reveal mx-auto mt-71 w-296 text-center text-[1.4rem] leading-20 tracking-normal text-red phone:mt-50" :blocks="page.outro" />
    </div>
  </main>
</template>
