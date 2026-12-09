<script setup lang="ts">
const route = useRoute()
const isHome = computed(() => route.path === '/')

const links = [
  { to: '/archives/', label: 'archives', short: 'archive' },
  { to: '/narratives/', label: 'narratives', short: 'narratives' },
  { to: '/manifesto/', label: 'manifesto', short: 'manifesto' },
  { to: '/correspondences/', label: 'correspondences', short: 'correspondences' },
]
</script>

<template>
  <header class="nav" :class="{ 'nav--home': isHome }">
    <nav class="canvas nav__row" aria-label="main">
      <NuxtLink to="/" class="nav__link nav__home" :aria-current="isHome ? 'page' : undefined">claudia rhys</NuxtLink>
      <NuxtLink v-for="(l, i) in links" :key="l.to" :to="l.to" class="nav__link" :style="{ '--x': [30.8, 48.2, 63.6, 78.2][i] }">
        <span class="nav__full">{{ l.label }}</span><span class="nav__short">{{ l.short }}</span>
      </NuxtLink>
    </nav>
  </header>
</template>

<style scoped>
.nav {
  position: absolute; top: 0; left: 0; right: 0; z-index: 30;
  pointer-events: none;
}
.nav__row {
  height: 0;
}
.nav__link {
  pointer-events: auto;
  font-family: var(--display); font-weight: 700; font-size: 1.1rem; line-height: 1.8rem;
  letter-spacing: 0.265em; white-space: nowrap;
  position: absolute; top: 2.4rem; left: calc(var(--x, 13.8) * 1rem);
  color: var(--red);
  text-underline-offset: 0.4rem;
  transition: color 0.15s;
}
.nav__home { color: var(--cream); }
.nav__link:hover { color: var(--cream); }
.nav__home:hover { color: var(--red); }
.nav__link.router-link-active:not(.nav__home),
.nav__home[aria-current='page'] { text-decoration: underline dotted 0.1rem; }
.nav__short { display: none; }

/* on the home page the nav sits inside the centred composition (see pages/index.vue) */
.nav--home { display: none; }

@media (max-width: 760px) {
  .nav--home { display: block; }
  .nav__row {
    height: auto; display: flex; flex-wrap: wrap; justify-content: space-between;
    padding: 1.6rem 1.2rem 0;
  }
  .nav__link { position: static; }
  .nav__home { flex: 0 0 100%; text-align: center; margin: 0 0 1.4rem; font-size: 1.1rem; }
  .nav__link { font-size: 0.95rem; letter-spacing: 0.12em; line-height: 1.4rem; }
  .nav__full { display: none; }
  .nav__short { display: inline; }
}
</style>
