<script setup lang="ts">
const route = useRoute()
const isHome = computed(() => route.path === '/')
// The correspondences canvas is shorter than most windows and sits in the middle of the window's height: the nav goes down with it.
const centred = computed(() => route.path.startsWith('/correspondences'))

// x: where each link starts on the desktop canvas
const links = [
  { to: '/archives/', label: 'archives', short: 'archive', x: 308 },
  { to: '/narratives/', label: 'narratives', short: 'narratives', x: 482 },
  { to: '/manifesto/', label: 'manifesto', short: 'manifesto', x: 637.3 },
  { to: '/correspondences/', label: 'correspondences', short: 'correspondences', x: 783.7 },
]

// Under the mouse a link dims to 80% cream and gets a row of red dots (desktop; see nav-dots in main.css).
const link = 'pointer-events-auto absolute top-24 font-display text-[1.1rem] leading-18 font-bold tracking-[0.244em] whitespace-nowrap hover:text-cream/80 desk:hover:nav-dots phone:static phone:text-[0.95rem] phone:leading-14 phone:tracking-[0.12em] phone:underline-offset-[0.4rem]'
// the page you are on: the same dots in cream, always there
const current = 'desk:nav-dots desk:[--dots:var(--color-cream)] phone:underline phone:decoration-dotted phone:decoration-[0.1rem]'
</script>

<template>
  <!-- On the home page the nav is part of the composition instead (see pages/index.vue).
       On the desktop canvas it swells in from 80% a moment after each page opens, as on the original: hence the key. -->
  <header class="pointer-events-none absolute inset-x-0 top-0 z-30" :class="[isHome && 'hidden', centred && 'desk:top-[max(0rem,calc(50dvh-28.25rem))]']">
    <nav :key="route.path" class="canvas h-0 animation-delay-800 desk:origin-[51.1rem_3.7rem] desk:motion-safe:animate-swell phone:flex phone:h-auto phone:flex-wrap phone:justify-between phone:px-12 phone:pt-16" aria-label="main">
      <NuxtLink
        to="/" :aria-current="isHome ? 'page' : undefined"
        :class="[link, 'left-138 text-cream phone:mb-14 phone:shrink-0 phone:basis-full phone:text-center', isHome && current]"
      >claudia rhys</NuxtLink>
      <NuxtLink
        v-for="l in links" :key="l.to" :to="l.to" :active-class="current"
        :class="[link, 'left-(--x) text-red']" :style="{ '--x': `${l.x / 10}rem` }"
      >
        <span class="phone:hidden">{{ l.label }}</span><span class="hidden phone:inline">{{ l.short }}</span>
      </NuxtLink>
    </nav>
  </header>
</template>
