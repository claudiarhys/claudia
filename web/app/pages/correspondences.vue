<script setup lang="ts">
const { site, correspondences: page } = await useContent()
usePageSeo(site, page, '/correspondences/')

const social = (label: string) => (site.socials ?? []).find((s: any) => s.label === label)
const pieces = computed(() => [
  ...page.photos.map((p: any) => ({ ...p, kind: 'photo' })),
  { ...page.ghost, kind: 'ghost' },
])

// On the phone canvas the pieces that stay are placed by hand: the second and third photos and
// the ghost. The `!` lets these win over the positions from the CMS, which are inline styles.
const phonePlace: Record<string, string> = {
  photo: 'phone:nth-2:top-322! phone:nth-2:left-175! phone:nth-2:w-135! phone:nth-3:top-404! phone:nth-3:left-196! phone:nth-3:w-133!',
  ghost: 'phone:top-508! phone:left-203! phone:w-47!',
}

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
  <main class="relative min-h-dvh overflow-hidden pb-48 phone:min-h-0 phone:pb-30">
    <PageBackdrop :image="page.background" :opacity="page.background_opacity" />
    <div class="canvas z-1 h-565 phone:h-590">
      <h1 class="pointer-events-none absolute top-71 left-138 w-746 animation-delay-50 motion-safe:animate-zoom-in phone:top-79 phone:left-20 phone:w-280">
        <Pic class="w-full" :image="page.heading" :dw="746" :pw="280" eager />
      </h1>

      <div class="absolute top-166 left-139 z-5 w-300 text-[1rem] leading-13 tracking-normal animation-delay-200 motion-safe:animate-rise phone:top-152 phone:left-21 phone:w-270">
        <h2 class="mb-26 text-[1.8rem] leading-13 whitespace-nowrap">{{ page.title }}</h2>
        <RichText :blocks="page.email_intro" />
        <a class="btn mt-18 mb-16" :href="`mailto:${site.email}`">{{ page.email_label }}</a>
        <RichText :blocks="page.follow_intro" />
        <a v-if="social('instagram')" class="dot mt-13 mb-14" :href="social('instagram').url" target="_blank" rel="noopener" aria-label="instagram">{{ social('instagram').short }}</a>
        <RichText :blocks="page.elsewhere_intro" />
        <p class="mt-13 mb-14 flex gap-12">
          <a v-if="social('substack')" class="dot" :href="social('substack').url" target="_blank" rel="noopener" aria-label="substack">{{ social('substack').short }}</a>
          <a v-if="social('tumblr')" class="dot" :href="social('tumblr').url" target="_blank" rel="noopener" aria-label="tumblr">{{ social('tumblr').short }}</a>
        </p>
        <p class="text-[0.8rem] text-red">{{ page.footnote }}</p>
      </div>

      <div class="absolute inset-0 animation-delay-300 motion-safe:animate-rise" aria-hidden="true">
        <div
          v-for="(p, i) in pieces" :key="i"
          class="absolute rotate-(--r) cursor-grab touch-none select-none active:cursor-grabbing" :class="[phonePlace[p.kind], p.phone_hidden && 'phone:hidden']"
          :style="{
            'left': `${p.x / 10}rem`, 'top': `${p.y / 10}rem`, 'width': `${p.w / 10}rem`,
            '--r': `${p.rotate || 0}deg`, 'z-index': offsets[i]?.z || p.z - 300,
            'translate': offsets[i] ? `${offsets[i].x}px ${offsets[i].y}px` : undefined,
          }"
          @pointerdown.prevent="drag(i, $event)"
        >
          <Pic v-if="p.silhouette" class="absolute inset-0 h-full w-full" :image="p.silhouette" :dw="p.w" alt="" />
          <Pic class="relative w-full" :image="p.image" :dw="p.w" alt="" :style="{ opacity: p.silhouette ? p.opacity : 1 }" />
        </div>
      </div>
    </div>
  </main>
</template>
