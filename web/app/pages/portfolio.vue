<script setup lang="ts">
// The unlinked portfolio page: light, hand-drawn, and separate from the rest of the site.
// Its phone layout is a composition of its own, not the desktop one reflowed: every piece is placed by hand on the
// 320-wide canvas as it was on the original, so most elements carry a second set of positions (`phone:`).
const { site, portfolio: page, portfolioArt, projects } = await useContent()
usePageSeo(site, page, '/portfolio/')
useHead({
  htmlAttrs: { class: 'theme-light' },
  meta: [{ name: 'theme-color', content: '#fdfdff' }],
})

// "hi, i'm" -> first word blue, the rest pink; the photo sits in a gap of typed spaces (five, and a sixth on the desktop)
const hello = computed(() => {
  const [first, ...rest] = String(page.hello_start ?? '').split(' ')
  return { first, rest: rest.length ? ' ' + rest.join(' ') : '' }
})
const helloGap = '     '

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
// On the original every line of the bio was a text box of its own, each with its own letter-spacing (ls, canvas
// pixels), some typed with spaces after the last word (tail), which push a centred line to the left; and each
// highlight was a bar drawn behind the words: [left, width, top] from the corner of its line. A line the table
// does not reach is set like the first, and a highlight without a bar is a plain marker stroke.
const bioHand: { ls: number, tail?: string, bar?: [number, number, number] }[] = [
  { ls: 7, tail: ' ', bar: [373, 262, -1] },
  { ls: 6 },
  { ls: 5.3, bar: [44, 195, -1] },
  { ls: 8.6 },
  { ls: 7, tail: '  ' },
  { ls: 7.4, tail: ' ', bar: [181, 401, -2] },
  { ls: 7.4, tail: ' ' },
  { ls: 9.5 },
]
// On the phone the same words were broken into shorter lines: n words each, y pixels down from the first, and
// the rest as above (size is the font size where it is not 16).
const bioPhone: { n: number, y: number, ls: number, size?: number, tail?: string, bar?: [number, number, number] }[] = [
  { n: 5, y: 0, ls: 4 },
  { n: 4, y: 13, ls: 3, tail: ' ', bar: [250, 177, -2] },
  { n: 3, y: 26, ls: 6, size: 18, tail: ' ' },
  { n: 4, y: 39, ls: 3 },
  { n: 4, y: 52, ls: 3, tail: ' ', bar: [213, 156, 0] },
  { n: 5, y: 65, ls: 3 },
  { n: 3, y: 91, ls: 3, tail: ' ' },
  { n: 3, y: 104, ls: 3 },
  { n: 4, y: 117, ls: 2, tail: '  ' },
  { n: 4, y: 141, ls: 3 },
  { n: 4, y: 154, ls: 3, tail: ' ', bar: [183, 260, -2] },
  { n: 3, y: 168, ls: 3, tail: ' ' },
  { n: 4, y: 181, ls: 3, tail: ' ' },
  { n: 2, y: 194, ls: 3 },
  { n: 3, y: 207, ls: 3 },
]
const bioPhoneLines = computed(() => {
  const words = bioLines.value.flatMap(line => line.flatMap(s => s.text.split(/\s+/).filter(Boolean).map(w => ({ w, hl: s.hl }))))
  const lines = []
  for (let i = 0, at = 0; at < words.length; i++) {
    const h = bioPhone[i] ?? { n: 4, y: bioPhone.at(-1)!.y + 13 * (i - bioPhone.length + 1), ls: 3 }
    const spans: { text: string, hl: number | null }[] = []
    words.slice(at, at + h.n).forEach((t, j) => {
      const last = spans.at(-1)
      if (last && last.hl === t.hl) last.text += ' ' + t.w
      else spans.push({ text: (j ? ' ' : '') + t.w, hl: t.hl })
    })
    lines.push({ ...h, spans })
    at += h.n
  }
  return lines
})
// the highlighted phrases take these in turn
const highlights = ['bg-pink', 'bg-green', 'bg-blue']

const list = (text?: string) => String(text ?? '').split('\n').map(s => s.trim()).filter(Boolean)

