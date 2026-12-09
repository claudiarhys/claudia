<script setup lang="ts">
// The unlinked portfolio page: light, hand-drawn, and separate from the rest of the site.
const { site, portfolio: page, portfolioArt, projects } = await useContent()
usePageSeo(site, page, '/portfolio/')
useHead({
  htmlAttrs: { class: 'theme-light' },
  meta: [{ name: 'theme-color', content: '#fdfdff' }],
})

// "hi, i'm" -> first word blue, the rest pink
const hello = computed(() => {
  const [first, ...rest] = String(page.hello_start ?? '').split(' ')
  return { first, rest: rest.length ? ' ' + rest.join(' ') : '' }
})

// bio: one line per line break; each highlighted phrase takes the next colour
const bioLines = computed(() => {
  const lines: { text: string, hl: number | null }[][] = [[]]
  let n = 0
  for (const block of page.bio ?? []) {
    for (const span of block.children ?? []) {
      const marked = (span.marks ?? []).some((m: string) => m === 'em' || m === 'strong')
      const hl = marked ? n++ % 3 : null
      String(span.text ?? '').split('\n').forEach((part, i) => {
        if (i > 0) lines.push([])
        if (part) lines[lines.length - 1]!.push({ text: part, hl })
      })
    }
    lines.push([])
  }
  return lines.filter(l => l.length)
})

const list = (text?: string) => String(text ?? '').split('\n').map(s => s.trim()).filter(Boolean)

// collages: positions are canvas pixels; the bounding box lets the phone layout scale them down
const works = computed(() => portfolioArt.map((w: any) => {
  const boxes = w.images.map((i: any) => ({ ...i, h: i.w * i.image.height / i.image.width }))
  const x0 = Math.min(...boxes.map((b: any) => b.x))
  const y0 = Math.min(...boxes.map((b: any) => b.y))
  const bw = Math.max(...boxes.map((b: any) => b.x + b.w)) - x0
  const bh = Math.max(...boxes.map((b: any) => b.y + b.h)) - y0
  return { ...w, boxes, box: { x: x0, y: y0, w: bw, h: bh } }
}))
const gallery = computed(() => portfolioArt.flatMap((w: any) => w.images.map((i: any) => ({ ...i.image, alt: i.image.alt || w.title }))))
const galleryIndex = (w: number, i: number) =>
  portfolioArt.slice(0, w).reduce((n: number, x: any) => n + x.images.length, 0) + i
const open = ref<number | null>(null)

const external = (url: string) => /^https?:/.test(url)

// pill buttons, in the colours the CMS offers
const pill = 'inline-flex h-27 items-center justify-center rounded-full font-hand text-[1.8rem] leading-none tracking-[0.1rem] whitespace-nowrap transition-colors phone:h-26 phone:w-138 phone:text-[1.4rem] phone:tracking-[0.05rem]'
const pills: Record<string, string> = {
  pink: 'w-188 bg-pink text-white hover:bg-blue/80',
  blue: 'w-188 bg-blue text-white hover:bg-pink/80',
  green: 'w-188 bg-green text-white hover:bg-pink/80',
  outline: 'w-216 border-[0.2rem] border-green bg-blush text-pink hover:border-pink hover:bg-pink hover:text-white',
}
// the highlighted phrases in the bio take these in turn
const highlights = ['bg-pink', 'bg-green', 'bg-blue']
// the links under the greeting (the ghost between them is one too)
const jump = 'absolute top-295 text-[1.5rem] leading-13 tracking-[0.4rem] hover:text-pink phone:relative phone:top-auto phone:right-auto phone:left-auto phone:text-[1.4rem] phone:tracking-[0.25rem]'
// section headings, each with a star stuck on
const title = 'absolute w-346 phone:relative phone:top-auto phone:left-auto phone:w-auto'
const titleText = 'text-center font-loud text-[10rem] leading-90 tracking-[0.1rem] whitespace-nowrap phone:text-[5.6rem] phone:leading-56'
const titleStar = 'absolute w-56 -rotate-6 phone:-top-24 phone:right-64 phone:left-auto phone:w-36'
// the scrolling strips of names
const strip = 'absolute left-0 w-full text-[1.6rem] leading-22 tracking-[0.5rem] text-black phone:static phone:my-20 phone:text-[1.4rem] phone:tracking-[0.35rem]'
</script>

