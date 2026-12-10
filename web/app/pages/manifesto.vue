<script setup lang="ts">
const { site, manifesto: page } = await useContent()
usePageSeo(site, page, '/manifesto/')

// same order as the original stack: substack, tumblr, instagram
const socials = computed(() => ['substack', 'tumblr', 'instagram']
  .map(label => (site.socials ?? []).find((s: any) => s.label === label)).filter(Boolean))

// The original's three dots were set by hand: the first is a pixel smaller, and the last sits 2 lower than an even stack would put it.
const dotHand = ['desk:size-24 desk:leading-24', '', 'desk:translate-y-2']
// Between a track and its artist, as typed on the original: two spaces, a dagger, three spaces (the phone canvas shows
// one each side). The body font has no dagger and the original named no other font, so it was drawn in the browser's
// own serif (Times). The dagger alone asks for that here: named next to the body font, the serif would come resized to match it.
const gap = ['  ', '   ']
</script>

<template>
  <main class="relative overflow-x-clip pb-111 phone:pb-50">
    <PageBackdrop :image="page.background" :opacity="page.background_opacity" />
    <div class="canvas z-1">
      <!-- The lettering, the words and the woodcuts arrive as one piece, from 256%; on the desktop canvas its middle is
           511 across and 231 down. The dots fade in once it has landed. Desktop stacking, from the back: the words and
           the first print, the lettering (its star lies over that print's corner), the second print, the dots. -->
      <section class="relative h-469 animation-delay-100 motion-safe:animate-loom desk:origin-[51.1rem_23.1rem] phone:h-auto phone:px-16 phone:pt-73">
        <h1 class="pointer-events-none absolute top-20 left-138 h-357 w-746 desk:z-1 phone:static phone:-mb-60 phone:h-auto phone:w-284">
          <Pic class="w-full desk:h-full desk:object-cover" :image="page.heading" :dw="746" :pw="284" eager />
        </h1>
        <div class="absolute top-184 left-139 w-280 text-[1rem] leading-13 tracking-normal phone:relative phone:top-0 phone:left-0 phone:z-1 phone:w-270">
          <RichText class="*:first:mb-26" :blocks="page.bio" />
          <p class="mt-13 text-[0.8rem] text-red">{{ page.bio_note }}</p>
        </div>
        <ul class="absolute top-199 left-856 grid gap-y-13 animation-delay-1500 animation-duration-2000 motion-safe:animate-fade desk:z-3 phone:static phone:mt-20 phone:flex phone:gap-10">
          <li v-for="(s, i) in socials" :key="s.label"><a class="dot" :class="dotHand[i]" :href="s.url" target="_blank" rel="noopener" :aria-label="s.label">{{ s.short }}</a></li>
        </ul>
        <!-- the same print twice; the original cut the second one a little tighter (and sent both whole, which keeps the lines inky) -->
        <div class="absolute top-346 left-491 flex w-390 items-start justify-between phone:static phone:mt-24 phone:w-288" aria-hidden="true">
          <Pic class="h-96 w-187 object-cover phone:h-auto phone:w-138" :image="page.woodcuts" :dw="187" :pw="138" whole alt="" />
          <Pic class="h-94 w-181 object-cover object-[42.5%_0] desk:relative desk:z-2 phone:h-auto phone:w-138" :image="page.woodcuts" :dw="187" :pw="138" whole alt="" />
        </div>
      </section>

      <!-- The playlist swells from 80% as one piece; on the desktop canvas its middle is 531 across.
           Phone: the original left dark track names over the dark figure (unreadable), so here the
           artwork is shifted to show the parchment scroll and the tracks sit on it, as on desktop. -->
      <section class="relative h-505 animation-delay-1300 motion-safe:animate-swell desk:origin-[53.1rem_25.25rem] phone:mt-40 phone:h-425 phone:overflow-hidden">
        <div class="absolute top-25 left-158 h-480 w-746 phone:top-65 phone:-left-320 phone:h-auto phone:w-620" aria-hidden="true">
          <Pic class="w-full desk:h-full desk:object-cover phone:max-w-none" :image="page.playlist_art" :dw="746" :pw="620" alt="" />
        </div>
        <h2 class="absolute top-0 left-304 h-247 w-580 phone:-left-18 phone:h-auto phone:w-318"><Pic class="w-full desk:h-full desk:object-cover" :image="page.playlist_heading" :dw="580" :pw="318" /></h2>
        <RichText class="absolute top-129 right-140 w-320 text-right text-[1rem] leading-11 tracking-normal phone:top-106 phone:right-19 phone:w-295 phone:text-[0.9rem]" :blocks="page.playlist_intro" />
        <!-- desktop: a line every 25, each one a link with ink dots under it -->
        <ol class="absolute top-199 right-167 w-260 text-right text-[1.2rem] leading-24 tracking-normal whitespace-nowrap text-ink phone:top-210 phone:right-60 phone:w-220 phone:text-[1rem] phone:leading-20">
          <li v-for="t in page.tracks" :key="t.title" class="desk:pb-1">
            <a class="desk:link-dots-ink phone:transition-colors phone:hover:text-red" :href="page.playlist_url" target="_blank" rel="noopener">{{ t.title }}<span class="desk:whitespace-pre" aria-hidden="true">{{ gap[0] }}<span class="[font-family:serif]">†</span>{{ gap[1] }}</span><span class="sr-only"> by </span>{{ t.artist }}</a>
          </li>
        </ol>
      </section>
    </div>
  </main>
</template>