// Some lines of the introduction were typed with a space after them too: [paragraph, line]. It shows where the
// text is centred, on the phone. The space is a hard one here, so that it survives at the end of a line.
const introTails = [[0, 0], [0, 2], [2, 0]]
const webIntro = computed(() => (page.web_intro ?? []).map((block: any, bi: number) => {
  let line = 0
  const children = (block.children ?? []).map((span: any) => ({
    ...span,
    // every part but the last ends a line
    text: String(span.text ?? '').split('\n').map((part, i, all) => {
      if (i === all.length - 1) return part
      const n = line++
      return introTails.some(t => t[0] === bi && t[1] === n) ? part + '\u00a0' : part
    }).join('\n'),
  }))
  return { ...block, children }
}))

// The screenshots and their captions were placed by hand too: the picture's [x, y, w, h] and the caption's [x, y, w]
// on the desktop canvas, and whether the role was typed with a space after it. The three of a row faded in together,
// from the top of the highest one. Projects past the end of the table carry the grid on.
const WEB_TOP = 1030
const shotHand: { pic: number[], cap: number[], tail?: boolean }[] = [
  { pic: [36, 1333, 309, 184], cap: [74, 1528, 232], tail: true },
  { pic: [355, 1333, 309, 184], cap: [395, 1528, 233], tail: true },
  { pic: [674, 1333, 309, 184], cap: [711, 1528, 233] },
  { pic: [37, 1587, 308, 185], cap: [74, 1787, 232] },
  { pic: [355, 1586, 309, 186], cap: [392, 1787, 232] },
  { pic: [674, 1586, 310, 186], cap: [713, 1787, 232] },
  { pic: [36, 1847, 308, 185], cap: [74, 2047, 232] },
  { pic: [354, 1843, 309, 186], cap: [392, 2047, 232] },
  { pic: [675, 1848, 307, 184], cap: [713, 2047, 232] },
]
// On the phone they run down the page one by one, edge to edge and in another order: the same numbers on the phone
// canvas, by project. A project the table does not know goes under the last of these, and the section grows to fit.
const WEB_TOP_PHONE = 1162
const shotPhone: Record<string, { pic: number[], cap: number[] }> = {
  'bob-dylan': { pic: [-2, 1439, 322, 186], cap: [44, 1640, 232] },
  'arista': { pic: [0, 1701, 320, 191], cap: [43, 1903, 233] },
  'celine-dion': { pic: [0, 1965, 320, 192], cap: [43, 2172, 232] },
  'beggars-music': { pic: [0, 2230, 320, 191], cap: [44, 2436, 232] },
  'outkast': { pic: [0, 2499, 320, 193], cap: [43, 2709, 232] },
  'laufey': { pic: [0, 2777, 320, 192], cap: [44, 2984, 232] },
  'modest-mouse': { pic: [0, 3042, 320, 192], cap: [51, 3255, 232] },
  'bruce-springsteen': { pic: [-4, 3313, 324, 195], cap: [42, 3531, 232] },
  'sony-music-latin': { pic: [0, 3599, 320, 191], cap: [43, 3801, 233] },
}
const shots = computed(() => {
  const placed = projects.map((p: any, i: number) => {
    const col = i % 3, row = Math.floor(i / 3)
    const h = shotHand[i] ?? { pic: [36 + col * 319, 1333 + row * 257, 309, 184], cap: [74 + col * 319, 1528 + row * 257, 232] }
    return { p, ...h }
  })
  let more = 0
  return placed.map((s: any, i: number) => {
    const rowTop = Math.min(...placed.slice(i - i % 3, i - i % 3 + 3).map((r: any) => r.pic[1]))
    const m = shotPhone[s.p.slug] ?? { pic: [0, 3861 + more * 266, 320, 192], cap: [44, 4066 + more++ * 266, 232] }
    return {
      p: s.p, tail: s.tail, lead: s.pic[1] - rowTop,
      box: {
        '--x': s.pic[0], '--y': s.pic[1] - WEB_TOP, '--w': s.pic[2], '--h': s.pic[3], '--cx': s.cap[0] - s.pic[0], '--cy': s.cap[1] - s.pic[1], '--cw': s.cap[2],
        '--mx': m.pic[0], '--my': m.pic[1]! - WEB_TOP_PHONE, '--mw': m.pic[2], '--mh': m.pic[3], '--mcx': m.cap[0]! - m.pic[0]!, '--mcy': m.cap[1]! - m.pic[1]!, '--mcw': m.cap[2],
      },
    }
  })
})
// how much taller the phone's section has to be for projects the table does not know
const shotsMore = computed(() => projects.filter((p: any) => !shotPhone[p.slug]).length * 266)

