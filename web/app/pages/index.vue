<script setup lang="ts">
const { site, home } = await useContent()
usePageSeo(site, home, '/')

const links = [
  { to: '/archives/', label: 'archives' },
  { to: '/narratives/', label: 'narratives' },
  { to: '/manifesto/', label: 'manifesto' },
  { to: '/correspondences/', label: 'correspondences' },
]

// The opening sequence plays once per visit, not every time you come back to the page.
const played = useState('intro-played', () => false)
const intro = ref(!played.value)
onMounted(() => { played.value = true })
</script>

<template>
  <main class="home" :class="{ 'home--intro': intro }">
    <div class="canvas home__stage">
      <nav class="home__nav" aria-label="main">
        <NuxtLink v-for="(l, i) in links" :key="l.to" :to="l.to" :style="{ left: `${[0, 14.4, 29.6, 42.3][i]}rem` }">{{ l.label }}</NuxtLink>
      </nav>
      <div class="home__collage" aria-hidden="true" :style="{ '--o': home.collage_opacity ?? 0.7 }">
        <Pic :image="home.collage" :dw="1023" :pw="532" eager alt="" />
      </div>
      <h1 class="home__headline"><Pic :image="home.headline" :dw="781" :pw="284" eager /></h1>
      <p class="home__tagline"><Pic :image="home.tagline" :dw="781" :pw="284" eager /></p>
    </div>
  </main>
</template>

<style scoped>
.home {
  min-height: 100vh; min-height: 100dvh;
  display: flex; align-items: center;
  padding-bottom: 4.8rem;
  overflow: hidden;
}
.home__stage { height: 58.8rem; }
.home__nav {
  position: absolute; top: 2.4rem; left: 24.7rem; width: 52.7rem; z-index: 3;
  font-family: var(--display); font-weight: 700; font-size: 1.1rem; line-height: 1.8rem;
  letter-spacing: 0.265em; color: var(--red);
}
.home__nav a { position: absolute; top: 0; white-space: nowrap; transition: color 0.15s; }
.home__nav a:hover { color: var(--cream); }
.home__collage { position: absolute; left: 0.1rem; top: 10.6rem; width: 102.3rem; opacity: var(--o); }
.home__headline { position: absolute; left: 12.1rem; top: 7.6rem; width: 78.1rem; z-index: 2; }
.home__tagline { position: absolute; left: 12.1rem; top: 38.7rem; width: 78.1rem; z-index: 2; }
.home__stage :deep(img) { width: 100%; }

/* opening: the collage is unveiled left to right, the lettering lands, then the nav */
@keyframes unveil { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes land { from { opacity: 0; transform: scale(1.6); } to { opacity: 1; transform: none; } }
@keyframes settle { from { opacity: 0; transform: scale(0.8); } to { opacity: var(--to, 1); transform: none; } }
.home--intro .home__collage { animation: unveil 1.1s cubic-bezier(0.45, 0, 0.55, 1) both; }
.home--intro .home__headline, .home--intro .home__tagline { animation: land 0.55s var(--ease) 0.45s both; }
.home--intro .home__nav a { animation: settle 0.5s var(--ease) 0.85s both; }

@media (max-width: 760px) {
  .home { padding-bottom: 0; min-height: calc(100dvh - 3rem); }
  .home__stage { height: 44rem; }
  .home__nav { display: none; }
  .home__collage { left: -0.3rem; top: 6rem; width: 53.2rem; max-width: none; }
  .home__collage :deep(img) { max-width: none; }
  .home__headline { left: 1.8rem; top: 16.2rem; width: 28.4rem; }
  .home__tagline { left: 1.8rem; top: 22.9rem; width: 28.4rem; }
}
@media (prefers-reduced-motion: reduce) {
  .home--intro * { animation: none !important; }
}
</style>
