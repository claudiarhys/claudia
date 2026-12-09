<script setup lang="ts">
const { site, archives: page, projects, personalWorks } = await useContent()
usePageSeo(site, page, '/archives/')

const firstRow = computed(() => projects.slice(0, 3))
const rest = computed(() => projects.slice(3))

// every personal-work image, in page order, for the lightbox
const gallery = computed(() => personalWorks.flatMap((w: any) =>
  w.images.map((i: any) => ({ ...i.image, alt: i.image.alt || w.title.replace(/\n/g, ' ') }))))
const galleryIndex = (w: number, i: number) =>
  personalWorks.slice(0, w).reduce((n: number, x: any) => n + x.images.length, 0) + i
const open = ref<number | null>(null)
</script>

<template>
  <main class="work">
    <PageBackdrop :image="page.background" :opacity="page.background_opacity" />
    <div class="canvas">
      <div class="stars" aria-hidden="true">
        <Pic v-for="n in 3" :key="n" :image="page.star" :dw="492" :pw="387" :class="`star star--${n}`" alt="" />
      </div>

      <section class="hero">
        <h1 class="hero__heading enter-zoom" style="--d: 0.05s"><Pic :image="page.heading" :dw="746" :pw="284" eager /></h1>
        <p class="hero__sub t-tiny accent enter" style="--d: 0.2s">{{ page.subtitle }}</p>
        <div class="hero__text enter" style="--d: 0.2s">
          <p class="jump t-body">
            <a href="#professional">professional work</a><span class="accent" aria-hidden="true">|</span><a href="#personal">personal work</a>
          </p>
          <RichText class="t-body" :blocks="page.intro" />
          <p class="t-body accent kicker">{{ page.kicker }}</p>
        </div>
      </section>

      <section id="professional" class="pro">
        <RichText class="collab t-small" :blocks="page.collab" />
        <div class="names"><Pic :image="page.clients" :dw="768" :pw="300" /></div>

        <ul class="grid grid--first">
          <li v-for="p in firstRow" :key="p.slug"><ProjectCard :project="p" /></li>
        </ul>

        <div v-reveal class="reveal names names--artists"><Pic :image="page.artists" :dw="755" :pw="300" /></div>
        <div v-reveal class="reveal glyph" aria-hidden="true"><Pic :image="site.glyph" :dw="36" alt="" /></div>

        <ul class="grid grid--rest">
          <li v-for="p in rest" :key="p.slug" v-reveal class="reveal"><ProjectCard :project="p" /></li>
        </ul>
      </section>

      <section id="personal" class="personal">
        <header class="personal__head">
          <Pic class="creature creature--l" :image="page.creature" :dw="145" :pw="77" alt="" aria-hidden="true" />
          <Pic class="creature creature--r" :image="page.creature" :dw="149" :pw="79" alt="" aria-hidden="true" />
          <h2 class="personal__heading"><Pic :image="page.personal_heading" :dw="327" :pw="273" /></h2>
          <p class="t-body personal__sub">{{ page.personal_subtitle }}</p>
          <p class="t-tiny accent personal__hint">{{ page.personal_hint }}</p>
        </header>

        <div class="clusters">
          <article
            v-for="(w, wi) in personalWorks" :key="w.slug" v-reveal class="reveal cluster"
            :style="{ '--h': w.height }"
          >
            <button
              v-for="(im, ii) in w.images" :key="ii" type="button" class="cluster__img"
              :style="{ '--x': im.x, '--y': im.y, '--w': im.w, 'z-index': im.z - 300 }"
              :aria-label="`expand image ${ii + 1} of ${w.images.length}: ${w.title.replace(/\n/g, ' ')}`"
              @click="open = galleryIndex(wi, ii)"
            >
              <Pic :image="im.image" :dw="Math.round(im.w * 3.07)" alt="" />
            </button>
            <div
              class="cluster__text" :class="`cluster__text--${w.text_align}`"
              :style="{ '--x': w.text_x, '--y': w.text_y, '--w': w.text_w }"
            >
              <h3 class="t-label">{{ w.title }}</h3>
              <p class="cluster__blurb accent">{{ w.blurb }}</p>
              <a v-if="w.url" class="t-link" :href="w.url" target="_blank" rel="noopener">{{ w.link_label }}</a>
              <span v-else class="t-link">{{ w.link_label }}</span>
            </div>
          </article>
        </div>
      </section>
    </div>

    <LightBox v-model="open" :images="gallery" />
  </main>
</template>

<style scoped>
.work { position: relative; padding-bottom: 28rem; overflow-x: clip; }
.canvas { z-index: 1; }

.stars { position: absolute; inset: 0; pointer-events: none; }
.star { position: absolute; opacity: 0.4; max-width: none; }
.star--1 { left: -1.1rem; top: -0.85rem; width: 38.7rem; transform: rotate(-9deg); }
.star--2 { left: 70.8rem; top: 4.6rem; width: 33.46rem; transform: rotate(18deg); }
.star--3 { left: 20.97rem; top: 25.55rem; width: 49.2rem; transform: rotate(29deg); }

