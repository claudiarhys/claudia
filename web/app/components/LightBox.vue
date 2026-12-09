<script setup lang="ts">
// Full-window image viewer. Uses <dialog> so focus trapping and Esc come from the browser.
const props = defineProps<{ images: { src: string, width: number, height: number, alt?: string }[] }>()
const index = defineModel<number | null>({ default: null })

const dialog = ref<HTMLDialogElement>()
const current = computed(() => (index.value == null ? null : props.images[index.value]))
const step = (d: number) => {
  if (index.value != null) index.value = (index.value + d + props.images.length) % props.images.length
}

watch(index, (v) => {
  const el = dialog.value
  if (!el) return
  if (v != null && !el.open) el.showModal()
  if (v == null && el.open) el.close()
})

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') step(1)
  if (e.key === 'ArrowLeft') step(-1)
}

// The viewer is sized in real pixels, not canvas units: it covers the window whatever the page scale.
const button = 'absolute grid size-[44px] cursor-pointer place-items-center rounded-full border border-red bg-ink font-[family-name:Georgia,serif] text-[24px] leading-none font-normal tracking-normal text-cream transition-colors hover:bg-cream hover:text-ink'
</script>

<template>
  <dialog
    ref="dialog" class="h-dvh max-h-none w-screen max-w-none bg-[rgb(20_21_24/0.9)] text-cream backdrop:bg-black/50"
    aria-label="image viewer" @close="index = null" @keydown="onKey" @click.self="index = null"
  >
    <template v-if="current">
      <figure class="grid size-full cursor-zoom-out place-items-center px-[9vw] py-[4vh]" @click.self="index = null">
        <Pic :key="current.src" class="h-auto max-h-[92vh] w-auto max-w-full animate-appear cursor-default object-contain" :image="current" :dw="1024" full />
      </figure>
      <button type="button" :class="[button, 'top-1/2 left-[2vw] -translate-y-1/2']" aria-label="previous image" @click="step(-1)">‹</button>
      <button type="button" :class="[button, 'top-1/2 right-[2vw] -translate-y-1/2']" aria-label="next image" @click="step(1)">›</button>
      <button type="button" :class="[button, 'top-[2vh] right-[2vw]']" aria-label="close" @click="index = null">×</button>
      <p class="pointer-events-none absolute inset-x-0 bottom-[1.5vh] text-center font-display text-[13px] leading-none font-bold tracking-[0.3em]" aria-live="polite">{{ (index ?? 0) + 1 }} / {{ images.length }}</p>
    </template>
  </dialog>
</template>
