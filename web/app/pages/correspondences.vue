<script setup lang="ts">
const { site, correspondences: page } = await useContent()
usePageSeo(site, page, '/correspondences/')

const social = (label: string) => (site.socials ?? []).find((s: any) => s.label === label)
const pieces = computed(() => [
  ...page.photos.map((p: any) => ({ ...p, kind: 'photo' })),
  { ...page.ghost, kind: 'ghost' },
])

// The cut-outs can be picked up and moved around, like on the original.
const offsets = reactive<Record<number, { x: number, y: number, z: number }>>({})
let top = 20
function drag(i: number, e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  const o = (offsets[i] ||= { x: 0, y: 0, z: 0 })
  const start = { x: e.clientX - o.x, y: e.clientY - o.y }
  o.z = ++top
  el.setPointerCapture(e.pointerId)
  const move = (ev: PointerEvent) => { o.x = ev.clientX - start.x; o.y = ev.clientY - start.y }
  const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up) }
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerup', up)
  el.addEventListener('pointercancel', up)
}
</script>

<template>
  <main class="contact">
    <PageBackdrop :image="page.background" :opacity="page.background_opacity" />
    <div class="canvas">
      <h1 class="contact__heading enter-zoom" style="--d: 0.05s"><Pic :image="page.heading" :dw="746" :pw="280" eager /></h1>

      <div class="contact__text enter" style="--d: 0.2s">
        <h2 class="contact__title">{{ page.title }}</h2>
        <RichText :blocks="page.email_intro" />
        <a class="btn" :href="`mailto:${site.email}`">{{ page.email_label }}</a>
        <RichText :blocks="page.follow_intro" />
        <a v-if="social('instagram')" class="dot" :href="social('instagram').url" target="_blank" rel="noopener" aria-label="instagram">{{ social('instagram').short }}</a>
        <RichText :blocks="page.elsewhere_intro" />
        <p class="contact__dots">
          <a v-if="social('substack')" class="dot" :href="social('substack').url" target="_blank" rel="noopener" aria-label="substack">{{ social('substack').short }}</a>
          <a v-if="social('tumblr')" class="dot" :href="social('tumblr').url" target="_blank" rel="noopener" aria-label="tumblr">{{ social('tumblr').short }}</a>
        </p>
        <p class="contact__foot accent">{{ page.footnote }}</p>
      </div>

      <div class="contact__pile enter" style="--d: 0.3s" aria-hidden="true">
        <div
          v-for="(p, i) in pieces" :key="i" class="piece" :class="{ 'piece--phone-hidden': p.phone_hidden, [`piece--${p.kind}`]: true }"
          :style="{
            'left': `${p.x / 10}rem`, 'top': `${p.y / 10}rem`, 'width': `${p.w / 10}rem`,
            '--r': `${p.rotate || 0}deg`, 'z-index': offsets[i]?.z || p.z - 300,
            'translate': offsets[i] ? `${offsets[i].x}px ${offsets[i].y}px` : undefined,
          }"
          @pointerdown.prevent="drag(i, $event)"
        >
          <Pic v-if="p.silhouette" class="piece__back" :image="p.silhouette" :dw="p.w" alt="" />
          <Pic class="piece__front" :image="p.image" :dw="p.w" alt="" :style="{ opacity: p.silhouette ? p.opacity : 1 }" />
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.contact { position: relative; min-height: 100vh; min-height: 100dvh; padding-bottom: 4.8rem; overflow: hidden; }
.canvas { z-index: 1; height: 56.5rem; }
:deep(img) { width: 100%; }

.contact__heading { position: absolute; left: 13.8rem; top: 7.1rem; width: 74.6rem; pointer-events: none; }
.contact__text { position: absolute; left: 13.9rem; top: 16.6rem; width: 30rem; z-index: 5; font-size: 1rem; line-height: 1.3rem; letter-spacing: 0; }
.contact__title { font-size: 1.8rem; line-height: 1.3rem; margin-bottom: 2.6rem; white-space: nowrap; }
.contact__text .btn { margin: 1.8rem 0 1.6rem; }
.contact__text > .dot { margin: 1.3rem 0 1.4rem; }
.contact__dots { display: flex; gap: 1.2rem; margin: 1.3rem 0 1.4rem; }
.contact__foot { font-size: 0.8rem; }

.contact__pile { position: absolute; inset: 0; }
.piece { position: absolute; rotate: var(--r); cursor: grab; touch-action: none; user-select: none; }
.piece:active { cursor: grabbing; }
.piece__back { position: absolute; inset: 0; height: 100%; }
.piece__front { position: relative; }

@media (max-width: 760px) {
  .contact { min-height: 0; padding-bottom: 3rem; }
  .canvas { height: 59rem; }
  .contact__heading { left: 2rem; top: 7.9rem; width: 28rem; }
  .contact__text { left: 2.1rem; top: 15.2rem; width: 27rem; }
  .piece--phone-hidden { display: none; }
  .piece--photo:nth-child(2) { left: 17.5rem !important; top: 32.2rem !important; width: 13.5rem !important; }
  .piece--photo:nth-child(3) { left: 19.6rem !important; top: 40.4rem !important; width: 13.3rem !important; }
  .piece--ghost { left: 20.3rem !important; top: 50.8rem !important; width: 4.7rem !important; }
}
</style>