<template>
  <main class="overflow-x-clip bg-paper font-hand tracking-normal text-ink">
    <div class="canvas">
      <section class="relative h-500 phone:h-auto phone:px-16 phone:pt-60">
        <h1 class="absolute top-171 left-200 flex w-624 items-start justify-center font-loud text-[10rem] leading-90 tracking-[0.1rem] whitespace-nowrap animation-delay-50 motion-safe:animate-rise phone:static phone:w-auto phone:flex-wrap phone:text-[5.6rem] phone:leading-52">
          <span><span class="text-blue">{{ hello.first }}</span><span class="text-pink">{{ hello.rest }}</span></span>
          <Pic class="mr-22 ml-4 w-140 flex-none phone:mr-0 phone:ml-6 phone:w-84" :image="page.photo" :dw="140" :pw="90" eager />
          <span class="text-green phone:-mt-12 phone:basis-full phone:text-center">{{ page.hello_end }}</span>
        </h1>
        <nav class="animation-delay-200 motion-safe:animate-rise phone:mt-30 phone:flex phone:items-start phone:justify-between phone:px-10" aria-label="on this page">
          <a :class="[jump, 'left-200 underline decoration-pink decoration-[0.1rem] underline-offset-[0.35rem]']" href="#web-design">web-design</a>
          <NuxtLink
            :class="[jump, 'group left-602 w-74 motion-safe:animate-ghost motion-reduce:-translate-y-11 motion-reduce:rotate-1 phone:-mt-10 phone:w-56']"
            to="/" :aria-label="page.ghost_label"
          >
            <Pic class="w-full" :image="page.ghost" :dw="74" :pw="56" alt="" eager />
            <span
              class="absolute top-full left-1/2 -translate-x-1/2 translate-y-2 font-loud text-[1.3rem] tracking-[0.05rem] whitespace-nowrap text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 phone:text-[1.1rem] phone:opacity-100"
              aria-hidden="true"
            >{{ page.ghost_label }}</span>
          </NuxtLink>
          <a :class="[jump, 'right-200 underline decoration-green decoration-[0.1rem] underline-offset-[0.35rem]']" href="#digital-art">digital art</a>
        </nav>
      </section>

      <section class="relative h-530 phone:h-auto phone:px-20 phone:pt-110 phone:pb-40 phone:text-center">
        <Pic class="absolute top-63 left-72 w-71 -rotate-9 phone:top-16 phone:left-24 phone:w-36" :image="page.sticker_left" :dw="71" :pw="40" alt="" />
        <Pic class="absolute top-221 left-887 w-74 rotate-10 phone:top-40 phone:right-26 phone:left-auto phone:w-42" :image="page.sticker_right" :dw="74" :pw="44" alt="" />
        <p v-reveal class="reveal absolute top-141 left-200 w-643 text-center text-[1.8rem] leading-18 tracking-[0.7rem] phone:static phone:w-auto phone:text-[1.5rem] phone:leading-21 phone:tracking-[0.22rem]">
          <span v-for="(line, i) in bioLines" :key="i" class="block whitespace-nowrap phone:inline phone:whitespace-normal"><template v-for="(s, j) in line" :key="j"><mark v-if="s.hl != null" class="-ml-3 pl-5 text-white phone:m-0 phone:box-decoration-clone phone:py-1 phone:pr-2 phone:pl-4" :class="highlights[s.hl]">{{ s.text }}</mark><template v-else>{{ s.text }}</template></template>{{ ' ' }}</span>
        </p>
        <a v-reveal class="reveal absolute top-309 left-418 phone:static phone:mt-26" :class="[pill, pills.pink]" :href="`mailto:${site.email}`">{{ page.cta_label }}</a>
      </section>

      <section id="web-design" class="relative h-1162 scroll-mt-0 phone:h-auto phone:pt-50">
        <div :class="[title, 'top-76 left-150']">
          <Pic :class="[titleStar, '-top-28 left-271']" :image="page.star" :dw="56" :pw="36" alt="" />
          <h2 :class="titleText"><span class="text-pink">{{ page.web_heading_start }}</span><span class="text-green">{{ page.web_heading_end }}</span></h2>
        </div>
        <RichText
          class="absolute top-62 left-527 w-400 text-[1.4rem] leading-11 tracking-[0.25rem] [--rich-gap:1rem] phone:static phone:mt-16 phone:w-auto phone:px-20 phone:text-center phone:text-[1.3rem] phone:leading-15 phone:tracking-[0.15rem]"
          accent="font-loud text-[1.6rem] tracking-[0.1rem] text-black phone:text-[1.5rem]" :blocks="page.web_intro"
        />
        <MarqueeStrip :class="[strip, 'top-224']" :items="list(page.labels)" :seconds="55" />
        <ul class="absolute top-303 left-36 grid grid-cols-[repeat(3,30.9rem)] gap-x-10 gap-y-19 phone:static phone:grid-cols-[26rem] phone:justify-center phone:gap-y-24">
          <li v-for="p in projects" :key="p.slug" v-reveal class="reveal text-center">
            <component :is="p.url ? 'a' : 'div'" :href="p.url || undefined" :target="p.url ? '_blank' : undefined" :rel="p.url ? 'noopener' : undefined" class="block aspect-309/184 overflow-hidden">
              <Pic class="size-full object-cover transition-transform duration-400 ease-soft [a:hover>&]:scale-103" :image="p.image" :dw="309" :pw="260" />
            </component>
            <h3 class="mt-11 font-loud text-[1.8rem] leading-24 tracking-[0.1rem] phone:text-[1.7rem]">{{ p.portfolio_title || p.title }}</h3>
            <p class="text-[1.2rem] leading-18 tracking-[0.1rem] text-pink phone:text-[1.25rem]">{{ p.portfolio_role || p.role }}</p>
          </li>
        </ul>
        <MarqueeStrip :class="[strip, 'top-1099']" :items="list(page.artists)" :label="page.artists_label" :seconds="60" />
      </section>

      <section id="digital-art" class="relative pt-297 phone:pt-50">
        <div :class="[title, 'top-113 left-339']">
          <Pic :class="[titleStar, '-top-30 left-212']" :image="page.star" :dw="56" :pw="36" alt="" />
          <h2 :class="titleText"><span class="text-pink">{{ page.art_heading_start }}</span>{{ ' ' }}<span class="text-green">{{ page.art_heading_end }}</span></h2>
        </div>
        <article
          v-for="(w, wi) in works" :key="w.slug" v-reveal
          class="reveal relative h-[calc(var(--h)*0.1rem)] phone:h-auto" :class="wi ? 'mt-[calc(var(--gap)*0.1rem)] phone:mt-50' : 'phone:mt-40'"
          :style="{ '--h': w.height, '--gap': w.gap ?? 0, '--bx': w.box.x, '--by': w.box.y, '--bw': w.box.w, '--bh': w.box.h }"
        >
          <!-- --u is one canvas pixel of the collage: 0.1rem on the desktop canvas, scaled to fit a 260-wide box on the phone -->
          <div class="absolute top-[calc(var(--by)*var(--u))] left-[calc(var(--bx)*var(--u))] h-[calc(var(--bh)*var(--u))] w-[calc(var(--bw)*var(--u))] [--u:0.1rem] phone:relative phone:top-auto phone:left-auto phone:mx-auto phone:h-[calc(26rem*var(--bh)/var(--bw))] phone:w-260 phone:[--u:calc(26rem/var(--bw))]">
            <button
              v-for="(b, bi) in w.boxes" :key="bi" type="button"
              class="absolute top-[calc((var(--y)_-_var(--by))*var(--u))] left-[calc((var(--x)_-_var(--bx))*var(--u))] w-[calc(var(--w)*var(--u))] cursor-zoom-in transition-transform duration-250 ease-soft hover:scale-103 hover:rotate-[-0.6deg]"
              :class="b.shadow && 'drop-shadow-[0.8rem_0.1rem_0.4rem_rgb(0_0_0/0.06)]'"
              :style="{ '--x': b.x, '--y': b.y, '--w': b.w, 'z-index': b.z }"
              :aria-label="`open ${w.title}, image ${bi + 1}`" @click="open = galleryIndex(wi, bi)"
            >
              <Pic class="w-full" :image="b.image" :dw="b.w" :pw="Math.round(b.w * 260 / w.box.w)" alt="" />
            </button>
          </div>
          <div
            class="absolute top-[calc(var(--ty)*0.1rem)] left-[calc(var(--tx)*0.1rem)] w-[calc(var(--tw)*0.1rem)] [text-align:var(--ta)] phone:static phone:mt-24 phone:w-auto phone:px-16 phone:text-center"
            :style="{ '--tx': w.text_x, '--ty': w.text_y, '--tw': w.text_w, '--ta': w.text_align }"
          >
            <h3 class="font-loud text-[4rem] leading-40 tracking-[0.1rem] whitespace-nowrap phone:text-[2.6rem] phone:leading-28 phone:whitespace-normal">{{ w.title }}</h3>
            <p class="mt-6 text-[2rem] leading-24 tracking-[0.1rem] text-pink phone:text-[1.6rem] phone:leading-19">{{ w.blurb }}</p>
            <a v-if="w.url" class="mt-29 phone:mt-16" :class="[pill, pills.green]" :href="w.url" target="_blank" rel="noopener">{{ w.link_label }}</a>
          </div>
        </article>
      </section>

      <footer class="relative pt-146 text-center phone:pt-70">
        <Pic class="mx-auto w-322 phone:w-220" :image="page.logo" :dw="322" :pw="220" />
        <ul class="relative z-1 mt-39 flex justify-center gap-20 phone:mt-30 phone:flex-wrap phone:gap-10 phone:px-16">
          <li v-for="b in page.buttons" :key="b.label">
            <NuxtLink v-if="!external(b.url) && !b.url.startsWith('mailto:')" :class="[pill, pills[b.color]]" :to="b.url">{{ b.label }}</NuxtLink>
            <a v-else :class="[pill, pills[b.color]]" :href="b.url" :target="external(b.url) ? '_blank' : undefined" :rel="external(b.url) ? 'noopener' : undefined">{{ b.label }}</a>
          </li>
        </ul>
        <!-- a band of colour behind the buttons, as wide as the window -->
        <div class="mx-[calc((100vw-100%)/-2)] -mt-18 h-140 bg-blush phone:-mt-14 phone:h-70" />
      </footer>
    </div>
    <LightBox v-model="open" :images="gallery" />
  </main>
</template>
