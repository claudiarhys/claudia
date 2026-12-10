<script setup lang="ts">
// Poster first; the video file is only requested when someone presses play.
// The play mark takes the text colour of whatever the player sits in.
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
  <div class="aspect-9/16 overflow-hidden bg-black desk:aspect-auto desk:h-259">
    <video
      v-if="playing && reel.video" ref="video" class="size-full object-cover" :src="reel.video.src"
      controls playsinline preload="auto" :aria-label="reel.title"
    />
    <button v-else type="button" class="relative block size-full cursor-pointer" :aria-label="`play ${reel.title}`" :disabled="!reel.video" @click="play">
      <!-- asked for at twice its width: a file the size of the box itself comes out soft and washed out -->
      <Pic class="size-full object-cover" :image="reel.poster" :dw="292" :pw="270" alt="" />
      <!-- the original's play mark: a rounded triangle in a ring, 22 across -->
      <svg v-if="reel.video" class="absolute top-1/2 left-1/2 size-22 -translate-1/2" viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <path d="M21 34.7014V21.2986C21 18.9667 23.5439 17.5264 25.5435 18.7261L36.7125 25.4275C38.6546 26.5927 38.6546 29.4073 36.7125 30.5725L25.5435 37.2739C23.5439 38.4737 21 37.0333 21 34.7014Z" fill="currentColor" stroke="currentColor" stroke-width="2" />
        <circle cx="28" cy="28" r="23" stroke="currentColor" stroke-width="2" />
      </svg>
    </button>
  </div>
</template>
