<script setup lang="ts">
const { site, manifesto: page } = await useContent()
usePageSeo(site, page, '/manifesto/')

// same order as the original stack: substack, tumblr, instagram
const socials = computed(() => ['substack', 'tumblr', 'instagram']
  .map(label => (site.socials ?? []).find((s: any) => s.label === label)).filter(Boolean))
</script>

<template>
  <main class="relative overflow-x-clip pb-110 phone:pb-50">
    <PageBackdrop :image="page.background" :opacity="page.background_opacity" />
    <div class="canvas z-1">
      <section class="relative h-469 phone:h-auto phone:px-16 phone:pt-73">
        <h1 class="pointer-events-none absolute top-20 left-138 w-746 animation-delay-50 motion-safe:animate-zoom-in phone:static phone:-mb-60 phone:w-284">
          <Pic class="w-full" :image="page.heading" :dw="746" :pw="284" eager />
        </h1>
        <div class="absolute top-184 left-139 w-280 text-[1rem] leading-13 tracking-normal animation-delay-200 motion-safe:animate-rise phone:relative phone:top-0 phone:left-0 phone:z-1 phone:w-270">
          <RichText class="*:first:mb-26" :blocks="page.bio" />
          <p class="mt-13 text-[0.8rem] text-red">{{ page.bio_note }}</p>
        </div>
        <ul class="absolute top-199 left-856 grid gap-y-13 animation-delay-300 motion-safe:animate-rise phone:static phone:mt-20 phone:flex phone:gap-10">
          <li v-for="s in socials" :key="s.label"><a class="dot" :href="s.url" target="_blank" rel="noopener" :aria-label="s.label">{{ s.short }}</a></li>
        </ul>
        <div class="absolute top-346 left-491 flex w-390 justify-between animation-delay-300 motion-safe:animate-rise phone:static phone:mt-24 phone:w-288" aria-hidden="true">
          <Pic class="w-184 phone:w-138" :image="page.woodcuts" :dw="187" :pw="138" alt="" />
          <Pic class="w-184 phone:w-138" :image="page.woodcuts" :dw="187" :pw="138" alt="" />
        </div>
      </section>

      <!-- Phone: the original left dark track names over the dark figure (unreadable), so here the
           artwork is shifted to show the parchment scroll and the tracks sit on it, as on desktop. -->
      <section class="relative h-505 animation-delay-350 motion-safe:animate-rise phone:mt-40 phone:h-425 phone:overflow-hidden">
        <div class="absolute top-25 left-158 w-746 phone:top-65 phone:-left-320 phone:w-620" aria-hidden="true">
          <Pic class="w-full phone:max-w-none" :image="page.playlist_art" :dw="746" :pw="620" alt="" />
        </div>
        <h2 class="absolute top-0 left-304 w-580 phone:-left-18 phone:w-318"><Pic class="w-full" :image="page.playlist_heading" :dw="580" :pw="318" /></h2>
        <RichText class="absolute top-129 right-140 w-320 text-right text-[1rem] leading-11 tracking-normal phone:top-106 phone:right-19 phone:w-295 phone:text-[0.9rem]" :blocks="page.playlist_intro" />
        <ol class="absolute top-199 right-167 w-260 text-right text-[1.2rem] leading-24 tracking-normal whitespace-nowrap text-ink phone:top-210 phone:right-60 phone:w-220 phone:text-[1rem] phone:leading-20">
          <li v-for="t in page.tracks" :key="t.title">
            <a class="transition-colors hover:text-red" :href="page.playlist_url" target="_blank" rel="noopener">{{ t.title }}<span aria-hidden="true"> † </span><span class="sr-only"> by </span>{{ t.artist }}</a>
          </li>
        </ol>
      </section>
    </div>
  </main>
</template>
