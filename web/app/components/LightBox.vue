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
</script>

<template>
  <dialog ref="dialog" class="lb" aria-label="image viewer" @close="index = null" @keydown="onKey" @click.self="index = null">
    <template v-if="current">
      <figure class="lb__fig" @click.self="index = null">
        <Pic :key="current.src" :image="current" :dw="1024" full />
      </figure>
      <button type="button" class="lb__btn lb__prev" aria-label="previous image" @click="step(-1)">‹</button>
      <button type="button" class="lb__btn lb__next" aria-label="next image" @click="step(1)">›</button>
      <button type="button" class="lb__btn lb__close" aria-label="close" @click="index = null">×</button>
      <p class="lb__count" aria-live="polite">{{ (index ?? 0) + 1 }} / {{ images.length }}</p>
    </template>
  </dialog>
</template>

<style scoped>
.lb {
  width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0;
  background: rgba(20, 21, 24, 0.9); color: var(--cream);
}
.lb::backdrop { background: rgba(0, 0, 0, 0.5); }
.lb__fig { margin: 0; width: 100%; height: 100%; display: grid; place-items: center; padding: 4vh 9vw; cursor: zoom-out; }
.lb__fig :deep(img) { max-width: 100%; max-height: 92vh; width: auto; height: auto; object-fit: contain; cursor: default; animation: rise 0.2s both; }
.lb__btn {
  position: absolute; width: 44px; height: 44px; display: grid; place-items: center;
  border: 1px solid var(--red); border-radius: 50%; background: var(--ink); color: var(--cream);
  font: 400 24px/1 Georgia, serif; cursor: pointer; transition: background-color 0.15s, color 0.15s;
}
.lb__btn:hover { background: var(--cream); color: var(--ink); }
.lb__prev { left: 2vw; top: 50%; translate: 0 -50%; }
.lb__next { right: 2vw; top: 50%; translate: 0 -50%; }
.lb__close { right: 2vw; top: 2vh; }
.lb__count { position: absolute; left: 0; right: 0; bottom: 1.5vh; text-align: center; font: 700 13px/1 var(--display); letter-spacing: 0.3em; pointer-events: none; }
</style>
