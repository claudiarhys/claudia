<script setup lang="ts">
/**
 * A CMS image rendered as responsive WebP.
 * `dw` / `pw` are the width it occupies on the desktop (1024) and phone (320) canvases;
 * the browser uses them to pick the smallest file that still looks sharp.
 */
const props = withDefaults(defineProps<{
  image: { src: string, width: number, height: number, alt?: string }
  dw: number
  pw?: number
  alt?: string
  eager?: boolean
  full?: boolean
}>(), { eager: false, full: false })

const img = useImage()
const LADDER = [160, 320, 480, 720, 1080, 1600, 2400]

const widths = computed(() => {
  const max = Math.min(props.image.width, 2880)
  return [...LADDER.filter(w => w < max * 0.9), max]
})
const url = (w: number) => img(props.image.src, { width: w, format: 'webp', quality: 80 })
const srcset = computed(() => widths.value.map(w => `${url(w)} ${w}w`).join(', '))
const pct = (v: number, base: number) => +(v / base * 100).toFixed(1)
const sizes = computed(() => props.full
  ? '100vw'
  : `(max-width: 760px) min(${pct(props.pw ?? props.dw, 320)}vw, ${Math.round((props.pw ?? props.dw) * 1.63)}px), min(${pct(props.dw, 1024)}vw, ${Math.round(props.dw * 2.35)}px)`)
const fallback = computed(() => url(widths.value[Math.min(2, widths.value.length - 1)]!))

// tell the static build which image variants to write to disk
prerenderUrls(widths.value.map(url))
</script>

<template>
  <img
    :src="fallback"
    :srcset="srcset"
    :sizes="sizes"
    :width="image.width"
    :height="image.height"
    :alt="alt ?? image.alt ?? ''"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : undefined"
    decoding="async"
    draggable="false"
  >
</template>
