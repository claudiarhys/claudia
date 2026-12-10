<script setup lang="ts">
const { site, home } = await useContent()
usePageSeo(site, home, '/')

// dx / px: where each link starts on the desktop (1024) and phone (320) canvases
const links = [
  { to: '/archives/', label: 'archives', short: 'archive', dx: 247, px: 22.29 },
  { to: '/narratives/', label: 'narratives', short: 'narratives', dx: 391, px: 86.79 },
  { to: '/manifesto/', label: 'manifesto', short: 'manifesto', dx: 543.76, px: 162.86 },
  { to: '/correspondences/', label: 'correspondences', short: 'correspondences', dx: 672.67, px: 228.02 },
]
// the phone links are small: give them a bigger area to tap
const tap = "phone:before:absolute phone:before:-inset-x-6 phone:before:-inset-y-9 phone:before:content-['']"

// The opening sequence plays once per visit, not every time you come back to the page: the collage
// is uncovered from right to left (on the phone it slides past once, end to end), the lettering lands, then the nav.
// Its timings are the original's: see the animations in main.css.
const played = useState('intro-played', () => false)
const intro = ref(!played.value)
onMounted(() => { played.value = true })
const land = 'motion-safe:desk:animate-land motion-safe:phone:animate-land-phone'
const settle = 'motion-safe:desk:animate-settle motion-safe:phone:animate-settle-phone'
</script>

<template>
  <main class="flex min-h-dvh items-center overflow-hidden phone:min-h-[65.856rem] phone:items-stretch">
    <!-- Desktop: the composition is centred in the window and the footer lies over the foot of the page
         (see SiteFooter). Phone: it hangs from the top, at least 674 tall with the footer, and the collage
         runs down to the footer however tall the window is. -->
    <div class="canvas h-588 phone:h-auto">
      <!-- the site nav (SiteNav) is not shown on this page: here the links are part of the composition -->
      <nav class="absolute inset-x-0 top-0 z-3 font-display font-bold whitespace-nowrap" aria-label="main">
        <NuxtLink
          to="/" aria-current="page"
          class="absolute top-[1.878rem] left-[12.286rem] hidden text-[0.9rem] leading-12 tracking-[0.3rem] text-cream transition-colors hover:text-red phone:block"
          :class="[tap, intro && settle]"
        >claudia rhys</NuxtLink>
        <NuxtLink
          v-for="l in links" :key="l.to" :to="l.to"
          class="absolute top-[2.43rem] left-(--dx) text-[1.1rem] leading-18 tracking-[0.244em] text-red hover:text-cream/80 desk:hover:nav-dots
            phone:top-[4.945rem] phone:left-(--px) phone:text-[0.9rem] phone:leading-12 phone:tracking-[0.1rem]"
          :class="[tap, intro && settle]"
          :style="{ '--dx': `${l.dx / 10}rem`, '--px': `${l.px / 10}rem` }"
        >
          <span class="phone:hidden">{{ l.label }}</span><span class="hidden phone:inline">{{ l.short }}</span>
        </NuxtLink>
      </nav>
      <!-- Desktop: one picture across the canvas. Phone: the picture fills the page from top to footer
           (at 4/7 of the opacity), cropped as it was on Readymag. There are two copies side by side and
           the second is the one in view: the opening slides the first one past, and in a window wider
           than the canvas the first fills the margin on the left. -->
      <div
        class="absolute top-106 left-1 w-1023 opacity-(--o) phone:-top-10 phone:-bottom-[0.444rem] phone:-left-7 phone:flex phone:w-max phone:-translate-x-1/2 phone:opacity-[calc(var(--o)*4/7)]"
        :class="intro && 'motion-safe:phone:animate-pan motion-safe:desk:animate-unveil'"
        aria-hidden="true" :style="{ '--o': home.collage_opacity ?? 0.7 }"
      >
        <div
          v-for="n in 2" :key="n"
          class="phone:relative phone:aspect-1702/673 phone:h-full phone:shrink-0 phone:overflow-hidden" :class="n === 2 && 'hidden phone:block'"
        >
          <Pic
            class="w-full phone:absolute phone:top-[-0.51%] phone:left-[-7.31%] phone:w-[114.378%] phone:max-w-none"
            :image="home.collage" :dw="1023" :pw="1947" eager alt=""
          />
        </div>
      </div>
      <!-- the lettering fills boxes a hair off its own proportions, as it did on Readymag (hence object-cover);
           on the phone the tagline's box shows only the top 31 of its 38.5, leaving out the small red second line -->
      <h1 class="absolute top-76 left-121 z-2 h-168 w-781 phone:top-217 phone:left-18 phone:h-61 phone:w-284" :class="intro && land">
        <Pic class="size-full object-cover" :image="home.headline" :dw="781" :pw="284" eager />
      </h1>
      <p class="absolute top-387 left-[12.138rem] z-2 h-106 w-781 phone:top-278 phone:left-18 phone:h-31 phone:w-284 phone:overflow-hidden" :class="intro && land">
        <Pic class="size-full object-cover phone:absolute phone:top-[0.02rem] phone:left-[-0.038rem] phone:h-auto phone:w-[28.476rem] phone:max-w-none" :image="home.tagline" :dw="781" :pw="284" eager />
      </p>
    </div>
  </main>
</template>