.hero { position: relative; height: 57.9rem; }
.hero__heading { position: absolute; left: 13.9rem; top: 12.9rem; width: 74.6rem; }
.hero__heading :deep(img), .names :deep(img), .personal__heading :deep(img) { width: 100%; }
.hero__sub { position: absolute; right: 13.9rem; top: 17.6rem; text-align: right; white-space: nowrap; }
.hero__text { position: absolute; left: 36.05rem; top: 26.2rem; width: 30.1rem; text-align: center; }
.jump { display: flex; justify-content: center; gap: 1.4rem; margin-bottom: 3.9rem; }
.jump a:hover { color: var(--red); }
.kicker { margin-top: 1.3rem; }

.pro { position: relative; scroll-margin-top: 4rem; }
.collab { text-align: center; }
.names { width: 76.8rem; margin: 2.9rem auto 0; }
.names--artists { width: 75.5rem; margin-top: 4.5rem; }
.glyph { width: 3.6rem; margin: 4.5rem auto 0; }

.grid { list-style: none; padding: 0; margin: 0 auto; display: grid; justify-content: space-between; }
.grid--first { width: 76.8rem; margin-top: 4.1rem; grid-template-columns: repeat(3, 23.2rem); }
.grid--rest { width: 77.5rem; margin-top: 0.9rem; grid-template-columns: repeat(3, 22.8rem); row-gap: 4.2rem; padding-bottom: 5.4rem; }
.grid--rest > li:nth-child(3n + 2) { transform: translateY(5.4rem); }

.personal { position: relative; margin-top: 11rem; scroll-margin-top: 6rem; }
.personal__head { position: relative; height: 21.9rem; text-align: center; }
.personal__heading { width: 32.7rem; margin: 0 auto; }
.personal__sub { margin-top: 0.8rem; }
.personal__hint { margin-top: 1.2rem; }
.creature { position: absolute; top: 0; opacity: 0.5; }
.creature--l { left: 13.8rem; width: 14.5rem; transform: scaleX(-1); }
.creature--r { left: 74.4rem; width: 14.9rem; }

.clusters {
  --cw: 30.7rem;
  width: 75.5rem; margin: 0 auto;
  display: grid; grid-template-columns: repeat(2, var(--cw)); justify-content: space-between; row-gap: 8.6rem;
}
.cluster { position: relative; width: var(--cw); height: calc(var(--cw) * var(--h) / 100); }
.cluster__img {
  position: absolute; padding: 0; border: 0; background: none; cursor: zoom-in;
  left: calc(var(--cw) * var(--x) / 100); top: calc(var(--cw) * var(--y) / 100); width: calc(var(--cw) * var(--w) / 100);
  transition: transform 0.25s var(--ease);
}
.cluster__img:hover, .cluster__img:focus-visible { transform: scale(1.04); z-index: 80 !important; }
.cluster__img :deep(img) { width: 100%; }
.cluster__text {
  position: absolute; z-index: 90; pointer-events: none;
  left: calc(var(--cw) * var(--x) / 100); top: calc(var(--cw) * var(--y) / 100); width: calc(var(--cw) * var(--w) / 100);
  white-space: pre-line;
}
.cluster__text a { pointer-events: auto; }
.cluster__text--right { text-align: right; }
.cluster__blurb { font-size: 0.9rem; line-height: 1rem; letter-spacing: 0; margin-bottom: 1rem; }

@media (max-width: 760px) {
  .work { padding-bottom: 6rem; }
  .star--1 { left: 6.9rem; top: -20.35rem; }
  .star--2 { left: 35.6rem; }
  .star--3 { left: -14.2rem; }
  .hero { height: auto; padding-top: 20.9rem; }
  .hero__heading, .hero__sub, .hero__text { position: static; margin: 0 auto; }
  .hero__heading { width: 28.4rem; }
  .hero__sub { text-align: center; margin-top: 1rem; }
  .hero__text { width: 29rem; margin-top: 3rem; }
  .jump { margin-bottom: 2.6rem; }
  .pro { margin-top: 5rem; }
  /* the lettered name lists are unreadable at phone size; the original hid them too */
  .names { display: none; }
  .grid--first, .grid--rest { width: 23.2rem; grid-template-columns: 1fr; row-gap: 3.4rem; padding-bottom: 0; }
  .grid--first { margin-top: 3.4rem; }
  .grid--rest { margin-top: 3.4rem; }
  .grid--rest > li:nth-child(3n + 2) { transform: none; }
  .glyph { margin-top: 3.4rem; }
  .personal { margin-top: 8rem; }
  .personal__head { height: auto; padding-top: 10rem; margin-bottom: 4rem; }
  .personal__heading { width: 27.3rem; }
  .creature--l { left: 7.2rem; width: 7.7rem; }
  .creature--r { left: 16.7rem; width: 7.9rem; }
  .clusters { --cw: 27.8rem; width: var(--cw); grid-template-columns: 1fr; row-gap: 5rem; }
}
</style>
