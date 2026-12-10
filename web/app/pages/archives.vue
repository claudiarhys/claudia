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
  // on the desktop canvas the original cropped this one to a shorter box, which lifts it
  'top-255.5 left-[20.97rem] w-492 rotate-29 desk:top-[23.69rem] phone:-left-142',
]
// Inside a cluster, things are placed with --x, --y and --w: percentages of the cluster's width (--cw).
const placed = 'absolute top-[calc(var(--cw)*var(--y)/100)] left-[calc(var(--cw)*var(--x)/100)] w-[calc(var(--cw)*var(--w)/100)]'
</script>

<template>
  <main class="relative overflow-x-clip pb-285 phone:pb-60">
    <PageBackdrop :image="page.background" :opacity="page.background_opacity" />
    <div class="canvas z-1">
      <div class="pointer-events-none absolute inset-0" aria-hidden="true">
        <Pic v-for="(star, n) in stars" :key="n" :image="page.star" :dw="492" :pw="387" class="absolute max-w-none opacity-40" :class="star" alt="" />
      </div>

      <section class="relative h-579 phone:h-auto phone:pt-209">
        <h1 class="absolute top-129 left-139 w-746 animation-delay-500 motion-safe:animate-loom phone:static phone:mx-auto phone:w-284">
          <Pic class="w-full" :image="page.heading" :dw="746" :pw="284" eager />
        </h1>
        <p class="absolute top-176 right-139 text-right text-tiny whitespace-nowrap text-red animation-delay-500 motion-safe:animate-fade phone:static phone:mx-auto phone:mt-10 phone:text-center">{{ page.subtitle }}</p>
        <div class="absolute top-262 left-360.5 w-301 text-center animation-delay-500 motion-safe:animate-fade phone:static phone:mx-auto phone:mt-30 phone:w-290">
          <!-- the bar sits a little left of centre, as typed on the original (three spaces before it, four after) -->
          <p class="mb-39 text-body phone:mb-26">
            <a class="link-dots" href="#professional">professional work</a><span class="mx-14 text-red desk:mr-[1.31rem] desk:ml-[0.98rem]" aria-hidden="true">|</span><a class="link-dots" href="#personal">personal work</a>
          </p>
          <RichText class="text-body" :blocks="page.intro" />
          <p class="mt-13 text-body text-red">{{ page.kicker }}</p>
        </div>
      </section>

      <section id="professional" class="relative scroll-mt-40 phone:mt-50">
        <RichText class="text-center text-small desk:leading-13 desk:tracking-[0.1rem]" :blocks="page.collab" />
        <!-- the lettered name lists are unreadable at phone size; the original hid them too -->
        <div class="mx-auto mt-29 w-768 phone:hidden"><Pic class="w-full" :image="page.clients" :dw="768" :pw="300" /></div>

        <ul class="mx-auto mt-41 grid w-768 grid-cols-[repeat(3,23.2rem)] justify-between desk:h-202 phone:mt-34 phone:w-232 phone:grid-cols-[1fr] phone:gap-y-34">
          <li v-for="p in firstRow" :key="p.slug"><ProjectCard :project="p" /></li>
        </ul>

        <!-- Desktop: the rest of the section fades in as one, following the scroll. Phone: piece by piece. -->
        <div v-reveal.scroll class="desk:reveal">
          <div class="mx-auto mt-45 w-755 phone:hidden"><Pic class="w-full" :image="page.artists" :dw="755" :pw="300" /></div>
          <div v-reveal class="mx-auto mt-45 w-36 desk:h-53 phone:reveal phone:mt-34" aria-hidden="true"><Pic :image="site.glyph" :dw="36" alt="" /></div>

          <!-- On the desktop canvas these are a touch smaller, in columns starting at 128, 400 and 675 and rows
               263 apart; the middle column hangs lower than its neighbours (57 in the first row, 50 in the second). -->
          <ul
            class="mt-9 grid w-775 phone:mx-auto phone:mt-34 phone:w-232 phone:grid-cols-[1fr] phone:gap-y-34
              desk:ml-128 desk:auto-rows-[26.3rem] desk:grid-cols-[27.2rem_27.5rem_22.8rem] desk:[--card-gap:1.5rem] desk:[--card-ratio:228/137]"
          >
            <li v-for="p in rest" :key="p.slug" v-reveal class="phone:reveal desk:w-228 desk:nth-[3n+2]:translate-y-57 desk:nth-[5]:translate-y-50"><ProjectCard :project="p" /></li>
          </ul>
        </div>
      </section>

      <section id="personal" class="relative mt-120 scroll-mt-60 phone:mt-80">
        <header class="relative h-219 text-center phone:mb-40 phone:h-auto phone:pt-100">
          <!-- everything in this header arrives from 256% when it scrolls into view -->
          <div v-reveal class="reveal-loom absolute top-2 left-138 w-145 phone:top-0 phone:left-72 phone:w-77" aria-hidden="true">
            <Pic class="w-full -scale-x-100 opacity-50" :image="page.creature" :dw="145" :pw="77" alt="" />
          </div>
          <div v-reveal class="reveal-loom absolute top-0 left-744 w-149 phone:left-167 phone:w-79" aria-hidden="true">
            <Pic class="w-full opacity-50" :image="page.creature" :dw="149" :pw="79" alt="" />
          </div>
          <h2 v-reveal class="reveal-loom relative mx-auto w-327 desk:-left-0.5 desk:h-108 phone:w-273"><Pic class="w-full" :image="page.personal_heading" :dw="327" :pw="273" /></h2>
          <p v-reveal class="reveal-loom mt-8 text-body">{{ page.personal_subtitle }}</p>
          <p v-reveal class="reveal-loom mt-12 text-tiny text-red">{{ page.personal_hint }}</p>
        </header>

        <div class="grid w-755 grid-cols-[repeat(2,var(--cw))] justify-between gap-y-86 [--cw:30.7rem] desk:ml-133 phone:mx-auto phone:w-(--cw) phone:grid-cols-[1fr] phone:gap-y-50 phone:[--cw:27.8rem]">
          <article
            v-for="(w, wi) in personalWorks" :key="w.slug" v-reveal.scroll class="reveal relative h-[calc(var(--cw)*var(--h)/100)] w-(--cw)"
            :style="{ '--h': w.height }"
          >
            <button
              v-for="(im, ii) in w.images" :key="ii" type="button"
              :class="[placed, 'cursor-ghost transition-transform duration-250 ease-soft hover:z-80! hover:scale-104 focus-visible:z-80! focus-visible:scale-104']"
              :style="{ '--x': im.x, '--y': im.y, '--w': im.w, 'z-index': im.z - 300 }"
              :aria-label="`expand image ${ii + 1} of ${w.images.length}: ${w.title.replace(/\n/g, ' ')}`"
              @click="open = galleryIndex(wi, ii)"
            >
              <Pic class="w-full" :image="im.image" :dw="Math.round(im.w * 3.07)" alt="" />
            </button>
            <!-- The words lie over the pictures but let the mouse through to them. Their box itself sits under
                 the pictures, so the ghost stays on the mouse wherever the words are. -->
            <div
              :class="[placed, 'cursor-ghost', w.text_align === 'right' && 'text-right']"
              :style="{ '--x': w.text_x, '--y': w.text_y, '--w': w.text_w }"
            >
              <div class="pointer-events-none relative z-90">
                <h3 class="text-label whitespace-pre-line">{{ w.title }}</h3>
                <p class="mb-7 text-[0.9rem] leading-10 tracking-normal whitespace-pre-line text-red phone:mb-10">{{ w.blurb }}</p>
                <p class="desk:text-link">
                  <a v-if="w.url" class="link-dots pointer-events-auto text-link text-cream" :href="w.url" target="_blank" rel="noopener">{{ w.link_label }}</a>
                  <span v-else class="text-link text-cream">{{ w.link_label }}</span>
                </p>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>

    <LightBox v-model="open" :images="gallery" />
  </main>
</template>
