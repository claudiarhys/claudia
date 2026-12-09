<script setup lang="ts">
const { site, manifesto: page } = await useContent()
usePageSeo(site, page, '/manifesto/')

// same order as the original stack: substack, tumblr, instagram
const socials = computed(() => ['substack', 'tumblr', 'instagram']
  .map(label => (site.socials ?? []).find((s: any) => s.label === label)).filter(Boolean))
</script>

<template>
  <main class="about">
    <PageBackdrop :image="page.background" :opacity="page.background_opacity" />
    <div class="canvas">
      <section class="intro">
        <h1 class="intro__heading enter-zoom" style="--d: 0.05s"><Pic :image="page.heading" :dw="746" :pw="284" eager /></h1>
        <div class="intro__bio enter" style="--d: 0.2s">
          <RichText :blocks="page.bio" />
          <p class="intro__note accent">{{ page.bio_note }}</p>
        </div>
        <ul class="intro__socials enter" style="--d: 0.3s">
          <li v-for="s in socials" :key="s.label"><a class="dot" :href="s.url" target="_blank" rel="noopener" :aria-label="s.label">{{ s.short }}</a></li>
        </ul>
        <div class="intro__woodcuts enter" style="--d: 0.3s" aria-hidden="true">
          <Pic :image="page.woodcuts" :dw="187" :pw="138" alt="" />
          <Pic :image="page.woodcuts" :dw="187" :pw="138" alt="" />
        </div>
      </section>

      <section class="playlist enter" style="--d: 0.35s">
        <div class="playlist__art" aria-hidden="true"><Pic :image="page.playlist_art" :dw="746" :pw="620" alt="" /></div>
        <h2 class="playlist__heading"><Pic :image="page.playlist_heading" :dw="580" :pw="318" /></h2>
        <RichText class="playlist__intro" :blocks="page.playlist_intro" />
        <ol class="playlist__tracks">
          <li v-for="t in page.tracks" :key="t.title">
            <a :href="page.playlist_url" target="_blank" rel="noopener">{{ t.title }}<span aria-hidden="true"> † </span><span class="sr-only"> by </span>{{ t.artist }}</a>
          </li>
        </ol>
      </section>
    </div>
  </main>
</template>

<style scoped>
.about { position: relative; padding-bottom: 11rem; }
.canvas { z-index: 1; }
:deep(img) { width: 100%; }

.intro { position: relative; height: 46.9rem; }
.intro__heading { position: absolute; left: 13.8rem; top: 2rem; width: 74.6rem; pointer-events: none; }
.intro__bio { position: absolute; left: 13.9rem; top: 18.4rem; width: 28rem; font-size: 1rem; line-height: 1.3rem; letter-spacing: 0; }
.intro__bio :deep(p:first-child) { margin-bottom: 2.6rem; }
.intro__note { margin-top: 1.3rem; font-size: 0.8rem; }
.intro__socials { position: absolute; left: 85.6rem; top: 19.9rem; list-style: none; margin: 0; padding: 0; display: grid; row-gap: 1.3rem; }
.intro__woodcuts { position: absolute; left: 49.1rem; top: 34.6rem; width: 39rem; display: flex; justify-content: space-between; }
.intro__woodcuts :deep(img) { width: 18.4rem; }

.playlist { position: relative; height: 50.5rem; }
.playlist__art { position: absolute; left: 15.8rem; top: 2.5rem; width: 74.6rem; }
.playlist__heading { position: absolute; left: 30.4rem; top: 0; width: 58rem; }
.playlist__intro { position: absolute; right: 14rem; top: 12.9rem; width: 32rem; text-align: right; font-size: 1rem; line-height: 1.1rem; letter-spacing: 0; }
.playlist__intro :deep(p) { white-space: pre-line; }
.playlist__tracks {
  position: absolute; right: 16.7rem; top: 19.9rem; width: 26rem; margin: 0; padding: 0; list-style: none;
  text-align: right; color: var(--ink); font-size: 1.2rem; line-height: 2.4rem; letter-spacing: 0; white-space: nowrap;
}
.playlist__tracks a { transition: color 0.15s; }
.playlist__tracks a:hover { color: var(--red); }

@media (max-width: 760px) {
  .about { padding-bottom: 5rem; }
  .intro { height: auto; padding: 7.3rem 1.6rem 0; }
  .intro__heading, .intro__bio, .intro__socials, .intro__woodcuts { position: static; }
  .intro__heading { width: 28.4rem; margin-bottom: -6rem; }
  .intro__socials { margin-top: 2rem; }
  .intro__bio { width: 27rem; position: relative; left: 0; top: 0; z-index: 1; }
  .intro__socials { display: flex; gap: 1rem; }
  .intro__woodcuts { width: 28.8rem; margin-top: 2.4rem; }
  .intro__woodcuts :deep(img) { width: 13.8rem; }
  /* Phone: the original left dark track names over the dark figure (unreadable), so here the
     artwork is shifted to show the parchment scroll and the tracks sit on it, as on desktop. */
  .playlist { height: 42.5rem; margin-top: 4rem; overflow: hidden; }
  .playlist__art { left: -32rem; top: 6.5rem; width: 62rem; }
  .playlist__art :deep(img) { max-width: none; }
  .playlist__heading { left: -1.8rem; top: 0; width: 31.8rem; }
  .playlist__intro { right: 1.9rem; top: 10.6rem; width: 29.5rem; font-size: 0.9rem; }
  .playlist__tracks { right: 6rem; top: 21rem; width: 22rem; font-size: 1rem; line-height: 2rem; }
}
</style>
