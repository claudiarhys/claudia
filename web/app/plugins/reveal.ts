// v-reveal: fade an element in the first time it scrolls into view.
// v-reveal.scroll: on the desktop canvas the fade follows the scroll position instead, as it did on the
// original: it starts when the element's top edge comes up into the window and is complete 750 canvas
// pixels later, easing out. On the phone canvas (and with reduced motion) it behaves like plain v-reveal.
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

  const linked = new Set<HTMLElement>()
  let desk: MediaQueryList | undefined
  let still: MediaQueryList | undefined
  let frame = 0

  function update() {
    frame = 0
    const live = desk!.matches && !still!.matches
    const span = 75 * parseFloat(getComputedStyle(document.documentElement).fontSize)
    for (const el of linked) {
      if (!live) {
        el.style.opacity = el.style.transition = ''
        continue
      }
      const p = Math.min(1, Math.max(0, (window.innerHeight - el.getBoundingClientRect().top) / span))
      el.style.transition = 'none'
      el.style.opacity = String(1 - (1 - p) ** 2)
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
        linked.add(el)
        update()
      }
    },
    unmounted(el: HTMLElement) {
      io?.unobserve(el)
      linked.delete(el)
    },
  })
})
