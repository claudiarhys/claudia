<script setup lang="ts">
const { site, correspondences: page } = await useContent()
usePageSeo(site, page, '/correspondences/')

const social = (label: string) => (site.socials ?? []).find((s: any) => s.label === label)

// Each cut-out is two layers, as on the original: a dark silhouette, and the dimmed photo lying exactly over it.
// They are separate pieces: pick up the photo and its silhouette stays behind, to be picked up in its turn.
// A layer's box is as tall as its picture makes it, to the nearest canvas pixel.
// The original gave every layer a soft shadow, and the first cut-out a fainter one than the rest.
const shadows = [0.14]
// On the phone canvas the pieces that stay (the second and third cut-outs, and the ghost) are placed by hand.
// The `!` lets these win over the positions from the CMS, which are inline styles.
const phonePhotos: Record<number, string> = {
  1: 'phone:top-322! phone:left-175! phone:w-135! phone:h-185!',
  2: 'phone:top-404! phone:left-196! phone:w-133! phone:h-149!',
}
const phoneGhost = 'phone:top-508! phone:left-203! phone:w-47! phone:h-42!'

const layers = computed(() => {
  const box = (p: any, image: any) => ({ x: p.x, y: p.y, w: p.w, h: Math.round(p.w * image.height / image.width), rotate: p.rotate || 0 })
  const out: any[] = []
  page.photos.forEach((p: any, i: number) => {
    const shared = { shadow: shadows[i] ?? 0.39, phone: [phonePhotos[i], p.phone_hidden && 'phone:hidden'] }
    if (p.silhouette) out.push({ key: `silhouette-${i}`, image: p.silhouette, ...box(p, p.image), z: p.z - 1, opacity: 1, ...shared })
    out.push({ key: `photo-${i}`, image: p.image, ...box(p, p.image), z: p.z, opacity: p.silhouette ? p.opacity : 1, ...shared })
  })
  const g = page.ghost
  if (g?.image) out.push({ key: 'ghost', image: g.image, ...box(g, g.image), z: g.z, opacity: 1, shadow: 0, phone: phoneGhost })
  return out
})

// The pieces can be picked up and moved about. A piece follows the pointer directly: its position is written to the
// element here, not through Vue, and in canvas units, so it keeps its place when the window changes size.
// As on the original, the pieces keep their order among themselves, and the first one to be picked up
// brings them all in front of everything else on the page: the words, the lettering, the nav and the footer.
// On the phone canvas they stay put, as they did there: a finger on a picture scrolls the page.
const lifted = ref(false)
const moved = new WeakMap<HTMLElement, { x: number, y: number }>()
function grab(e: PointerEvent) {
  if (e.button !== 0 || matchMedia('(max-width: 760px)').matches) return
  e.preventDefault()
  const el = e.currentTarget as HTMLElement
  const from = moved.get(el) ?? { x: 0, y: 0 }
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
  lifted.value = true
  el.setPointerCapture(e.pointerId)
  el.style.cursor = 'grabbing'
  const move = (ev: PointerEvent) => {
    const to = { x: from.x + (ev.pageX - e.pageX) / rem, y: from.y + (ev.pageY - e.pageY) / rem }
    moved.set(el, to)
    el.style.translate = `${to.x}rem ${to.y}rem`
  }
  const drop = () => {
    el.style.cursor = ''
    el.removeEventListener('pointermove', move)
    el.removeEventListener('lostpointercapture', drop)
  }
  el.addEventListener('pointermove', move)
  el.addEventListener('lostpointercapture', drop)
}
</script>

<template>
  <main class="relative flex min-h-dvh items-center overflow-hidden phone:block phone:min-h-0 phone:pb-30">
    <PageBackdrop :image="page.background" :opacity="page.background_opacity" />
    <!-- Desktop: the canvas is shorter than most windows and sits in the middle of the window's height (the nav moves
         with it, see SiteNav); the footer lies over the foot of the page. Phone: it hangs from the top. -->
    <!-- once a piece has been picked up the canvas lies over the nav and the footer, so it lets the pointer through:
         only the words and the pieces themselves take it -->
    <div class="pointer-events-none canvas h-565 phone:h-590" :class="lifted ? 'z-50' : 'z-1'">
      <h1 class="absolute top-71 left-138 z-6 h-162 w-746 animation-delay-200 motion-safe:animate-loom phone:top-79 phone:left-20 phone:h-60 phone:w-280">
        <Pic class="size-full object-cover" :image="page.heading" :dw="746" :pw="280" eager />
      </h1>

      <!-- the words and the buttons fade in together; the buttons were set by hand: the first dot a pixel to the left
           (and greyer than the others under the mouse), the second a pixel smaller -->
      <div class="pointer-events-auto absolute top-166 left-139 z-5 w-300 text-[1rem] leading-13 tracking-normal animation-delay-800 motion-safe:animate-fade phone:top-152 phone:left-21 phone:w-270">
        <h2 class="mb-26 text-[1.8rem] leading-13 whitespace-nowrap phone:text-[1.4rem]">{{ page.title }}</h2>
        <RichText :blocks="page.email_intro" />
        <a class="btn mt-18 mb-16 flex w-99 px-0 pl-1" :href="`mailto:${site.email}`">{{ page.email_label }}</a>
        <RichText :blocks="page.follow_intro" />
        <a v-if="social('instagram')" class="dot mt-13 mb-14 -ml-1 flex hover:bg-cream/80" :href="social('instagram').url" target="_blank" rel="noopener" aria-label="instagram">{{ social('instagram').short }}</a>
        <!-- on the phone canvas the original set the second of these two lines smaller -->
        <RichText class="phone:*:text-[0.8rem] phone:*:first-line:text-[1rem]" :blocks="page.elsewhere_intro" />
        <p class="mt-13 mb-14 flex h-25 items-start gap-12">
          <a v-if="social('substack')" class="dot size-24 leading-24" :href="social('substack').url" target="_blank" rel="noopener" aria-label="substack">{{ social('substack').short }}</a>
          <a v-if="social('tumblr')" class="dot" :href="social('tumblr').url" target="_blank" rel="noopener" aria-label="tumblr">{{ social('tumblr').short }}</a>
        </p>
        <p class="text-[0.8rem] text-red phone:text-[0.6rem]">{{ page.footnote }}</p>
      </div>

      <!-- the pieces fade in together; the box itself has no size, so it never lies over the links -->
      <div class="absolute top-0 left-0 animation-delay-800 motion-safe:animate-fade" :class="lifted ? 'z-10' : 'z-4'" aria-hidden="true">
        <div
          v-for="l in layers" :key="l.key" data-piece
          class="pointer-events-auto absolute rotate-(--r) select-none desk:cursor-grab desk:touch-none desk:will-change-transform" :class="l.phone"
          :style="{
            'left': `${l.x / 10}rem`, 'top': `${l.y / 10}rem`, 'width': `${l.w / 10}rem`, 'height': `${l.h / 10}rem`,
            '--r': `${l.rotate}deg`, 'z-index': l.z - 300,
            'filter': l.shadow ? `drop-shadow(0.8rem 0.1rem 0.4rem rgb(0 0 0 / ${l.shadow}))` : undefined,
          }"
          @pointerdown="grab"
        >
          <Pic class="size-full object-cover" :image="l.image" :dw="l.w" alt="" :style="{ opacity: l.opacity }" />
        </div>
      </div>
    </div>
  </main>
</template>
