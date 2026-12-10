// v-reveal: fade an element in the first time it scrolls into view.
// v-reveal.scroll: on the desktop canvas the change follows the scroll position instead, as it did on the
// original: it starts when the element's top edge comes up into the window and is complete `span` canvas
// pixels later. Something already in the window when the page opens starts from the top of the page instead:
// it is not there until you scroll. With no options the element fades in over 750 pixels, easing out. Options:
//   span   how many canvas pixels of scrolling it takes
//   ease   'out' (fast then slow), 'in' (slow then fast), 'both' or 'none' (even)
//   scale  shrink to this size (0.9 = 90%) instead of fading in
//   from   grow from this size (0.6 = 60%) instead of fading in
//   lead   canvas pixels from the element's top edge up to the edge that sets it off: on the original
//          the widgets of one group changed together, from the top of the highest one
//   phone  follow the scroll position on the phone canvas too
// Without `phone` it behaves like plain v-reveal on the phone canvas, as it always does with reduced motion.
type Linked = { span: number, ease: 'in' | 'out' | 'both' | 'none', scale?: number, from?: number, lead?: number, phone?: boolean }

const curves = {
  in: (p: number) => p * p,
  out: (p: number) => 1 - (1 - p) ** 2,
  both: (p: number) => (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2),
  none: (p: number) => p,
}

export default defineNuxtPlugin((nuxtApp) => {
  let io: IntersectionObserver | undefined
  const observer = () =>
    (io ||= new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io!.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    ))

  const linked = new Map<HTMLElement, Linked>()
  let desk: MediaQueryList | undefined
  let still: MediaQueryList | undefined
  let frame = 0

  function update() {
    frame = 0
    const wide = desk!.matches, moving = !still!.matches
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    for (const [el, o] of linked) {
      if (!moving || !(wide || o.phone)) {
        el.style.opacity = el.style.transition = el.style.scale = ''
        continue
      }
      // where the top edge would be at full size: the middle of the box does not move as it changes size
      const box = el.getBoundingClientRect()
      const top = box.top + box.height / 2 - el.offsetHeight / 2 - (o.lead ?? 0) / 10 * rem
      const start = Math.max(0, top + window.scrollY - window.innerHeight)
      const p = Math.min(1, Math.max(0, (window.scrollY - start) / (o.span / 10 * rem)))
      const v = curves[o.ease](p)
      el.style.transition = 'none'
      if (o.from) el.style.scale = String(o.from + (1 - o.from) * v)
      else if (o.scale) el.style.scale = String(1 - (1 - o.scale) * v)
      else el.style.opacity = String(v)
    }
  }
  const schedule = () => { frame ||= requestAnimationFrame(update) }

  function listen() {
    if (desk) return
    desk = window.matchMedia('not all and (max-width: 760px)')
    still = window.matchMedia('(prefers-reduced-motion: reduce)')
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
  }

  nuxtApp.vueApp.directive('reveal', {
    mounted(el: HTMLElement, binding) {
      observer().observe(el)
      if (binding.modifiers.scroll) {
        listen()
        linked.set(el, { span: 750, ease: 'out', ...binding.value })
        update()
      }
    },
    unmounted(el: HTMLElement) {
      io?.unobserve(el)
      linked.delete(el)
    },
  })
})
