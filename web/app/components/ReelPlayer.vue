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
  <div class="reel">
    <video
      v-if="playing && reel.video" ref="video" :src="reel.video.src"
      controls playsinline preload="auto" :aria-label="reel.title"
    />
    <button v-else type="button" class="reel__poster" :aria-label="`play ${reel.title}`" :disabled="!reel.video" @click="play">
      <Pic :image="reel.poster" :dw="146" :pw="135" alt="" />
      <span v-if="reel.video" class="reel__play" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.reel { aspect-ratio: 9 / 16; background: #000; overflow: hidden; }
.reel video, .reel__poster { width: 100%; height: 100%; }
.reel video { object-fit: cover; }
.reel__poster { position: relative; display: block; padding: 0; border: 0; background: none; cursor: pointer; }
.reel__poster :deep(img) { width: 100%; height: 100%; object-fit: cover; }
.reel__play {
  position: absolute; left: 50%; top: 50%; width: 2.2rem; height: 2.2rem; translate: -50% -50%;
  background: var(--ink); clip-path: polygon(15% 5%, 95% 50%, 15% 95%);
  transition: scale 0.15s;
}
.reel__poster:hover .reel__play { scale: 1.2; background: var(--red); }
</style>
