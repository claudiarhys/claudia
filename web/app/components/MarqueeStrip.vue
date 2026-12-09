<script setup lang="ts">
// An endlessly scrolling line of names. Pauses under the mouse and can be dragged sideways.
const props = withDefaults(defineProps<{ items: string[], label?: string, seconds?: number }>(), { seconds: 60 })

const track = ref<HTMLElement>()
const anim = () => track.value?.getAnimations()[0]
let drag: { x: number, t: number } | null = null

function down(e: PointerEvent) {
  const a = anim()
  if (!a) return
  a.pause()
  drag = { x: e.clientX, t: Number(a.currentTime) || 0 }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function move(e: PointerEvent) {
  const a = anim()
  if (!drag || !a || !track.value) return
  const loop = props.seconds * 1000
  const t = drag.t - ((e.clientX - drag.x) / (track.value.scrollWidth / 2)) * loop
  a.currentTime = ((t % loop) + loop) % loop
}
function up() {
  if (!drag) return
  drag = null
  anim()?.play()
}
const hover = (on: boolean, e: PointerEvent) => {
  if (e.pointerType !== 'mouse' || drag) return
  on ? anim()?.pause() : anim()?.play()
}
</script>

<template>
  <div
    class="marquee"
    @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up"
    @pointerenter="hover(true, $event)" @pointerleave="hover(false, $event)"
  >
    <div ref="track" class="marquee__track" :style="{ animationDuration: `${seconds}s` }">
      <span v-for="n in 2" :key="n" :aria-hidden="n === 2 ? 'true' : undefined">
        <strong v-if="label">{{ label }} </strong><template v-for="item in items" :key="item">{{ item }} | </template>
      </span>
    </div>
  </div>
</template>

<style scoped>
.marquee { overflow: hidden; padding: 1rem 0; cursor: grab; user-select: none; touch-action: pan-y; }
.marquee:active { cursor: grabbing; }
.marquee__track { display: flex; width: max-content; white-space: nowrap; animation: marquee linear infinite; will-change: transform; }
.marquee__track span { flex: none; white-space: pre; }
.marquee__track strong { font-weight: 400; color: var(--blue); }
@keyframes marquee { to { transform: translateX(-50%); } }
@media (prefers-reduced-motion: reduce) { .marquee__track { animation: none; } }
</style>
