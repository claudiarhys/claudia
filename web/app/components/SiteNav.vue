<script setup lang="ts">
const route = useRoute()
const isHome = computed(() => route.path === '/')

const links = [
  { to: '/archives/', label: 'archives', short: 'archive' },
  { to: '/narratives/', label: 'narratives', short: 'narratives' },
  { to: '/manifesto/', label: 'manifesto', short: 'manifesto' },
  { to: '/correspondences/', label: 'correspondences', short: 'correspondences' },
]

const link = 'pointer-events-auto absolute top-24 font-display text-[1.1rem] leading-18 font-bold tracking-[0.265em] whitespace-nowrap underline-offset-[0.4rem] transition-colors phone:static phone:text-[0.95rem] phone:leading-14 phone:tracking-[0.12em]'
// the page you are on
const current = 'underline decoration-dotted decoration-[0.1rem]'
</script>

<template>
  <!-- on the home page the nav sits inside the centred composition (see pages/index.vue), except on the phone -->
  <header class="pointer-events-none absolute inset-x-0 top-0 z-30" :class="isHome && 'hidden phone:block'">
    <nav class="canvas h-0 phone:flex phone:h-auto phone:flex-wrap phone:justify-between phone:px-12 phone:pt-16" aria-label="main">
      <NuxtLink
        to="/" :aria-current="isHome ? 'page' : undefined"
        :class="[link, 'left-138 text-cream hover:text-red phone:mb-14 phone:shrink-0 phone:basis-full phone:text-center', isHome && current]"
      >claudia rhys</NuxtLink>
      <NuxtLink
        v-for="(l, i) in links" :key="l.to" :to="l.to" :active-class="current"
        :class="[link, 'left-[calc(var(--x)*1rem)] text-red hover:text-cream']" :style="{ '--x': [30.8, 48.2, 63.6, 78.2][i] }"
      >
        <span class="phone:hidden">{{ l.label }}</span><span class="hidden phone:inline">{{ l.short }}</span>
      </NuxtLink>
    </nav>
  </header>
</template>
