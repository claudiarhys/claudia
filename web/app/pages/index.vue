<script setup lang="ts">
const { site, home } = await useContent()
usePageSeo(site, home, '/')

const links = [
  { to: '/archives/', label: 'archives' },
  { to: '/narratives/', label: 'narratives' },
  { to: '/manifesto/', label: 'manifesto' },
  { to: '/correspondences/', label: 'correspondences' },
]

// The opening sequence plays once per visit, not every time you come back to the page:
// the collage is unveiled left to right, the lettering lands, then the nav.
const played = useState('intro-played', () => false)
const intro = ref(!played.value)
onMounted(() => { played.value = true })
</script>

<template>
  <main class="flex min-h-dvh items-center overflow-hidden pb-48 phone:min-h-[calc(100dvh-3rem)] phone:pb-0">
    <div class="canvas h-588 phone:h-440">
      <nav class="absolute top-24 left-247 z-3 w-full font-display text-[1.1rem] leading-18 font-bold tracking-[0.265em] text-red phone:hidden" aria-label="main">
        <NuxtLink
          v-for="(l, i) in links" :key="l.to" :to="l.to"
          class="absolute top-0 whitespace-nowrap transition-colors hover:text-cream" :class="intro && 'motion-safe:animate-settle'"
          :style="{ left: `${[0, 14.4, 29.6, 42.3][i]}rem` }"
        >{{ l.label }}</NuxtLink>
      </nav>
      <div
        class="absolute top-106 left-1 w-1023 opacity-(--o) phone:top-60 phone:-left-3 phone:w-532 phone:max-w-none" :class="intro && 'motion-safe:animate-unveil'"
        aria-hidden="true" :style="{ '--o': home.collage_opacity ?? 0.7 }"
      >
        <Pic class="w-full phone:max-w-none" :image="home.collage" :dw="1023" :pw="532" eager alt="" />
      </div>
      <h1 class="absolute top-76 left-121 z-2 w-781 phone:top-162 phone:left-18 phone:w-284" :class="intro && 'motion-safe:animate-land'">
        <Pic class="w-full" :image="home.headline" :dw="781" :pw="284" eager />
      </h1>
      <p class="absolute top-387 left-121 z-2 w-781 phone:top-229 phone:left-18 phone:w-284" :class="intro && 'motion-safe:animate-land'">
        <Pic class="w-full" :image="home.tagline" :dw="781" :pw="284" eager />
      </p>
    </div>
  </main>
</template>
