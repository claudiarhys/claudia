// v-reveal: fade an element in the first time it scrolls into view.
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

  nuxtApp.vueApp.directive('reveal', {
    mounted(el: HTMLElement) {
      observer().observe(el)
    },
    unmounted(el: HTMLElement) {
      io?.unobserve(el)
    },
  })
})