// Collages: positions are canvas pixels. On the phone each picture, the words and the button have places of their
// own: pictures as [x, y, w, h, stacking order] in the order of the CMS, the words' box and the button as [x, y],
// and for a blurb that runs over two lines its [line height, width]. A collage the table does not know is shrunk
// to fit under the one before it.
const ART_TOP_PHONE = 4072
const artPhone: Record<string, { pics: number[][], text: number[], button: number[], blurb?: number[] }> = {
  'hush-now-creature-vol-1': {
    pics: [[63, 4243, 109, 100, 454], [191, 4376, 45, 60, 455], [161, 4217, 136, 206, 453], [26, 4306, 37, 48, 458], [96, 4284, 121, 178, 457], [19, 4334, 143, 178, 456]],
    text: [-33, 4540.17], button: [62, 4611.17],
  },
  'hush-now-creature-vol-2': {
    pics: [[21, 4666, 148, 183, 461], [128, 4849, 69, 89, 463], [52, 4813, 102, 148, 460], [94, 4731, 136, 136, 464], [120, 4781, 179, 116, 462], [29, 4833, 43, 58, 466]],
    text: [-37, 4979], button: [66, 5053],
  },
  'doodles-stuff-like-that': {
    pics: [[138, 5122, 159, 198, 474], [214, 5309, 63, 84, 472], [99, 5152, 115, 157, 476], [126, 5290, 111, 140, 473], [94, 5343, 53, 75, 478], [19, 5223, 136, 170, 475]],
    text: [-31, 5473], button: [63, 5557], blurb: [20, 200],
  },
}
const works = computed(() => {
  let foot = 85 // the lowest point so far on the phone canvas, from the top of the section
  return portfolioArt.map((w: any) => {
    // each picture filled a box a whole number of canvas pixels high
    const boxes = w.images.map((i: any) => ({ ...i, h: Math.round(i.w * i.image.height / i.image.width) }))
    const x0 = Math.min(...boxes.map((b: any) => b.x))
    const y0 = Math.min(...boxes.map((b: any) => b.y))
    const bw = Math.max(...boxes.map((b: any) => b.x + b.w)) - x0
    const bh = Math.max(...boxes.map((b: any) => b.y + b.h)) - y0
    const hand = artPhone[w.slug]
    const k = 260 / bw, top = foot + 60
    const m = hand && hand.pics.length === boxes.length
      ? { pics: hand.pics.map(p => [p[0]!, p[1]! - ART_TOP_PHONE, p[2]!, p[3]!, p[4]!]), text: [hand.text[0]!, hand.text[1]! - ART_TOP_PHONE], button: [hand.button[0]!, hand.button[1]! - ART_TOP_PHONE], blurb: hand.blurb ?? [40, 386] }
      : { pics: boxes.map((b: any) => [30 + (b.x - x0) * k, top + (b.y - y0) * k, b.w * k, b.h * k, b.z]), text: [-33, top + bh * k + 24], button: [66, top + bh * k + 98], blurb: [40, 386] }
    foot = m.button[1]! + 27
    return {
      ...w, box: { x: x0, y: y0, w: bw, h: bh },
      boxes: boxes.map((b: any, i: number) => ({ ...b, m: m.pics[i]! })),
      phone: { '--mtx': m.text[0], '--mty': m.text[1], '--mbx': m.button[0]! - m.text[0]!, '--mby': m.button[1]! - m.text[1]!, '--mbl': m.blurb[0], '--mbw': m.blurb[1] },
      foot,
    }
  })
})
// the phone's section ends 207 pixels under the last button: the second ghost lives in that gap
const artHeight = computed(() => (works.value.at(-1)?.foot ?? 0) + 207)
const gallery = computed(() => portfolioArt.flatMap((w: any) => w.images.map((i: any) => ({ ...i.image, alt: i.image.alt || w.title }))))
const galleryIndex = (w: number, i: number) =>
  portfolioArt.slice(0, w).reduce((n: number, x: any) => n + x.images.length, 0) + i
const open = ref<number | null>(null)
// the third collage's button was a little wider than the others
const workButton = ['', '', 'w-198']

const external = (url: string) => /^https?:/.test(url)

