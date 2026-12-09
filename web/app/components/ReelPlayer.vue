<script setup lang="ts">
// Poster first; the video file is only requested when someone presses play.
const props = defineProps<{ reel: Record<string, any> }>()
const playing = ref(false)
const video = ref<HTMLVideoElement>()

async function play() {
  playing.value = true
  await nextTick()
  video.value?.play().catch(() => {})
}
</script>

<template>
  <div class="aspect-9/16 overflow-hidden bg-black">
    <video
      v-if="playing && reel.video" ref="video" class="size-full object-cover" :src="reel.video.src"
      controls playsinline preload="auto" :aria-label="reel.title"
    />
    <button v-else type="button" class="group relative block size-full cursor-pointer" :aria-label="`play ${reel.title}`" :disabled="!reel.video" @click="play">
      <Pic class="size-full object-cover" :image="reel.poster" :dw="146" :pw="135" alt="" />
      <span
        v-if="reel.video" aria-hidden="true"
        class="absolute top-1/2 left-1/2 size-22 -translate-1/2 bg-ink transition-[scale] [clip-path:polygon(15%_5%,95%_50%,15%_95%)] group-hover:scale-120 group-hover:bg-red"
      />
    </button>
  </div>
</template>
