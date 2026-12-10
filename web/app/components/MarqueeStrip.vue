<script setup lang="ts">
// An endlessly scrolling line of names. Pauses under the mouse and can be dragged sideways.
// `seconds` is how long one pass takes; `phoneSeconds` the same on the phone canvas, where it differs.
const props = withDefaults(defineProps<{ items: string[], label?: string, seconds?: number, phoneSeconds?: number }>(), { seconds: 60 })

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
  const loop = Number(a.effect?.getComputedTiming().duration) || props.seconds * 1000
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
    class="cursor-grab touch-pan-y overflow-hidden py-10 select-none active:cursor-grabbing"
    @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up"
    @pointerenter="hover(true, $event)" @pointerleave="hover(false, $event)"
  >
    <div ref="track" class="flex w-max whitespace-nowrap will-change-transform motion-safe:animate-marquee [--secs:var(--desk-secs)] phone:[--secs:var(--phone-secs)]" :style="{ '--desk-secs': `${seconds}s`, '--phone-secs': `${phoneSeconds ?? seconds}s` }">
      <span v-for="n in 2" :key="n" class="flex-none whitespace-pre" :aria-hidden="n === 2 ? 'true' : undefined">
        <strong v-if="label" class="font-normal text-blue">{{ label }} </strong><template v-for="item in items" :key="item">{{ item }} | </template>
      </span>
    </div>
  </div>
</template>