// Pill buttons, in the colours the CMS offers. As on the original the words sit one pixel right of centre (which makes
// up for the tracking after the last letter), the line is as tall as the button, and the colours change over a second.
const pill = 'flex h-27 items-center justify-center rounded-full pl-1 font-hand text-[1.8rem] leading-27 tracking-[0.1rem] whitespace-nowrap transition-all duration-1000'
const pills: Record<string, string> = {
  pink: 'w-188 bg-pink text-white hover:bg-blue/80',
  blue: 'w-188 bg-blue text-white hover:bg-pink/80',
  green: 'w-188 bg-green text-white hover:bg-pink/80',
  outline: 'w-216 border-[0.2rem] border-green bg-blush text-pink hover:border-0 hover:bg-pink hover:text-white',
}
// the last of the four buttons at the foot sat two pixels closer to its neighbour; on the phone they are stacked,
// each at its own [x, y] from the corner of the footer
const footNudge = ['', '', '', 'desk:-ml-2']
const footPhone = [[62, 108], [62, 143], [62, 179], [48, 255]]
// The links under the greeting glide to their section in half a second, as on the original, and leave the address alone.
function glide(e: MouseEvent, id: string) {
  const el = document.getElementById(id)
  if (!el) return
  e.preventDefault()
  const from = window.scrollY, t0 = performance.now()
  const to = Math.min(el.getBoundingClientRect().top + from, document.documentElement.scrollHeight - window.innerHeight)
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const step = (now: number) => {
    const p = still ? 1 : Math.min(1, (now - t0) / 500)
    window.scrollTo({ top: from + (to - from) * (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2), behavior: 'instant' })
    if (p < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
const jump = 'absolute top-295 text-[1.5rem] leading-13 tracking-[0.4rem] animation-delay-500 motion-safe:animate-fade phone:right-21 phone:left-auto phone:text-[1.6rem] phone:tracking-[0.1rem]'
// On the phone there is no mouse to bring the ghost's label up: the first tap on the ghost shows it (above the
// ghost there), and the label is the link.
const peek = ref(false)
function ghostTap(e: MouseEvent) {
  if (peek.value || !window.matchMedia('(max-width: 760px)').matches) return
  e.preventDefault()
  e.stopPropagation()
  peek.value = true
}
// the phone's small lines in the top corner: the first was typed with a space after it, which sets it further left
const noteTail = [' ']
// the phone's paper stars, each rocking a little
const paperStar = 'pointer-events-none absolute z-3 object-cover motion-safe:animate-swing desk:hidden'
// section headings, each with a star stuck on
const titleText = 'text-center font-loud text-[10rem] leading-90 tracking-[0.1rem] whitespace-nowrap phone:text-[5.5rem] phone:leading-57'
const titleStar = 'absolute h-[5.439rem] w-56 -rotate-6 object-cover phone:h-[2.953rem] phone:w-30'
// the scrolling strips of names
const strip = 'absolute left-0 w-full text-[1.6rem] leading-16 tracking-[0.5rem] text-black'
</script>

<template>
  <main class="overflow-x-clip bg-paper font-hand tracking-normal text-ink">
    <div class="canvas">
      <section class="relative h-500 phone:h-640">
        <template v-if="page.phone_star">
          <Pic :class="[paperStar, 'top-[-2.5rem] left-[-11.7rem] h-274 w-225']" :image="page.phone_star" :dw="225" :pw="225" alt="" eager />
          <Pic :class="[paperStar, 'top-[36.603rem] left-[20.38rem] h-344 w-[27.474rem]']" :image="page.phone_star" :dw="275" :pw="275" alt="" eager />
        </template>
        <p v-if="page.phone_note" lang="gd" class="absolute top-23 right-21 text-right text-[1.2rem] leading-8 tracking-[0.1rem] whitespace-pre animation-delay-500 motion-safe:animate-fade desk:hidden"><span v-for="(line, i) in list(page.phone_note)" :key="i" class="block">{{ line }}{{ noteTail[i] }}</span></p>
        <!-- the greeting is one line of text, as it was typed; the photo lies over the gap in it -->
        <h1 class="absolute top-171 left-200 w-624 text-center font-loud text-[10rem] leading-90 tracking-[0.1rem] whitespace-pre phone:top-262 phone:left-20 phone:w-279 phone:text-[4.5rem] phone:leading-38"><span class="text-blue">{{ hello.first }}</span><span class="text-pink">{{ hello.rest }}{{ helloGap }}<span class="phone:hidden">{{ ' ' }}</span></span><Pic class="absolute top-0 left-218 z-2 h-156 w-140 object-cover motion-safe:animate-pop phone:-top-21 phone:left-40" :image="page.photo" :dw="140" :pw="140" eager /><span class="text-green">{{ page.hello_end }}</span></h1>
        <nav aria-label="on this page">
          <a :class="[jump, 'left-200 phone:top-315']" href="#web-design" @click="glide($event, 'web-design')"><span class="link-dots-pop">web-design</span></a>
          <!-- the ghost leads to the personal site; its label comes up beside it under the mouse -->
          <div class="group absolute top-283 left-602 z-2 h-102 w-132 phone:top-123 phone:left-173 phone:h-123 phone:w-115" @click.capture="ghostTap">
            <NuxtLink class="absolute top-12 left-0 block w-74 motion-safe:animate-ghost motion-reduce:-translate-y-11 motion-reduce:rotate-1 phone:top-66 phone:left-27 phone:w-60" to="/" :aria-label="page.ghost_label">
              <Pic class="h-64 w-full object-cover phone:h-52" :image="page.ghost" :dw="74" :pw="60" alt="" eager />
            </NuxtLink>
            <NuxtLink
              class="absolute top-78 left-25 w-107 text-center font-loud text-[1rem] leading-13 whitespace-nowrap opacity-0 transition-[opacity,translate] duration-500 ease-[ease-in-out] desk:group-focus-within:-translate-y-7 desk:group-focus-within:opacity-100 desk:group-hover:-translate-y-7 desk:group-hover:opacity-100 phone:top-26 phone:left-0 phone:w-115 phone:font-hand phone:text-[1.4rem] phone:tracking-[0.2rem]"
              :class="peek ? 'phone:opacity-100' : 'phone:pointer-events-none'" to="/" tabindex="-1" aria-hidden="true"
            ><span class="link-dots-pop">{{ page.ghost_label }}</span></NuxtLink>
          </div>
          <a :class="[jump, 'right-200 phone:top-340']" href="#digital-art" @click="glide($event, 'digital-art')"><span class="link-dots-pop">digital art</span></a>
        </nav>
        <div class="pointer-events-none absolute top-160 left-196 z-1 h-161 w-628 bg-paper motion-safe:animate-uncover motion-reduce:hidden phone:top-236 phone:left-[-30.8rem] phone:[--uncover-x:-39.6rem] phone:[--uncover-y:0rem]" aria-hidden="true" />
      </section>

      <section class="relative h-530 phone:h-522">
        <Pic
          v-reveal.scroll="{ span: 300, ease: 'both', from: 0.6, phone: true }"
          class="absolute top-[6.261rem] left-[7.175rem] h-[15.356rem] w-71 -rotate-9 object-cover phone:top-[27.298rem] phone:left-[3.231rem] phone:h-[19.551rem] phone:w-90 phone:-rotate-14"
          :image="page.sticker_left" :dw="71" :pw="90" alt=""
        />
        <Pic
          v-reveal.scroll="{ span: 300, ease: 'both', from: 0.6, phone: true }"
          class="absolute top-[22.081rem] left-[88.656rem] h-82 w-[7.413rem] rotate-10 object-cover phone:top-[39.847rem] phone:left-[21.403rem] phone:h-[6.712rem] phone:w-57 phone:rotate-41"
          :image="page.sticker_right" :dw="74" :pw="57" alt=""
        />
        <Pic v-if="page.phone_star" :class="[paperStar, 'top-295 left-199 h-274 w-225']" :image="page.phone_star" :dw="225" :pw="225" alt="" />
        <div v-reveal.scroll="{ span: 300, ease: 'none', phone: true }" class="reveal absolute top-142 left-200 isolate h-140 w-643 text-center text-[1.8rem] leading-13 phone:top-21 phone:left-[-15.5rem] phone:h-220">
          <p
            v-for="(line, i) in bioLines" :key="i"
            class="absolute inset-x-0 top-[calc(var(--n)*1.8rem+0.1rem)] tracking-[calc(var(--ls)*0.1rem)] whitespace-pre phone:hidden"
            :style="{ '--n': i, '--ls': (bioHand[i] ?? bioHand[0]!).ls }"
          ><template v-for="(s, j) in line" :key="j"><mark v-if="s.hl != null" class="text-white" :class="bioHand[i]?.bar ? 'bg-transparent' : highlights[s.hl]"><i v-if="bioHand[i]?.bar" class="absolute top-[calc(var(--by)*0.1rem)] left-[calc(var(--bx)*0.1rem)] -z-1 h-15 w-[calc(var(--bw)*0.1rem)]" :class="highlights[s.hl]" :style="{ '--bx': bioHand[i]!.bar![0], '--bw': bioHand[i]!.bar![1], '--by': bioHand[i]!.bar![2] }" />{{ s.text }}</mark><template v-else>{{ s.text }}</template></template><span v-if="bioHand[i]?.tail">{{ bioHand[i]!.tail }}</span></p>
          <p
            v-for="(line, i) in bioPhoneLines" :key="`m${i}`"
            class="absolute inset-x-0 top-[calc(var(--y)*0.1rem)] text-[length:calc(var(--fs)*0.1rem)] tracking-[calc(var(--ls)*0.1rem)] whitespace-pre desk:hidden"
            :style="{ '--y': line.y, '--ls': line.ls, '--fs': line.size ?? 16 }"
          ><template v-for="(s, j) in line.spans" :key="j"><mark v-if="s.hl != null" class="text-white" :class="line.bar ? 'bg-transparent' : highlights[s.hl]"><i v-if="line.bar" class="absolute top-[calc(var(--by)*0.1rem)] left-[calc(var(--bx)*0.1rem)] -z-1 h-15 w-[calc(var(--bw)*0.1rem)]" :class="highlights[s.hl]" :style="{ '--bx': line.bar[0], '--bw': line.bar[1], '--by': line.bar[2] }" />{{ s.text }}</mark><template v-else>{{ s.text }}</template></template><span v-if="line.tail">{{ line.tail }}</span></p>
        </div>
        <!-- on the phone the button sits under the greeting, and comes in last -->
        <a class="absolute top-309 left-418 phone:top-[-20.5rem] phone:left-20 phone:w-108 phone:motion-safe:animate-late" :class="[pill, pills.pink]" :href="`mailto:${site.email}`">{{ page.cta_label }}</a>
      </section>

      <section id="web-design" class="relative h-1162 scroll-mt-0 phone:h-[calc(291rem+var(--more)*0.1rem)]" :style="{ '--more': shotsMore }">
        <!-- heading, star and introduction fade in as one -->
        <div v-reveal.scroll="{ span: 300, ease: 'none', phone: true }" class="reveal absolute top-45 left-150 h-121 w-758 phone:top-[2.449rem] phone:left-0 phone:h-172 phone:w-320">
          <div class="absolute top-31 left-0 w-346 phone:top-[1.351rem] phone:left-[6.25rem] phone:w-195">
            <Pic :class="[titleStar, 'top-[-2.822rem] left-[27.069rem] phone:top-[-1.351rem] phone:left-[10.496rem]']" :image="page.star" :dw="56" :pw="30" alt="" />
            <h2 :class="titleText"><span class="text-pink">{{ page.web_heading_start }}</span><span class="text-green">{{ page.web_heading_end }}</span></h2>
          </div>
          <!-- the first paragraph is tracked a little wider than the last, and the line between them is its own size -->
          <RichText
            class="absolute top-17 left-377 w-381 text-[1.4rem] leading-10 tracking-[0.3rem] [--rich-gap:1.3rem] desk:[&>p:nth-child(2)]:h-13 desk:[&>p:nth-child(2)]:leading-13 desk:[&>p:nth-child(3)]:tracking-[0.2rem] phone:top-[8.151rem] phone:left-[-3.4rem] phone:text-center phone:text-[1.3rem] phone:tracking-normal phone:[--rich-gap:1rem] phone:[&>p:nth-child(2)]:h-10"
            accent="font-loud text-[1.6rem] tracking-[0.1rem] text-black phone:tracking-normal" :blocks="webIntro"
          />
        </div>
        <MarqueeStrip :class="[strip, 'top-224 phone:top-225']" :items="list(page.labels)" :seconds="55" :phone-seconds="60" />
        <ul>
          <li
            v-for="s in shots" :key="s.p.slug" v-reveal.scroll="{ lead: s.lead }"
            class="absolute top-[calc(var(--y)*0.1rem)] left-[calc(var(--x)*0.1rem)] w-[calc(var(--w)*0.1rem)] text-center desk:reveal phone:top-[calc(var(--my)*0.1rem)] phone:left-[calc(var(--mx)*0.1rem)] phone:w-[calc(var(--mw)*0.1rem)]" :style="s.box"
          >
            <component :is="s.p.url ? 'a' : 'div'" :href="s.p.url || undefined" :target="s.p.url ? '_blank' : undefined" :rel="s.p.url ? 'noopener' : undefined" class="block h-[calc(var(--h)*0.1rem)] overflow-hidden phone:h-[calc(var(--mh)*0.1rem)]">
              <Pic class="size-full object-cover" :image="s.p.image" :dw="309" :pw="320" />
            </component>
            <div class="absolute top-[calc(var(--cy)*0.1rem)] left-[calc(var(--cx)*0.1rem)] w-[calc(var(--cw)*0.1rem)] phone:top-[calc(var(--mcy)*0.1rem)] phone:left-[calc(var(--mcx)*0.1rem)] phone:w-[calc(var(--mcw)*0.1rem)]">
              <h3 class="font-loud text-[1.8rem] leading-18 tracking-[0.1rem] whitespace-nowrap">{{ s.p.portfolio_title || s.p.title }}</h3>
              <p class="text-[1.2rem] leading-24 tracking-[0.1rem] whitespace-nowrap text-pink">{{ s.p.portfolio_role || s.p.role }}<span v-if="s.tail" class="font-body text-[0.8rem] tracking-[0.2rem]">&nbsp;</span></p>
            </div>
          </li>
        </ul>
        <MarqueeStrip :class="[strip, 'top-1099 phone:top-auto phone:bottom-187']" :items="list(page.artists)" :label="page.artists_label" :seconds="60" />
        <!-- the phone's last star hangs over the end of the section, with a second alien on it -->
        <Pic v-if="page.phone_star" :class="[paperStar, 'bottom-[-9.582rem] left-[-10.885rem] h-[26.87rem] w-[21.792rem]']" :image="page.phone_star" :dw="218" :pw="218" alt="" />
        <Pic
          v-reveal.scroll="{ span: 300, ease: 'both', from: 0.6, phone: true }"
          class="absolute bottom-[-0.097rem] left-[21.569rem] z-4 h-[8.113rem] w-68 rotate-7 object-cover desk:hidden"
          :image="page.sticker_right" :dw="68" :pw="68" alt=""
        />
      </section>

      <section id="digital-art" class="relative pt-297 phone:h-[calc(var(--mh)*0.1rem)] phone:pt-0" :style="{ '--mh': artHeight }">
        <div v-reveal.scroll="{ span: 300, ease: 'none', phone: true }" class="reveal absolute top-80 left-339 h-123 w-346 phone:top-[3.866rem] phone:left-25 phone:h-78 phone:w-258">
          <Pic :class="[titleStar, 'top-[0.278rem] left-[21.169rem] phone:top-0 phone:left-[15.446rem]']" :image="page.star" :dw="56" :pw="30" alt="" />
          <h2 class="absolute inset-x-0 top-33 phone:top-[1.251rem]" :class="titleText"><span class="text-pink">{{ page.art_heading_start }}</span>{{ ' ' }}<span class="text-green">{{ page.art_heading_end }}</span></h2>
        </div>
        <article
          v-for="(w, wi) in works" :key="w.slug"
          class="relative h-[calc(var(--h)*0.1rem)] phone:absolute phone:inset-x-0 phone:top-0 phone:mt-0 phone:h-0" :class="wi && 'mt-[calc(var(--gap)*0.1rem)]'"
          :style="{ '--h': w.height, '--gap': w.gap ?? 0, '--bx': w.box.x, '--by': w.box.y, '--bw': w.box.w, '--bh': w.box.h, ...w.phone }"
        >
          <!-- On the desktop the collage fades in as one, and the words beside it on their own; on the phone nothing fades. -->
          <div v-reveal.scroll class="absolute top-[calc(var(--by)*0.1rem)] left-[calc(var(--bx)*0.1rem)] h-[calc(var(--bh)*0.1rem)] w-[calc(var(--bw)*0.1rem)] desk:reveal phone:top-0 phone:left-0 phone:size-0">
            <button
              v-for="(b, bi) in w.boxes" :key="bi" type="button"
              class="absolute top-[calc((var(--y)_-_var(--by))*0.1rem)] left-[calc((var(--x)_-_var(--bx))*0.1rem)] z-(--z) h-[calc(var(--h)*0.1rem)] w-[calc(var(--w)*0.1rem)] cursor-ghost phone:top-[calc(var(--my)*0.1rem)] phone:left-[calc(var(--mx)*0.1rem)] phone:z-(--mz) phone:h-[calc(var(--mh)*0.1rem)] phone:w-[calc(var(--mw)*0.1rem)]"
              :class="b.shadow && 'drop-shadow-[0.8rem_0.1rem_0.4rem_rgb(0_0_0/0.14)]'"
              :style="{ '--x': b.x, '--y': b.y, '--w': b.w, '--h': b.h, '--z': b.z, '--mx': b.m[0], '--my': b.m[1], '--mw': b.m[2], '--mh': b.m[3], '--mz': b.m[4] }"
              :aria-label="`open ${w.title}, image ${bi + 1}`" @click="open = galleryIndex(wi, bi)"
            >
              <Pic class="size-full object-cover" :image="b.image" :dw="b.w" :pw="Math.round(b.m[2])" alt="" />
            </button>
          </div>
          <div
            v-reveal.scroll
            class="absolute top-[calc(var(--ty)*0.1rem)] left-[calc(var(--tx)*0.1rem)] w-[calc(var(--tw)*0.1rem)] [text-align:var(--ta)] desk:reveal phone:top-[calc(var(--mty)*0.1rem)] phone:left-[calc(var(--mtx)*0.1rem)] phone:w-386 phone:text-center"
            :style="{ '--tx': w.text_x, '--ty': w.text_y, '--tw': w.text_w, '--ta': w.text_align }"
          >
            <h3 class="font-loud text-[4rem] leading-40 tracking-[0.1rem] whitespace-nowrap phone:text-[2.6rem] phone:leading-26">{{ w.title }}</h3>
            <p class="text-[2rem] leading-40 tracking-[0.1rem] text-pink phone:mx-auto phone:w-[calc(var(--mbw)*0.1rem)] phone:leading-[calc(var(--mbl)*0.1rem)]">{{ w.blurb }}</p>
            <a v-if="w.url" class="mt-19 phone:absolute phone:top-[calc(var(--mby)*0.1rem)] phone:left-[calc(var(--mbx)*0.1rem)] phone:mt-0" :class="[pill, pills.green, workButton[wi], w.text_align === 'right' && 'desk:ml-auto']" :href="w.url" target="_blank" rel="noopener">{{ w.link_label }}</a>
          </div>
        </article>
        <!-- the phone's second ghost, bobbing about by the left edge under the last collage -->
        <Pic class="pointer-events-none absolute bottom-47 left-0 h-52 w-60 object-cover motion-safe:animate-cruise desk:hidden" :image="page.ghost" :dw="60" :pw="60" alt="" />
      </section>

      <footer class="relative pt-146 text-center phone:h-356 phone:pt-0">
        <Pic class="mx-auto h-140 w-322 object-cover phone:absolute phone:top-0 phone:left-59 phone:h-84 phone:w-194" :image="page.logo" :dw="322" :pw="194" />
        <ul class="relative z-1 mt-39 flex justify-center gap-20 phone:absolute phone:inset-0 phone:mt-0 phone:block">
          <li
            v-for="(b, bi) in page.buttons" :key="b.label"
            class="phone:absolute phone:top-[calc(var(--my)*0.1rem)] phone:left-[calc(var(--mx)*0.1rem)] phone:ml-0" :class="footNudge[bi]"
            :style="{ '--mx': (footPhone[bi] ?? [62, 255 + 35 * (bi - 3)])[0], '--my': (footPhone[bi] ?? [62, 255 + 35 * (bi - 3)])[1] }"
          >
            <NuxtLink v-if="!external(b.url) && !b.url.startsWith('mailto:')" :class="[pill, pills[b.color]]" :to="b.url">{{ b.label }}</NuxtLink>
            <a v-else :class="[pill, pills[b.color]]" :href="b.url" :target="external(b.url) ? '_blank' : undefined" :rel="external(b.url) ? 'noopener' : undefined">{{ b.label }}</a>
          </li>
        </ul>
        <!-- a band of colour behind the buttons, as wide as the window -->
        <div class="mx-[calc((100vw-100%)/-2)] -mt-18 h-140 bg-blush phone:absolute phone:inset-x-0 phone:top-161 phone:mt-0 phone:h-195" />
      </footer>
    </div>
    <LightBox v-model="open" :images="gallery" />
  </main>
</template>
