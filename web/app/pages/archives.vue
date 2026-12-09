<script setup lang="ts">
const { site, archives: page, projects, personalWorks } = await useContent()
usePageSeo(site, page, '/archives/')

const firstRow = computed(() => projects.slice(0, 3))
const rest = computed(() => projects.slice(3))

// every personal-work image, in page order, for the lightbox
const gallery = computed(() => personalWorks.flatMap((w: any) =>
  w.images.map((i: any) => ({ ...i.image, alt: i.image.alt || w.title.replace(/\n/g, ' ') }))))
const galleryIndex = (w: number, i: number) =>
  personalWorks.slice(0, w).reduce((n: number, x: any) => n + x.images.length, 0) + i
const open = ref<number | null>(null)

// the three faint stars behind the top of the page
const stars = [
  '-top-8.5 -left-11 w-387 -rotate-9 phone:-top-203.5 phone:left-69',
  'top-46 left-708 w-[33.46rem] rotate-18 phone:left-356',
  'top-255.5 left-[20.97rem] w-492 rotate-29 phone:-left-142',
]
// Inside a cluster, things are placed with --x, --y and --w: percentages of the cluster's width (--cw).
const placed = 'absolute top-[calc(var(--cw)*var(--y)/100)] left-[calc(var(--cw)*var(--x)/100)] w-[calc(var(--cw)*var(--w)/100)]'
</script>

<template>
  <main class="relative overflow-x-clip pb-280 phone:pb-60">
    <PageBackdrop :image="page.background" :opacity="page.background_opacity" />
    <div class="canvas z-1">
      <div class="pointer-events-none absolute inset-0" aria-hidden="true">
        <Pic v-for="(star, n) in stars" :key="n" :image="page.star" :dw="492" :pw="387" class="absolute max-w-none opacity-40" :class="star" alt="" />
      </div>

      <section class="relative h-579 phone:h-auto phone:pt-209">
        <h1 class="absolute top-129 left-139 w-746 animation-delay-50 motion-safe:animate-zoom-in phone:static phone:mx-auto phone:w-284">
          <Pic class="w-full" :image="page.heading" :dw="746" :pw="284" eager />
        </h1>
        <p class="absolute top-176 right-139 text-right text-tiny whitespace-nowrap text-red animation-delay-200 motion-safe:animate-rise phone:static phone:mx-auto phone:mt-10 phone:text-center">{{ page.subtitle }}</p>
        <div class="absolute top-262 left-360.5 w-301 text-center animation-delay-200 motion-safe:animate-rise phone:static phone:mx-auto phone:mt-30 phone:w-290">
          <p class="mb-39 flex justify-center gap-14 text-body phone:mb-26">
            <a class="hover:text-red" href="#professional">professional work</a><span class="text-red" aria-hidden="true">|</span><a class="hover:text-red" href="#personal">personal work</a>
          </p>
          <RichText class="text-body" :blocks="page.intro" />
          <p class="mt-13 text-body text-red">{{ page.kicker }}</p>
        </div>
      </section>

      <section id="professional" class="relative scroll-mt-40 phone:mt-50">
        <RichText class="text-center text-small" :blocks="page.collab" />
        <!-- the lettered name lists are unreadable at phone size; the original hid them too -->
        <div class="mx-auto mt-29 w-768 phone:hidden"><Pic class="w-full" :image="page.clients" :dw="768" :pw="300" /></div>

        <ul class="mx-auto mt-41 grid w-768 grid-cols-[repeat(3,23.2rem)] justify-between phone:mt-34 phone:w-232 phone:grid-cols-[1fr] phone:gap-y-34">
          <li v-for="p in firstRow" :key="p.slug"><ProjectCard :project="p" /></li>
        </ul>

        <div v-reveal class="reveal mx-auto mt-45 w-755 phone:hidden"><Pic class="w-full" :image="page.artists" :dw="755" :pw="300" /></div>
        <div v-reveal class="reveal mx-auto mt-45 w-36 phone:mt-34" aria-hidden="true"><Pic :image="site.glyph" :dw="36" alt="" /></div>

        <!-- on the desktop canvas the middle column hangs lower than its neighbours -->
        <ul class="mx-auto mt-9 grid w-775 grid-cols-[repeat(3,22.8rem)] justify-between gap-y-42 pb-54 phone:mt-34 phone:w-232 phone:grid-cols-[1fr] phone:gap-y-34 phone:pb-0">
          <li v-for="p in rest" :key="p.slug" v-reveal class="reveal desk:nth-[3n+2]:translate-y-54"><ProjectCard :project="p" /></li>
        </ul>
      </section>

      <section id="personal" class="relative mt-110 scroll-mt-60 phone:mt-80">
        <header class="relative h-219 text-center phone:mb-40 phone:h-auto phone:pt-100">
          <Pic class="absolute top-0 left-138 w-145 -scale-x-100 opacity-50 phone:left-72 phone:w-77" :image="page.creature" :dw="145" :pw="77" alt="" aria-hidden="true" />
          <Pic class="absolute top-0 left-744 w-149 opacity-50 phone:left-167 phone:w-79" :image="page.creature" :dw="149" :pw="79" alt="" aria-hidden="true" />
          <h2 class="mx-auto w-327 phone:w-273"><Pic class="w-full" :image="page.personal_heading" :dw="327" :pw="273" /></h2>
          <p class="mt-8 text-body">{{ page.personal_subtitle }}</p>
          <p class="mt-12 text-tiny text-red">{{ page.personal_hint }}</p>
        </header>

        <div class="mx-auto grid w-755 grid-cols-[repeat(2,var(--cw))] justify-between gap-y-86 [--cw:30.7rem] phone:w-(--cw) phone:grid-cols-[1fr] phone:gap-y-50 phone:[--cw:27.8rem]">
          <article
            v-for="(w, wi) in personalWorks" :key="w.slug" v-reveal class="reveal relative h-[calc(var(--cw)*var(--h)/100)] w-(--cw)"
            :style="{ '--h': w.height }"
          >
            <button
              v-for="(im, ii) in w.images" :key="ii" type="button"
              :class="[placed, 'cursor-zoom-in transition-transform duration-250 ease-soft hover:z-80! hover:scale-104 focus-visible:z-80! focus-visible:scale-104']"
              :style="{ '--x': im.x, '--y': im.y, '--w': im.w, 'z-index': im.z - 300 }"
              :aria-label="`expand image ${ii + 1} of ${w.images.length}: ${w.title.replace(/\n/g, ' ')}`"
              @click="open = galleryIndex(wi, ii)"
            >
              <Pic class="w-full" :image="im.image" :dw="Math.round(im.w * 3.07)" alt="" />
            </button>
            <div
              :class="[placed, 'pointer-events-none z-90 whitespace-pre-line', w.text_align === 'right' && 'text-right']"
              :style="{ '--x': w.text_x, '--y': w.text_y, '--w': w.text_w }"
            >
              <h3 class="text-label">{{ w.title }}</h3>
              <p class="mb-10 text-[0.9rem] leading-10 tracking-normal text-red">{{ w.blurb }}</p>
              <a v-if="w.url" class="link-dotted pointer-events-auto text-link text-cream" :href="w.url" target="_blank" rel="noopener">{{ w.link_label }}</a>
              <span v-else class="text-link text-cream">{{ w.link_label }}</span>
            </div>
          </article>
        </div>
      </section>
    </div>

    <LightBox v-model="open" :images="gallery" />
  </main>
</template>
