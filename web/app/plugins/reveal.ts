// v-reveal: fade an element in the first time it scrolls into view.
// v-reveal.scroll: on the desktop canvas the change follows the scroll position instead, as it did on the
// original: it starts when the element's top edge comes up into the window and is complete `span` canvas
// pixels later. With no options the element fades in over 750 pixels, easing out. Options:
//   span   how many canvas pixels of scrolling it takes
//   ease   'out' (fast then slow), 'in' (slow then fast) or 'both'
//   scale  shrink to this size (0.9 = 90%) instead of fading in
// On the phone canvas (and with reduced motion) it behaves like plain v-reveal.
type Linked = { span: number, ease: 'in' | 'out' | 'both', scale?: number }

const curves = {
  in: (p: number) => p * p,
  out: (p: number) => 1 - (1 - p) ** 2,
  both: (p: number) => (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2),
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
    const live = desk!.matches && !still!.matches
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    for (const [el, o] of linked) {
      if (!live) {
        el.style.opacity = el.style.transition = el.style.scale = ''
        continue
      }
      // where the top edge would be at full size: the middle of the box does not move as it shrinks
      const box = el.getBoundingClientRect()
      const top = box.top + box.height / 2 - el.offsetHeight / 2
      const p = Math.min(1, Math.max(0, (window.innerHeight - top) / (o.span / 10 * rem)))
      const v = curves[o.ease](p)
      el.style.transition = 'none'
      if (o.scale) el.style.scale = String(1 - (1 - o.scale) * v)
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
