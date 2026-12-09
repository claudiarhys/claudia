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
</script>

<template>
  <main class="folio">
    <div class="canvas">
      <section class="hero">
        <h1 class="hello enter" style="--d: 0.05s">
          <span><span class="c-blue">{{ hello.first }}</span><span class="c-pink">{{ hello.rest }}</span></span>
          <Pic class="hello__photo" :image="page.photo" :dw="140" :pw="90" eager />
          <span class="c-green">{{ page.hello_end }}</span>
        </h1>
        <nav class="jump enter" style="--d: 0.2s" aria-label="on this page">
          <a class="jump__web" href="#web-design">web-design</a>
          <NuxtLink class="ghost" to="/" :aria-label="page.ghost_label">
            <Pic :image="page.ghost" :dw="74" :pw="56" alt="" eager />
            <span class="ghost__label" aria-hidden="true">{{ page.ghost_label }}</span>
          </NuxtLink>
          <a class="jump__art" href="#digital-art">digital art</a>
        </nav>
      </section>

      <section class="about">
        <Pic class="sticker sticker--left" :image="page.sticker_left" :dw="71" :pw="40" alt="" />
        <Pic class="sticker sticker--right" :image="page.sticker_right" :dw="74" :pw="44" alt="" />
        <p v-reveal class="reveal bio">
          <span v-for="(line, i) in bioLines" :key="i" class="bio__line"><template v-for="(s, j) in line" :key="j"><mark v-if="s.hl != null" :class="`hl hl--${s.hl}`">{{ s.text }}</mark><template v-else>{{ s.text }}</template></template>{{ ' ' }}</span>
        </p>
        <a v-reveal class="reveal pill pill--pink cta" :href="`mailto:${site.email}`">{{ page.cta_label }}</a>
      </section>

      <section id="web-design" class="web">
        <div class="title title--web">
          <Pic class="title__star" :image="page.star" :dw="56" :pw="36" alt="" />
          <h2><span class="c-pink">{{ page.web_heading_start }}</span><span class="c-green">{{ page.web_heading_end }}</span></h2>
        </div>
        <RichText class="web__intro" :blocks="page.web_intro" />
        <MarqueeStrip class="strip strip--labels" :items="list(page.labels)" :seconds="55" />
        <ul class="grid">
          <li v-for="p in projects" :key="p.slug" v-reveal class="reveal card">
            <component :is="p.url ? 'a' : 'div'" :href="p.url || undefined" :target="p.url ? '_blank' : undefined" :rel="p.url ? 'noopener' : undefined" class="card__shot">
              <Pic :image="p.image" :dw="309" :pw="260" />
            </component>
            <h3 class="card__title">{{ p.portfolio_title || p.title }}</h3>
            <p class="card__role">{{ p.portfolio_role || p.role }}</p>
          </li>
        </ul>
        <MarqueeStrip class="strip strip--artists" :items="list(page.artists)" :label="page.artists_label" :seconds="60" />
      </section>

      <section id="digital-art" class="art">
        <div class="title title--art">
          <Pic class="title__star" :image="page.star" :dw="56" :pw="36" alt="" />
          <h2><span class="c-pink">{{ page.art_heading_start }}</span>{{ ' ' }}<span class="c-green">{{ page.art_heading_end }}</span></h2>
        </div>
        <article
          v-for="(w, wi) in works" :key="w.slug" v-reveal class="reveal work"
          :style="{ '--h': w.height, '--gap': w.gap ?? 0, '--bx': w.box.x, '--by': w.box.y, '--bw': w.box.w, '--bh': w.box.h }"
        >
          <div class="collage">
            <button
              v-for="(b, bi) in w.boxes" :key="bi" type="button" class="collage__item" :class="{ 'collage__item--shadow': b.shadow }"
              :style="{ '--x': b.x, '--y': b.y, '--w': b.w, 'z-index': b.z }"
              :aria-label="`open ${w.title}, image ${bi + 1}`" @click="open = galleryIndex(wi, bi)"
            >
              <Pic :image="b.image" :dw="b.w" :pw="Math.round(b.w * 260 / w.box.w)" alt="" />
            </button>
          </div>
          <div class="work__text" :style="{ '--tx': w.text_x, '--ty': w.text_y, '--tw': w.text_w, '--ta': w.text_align }">
            <h3>{{ w.title }}</h3>
            <p>{{ w.blurb }}</p>
            <a v-if="w.url" class="pill pill--green" :href="w.url" target="_blank" rel="noopener">{{ w.link_label }}</a>
          </div>
        </article>
      </section>

      <footer class="outro">
        <Pic class="outro__logo" :image="page.logo" :dw="322" :pw="220" />
        <ul class="outro__buttons">
          <li v-for="b in page.buttons" :key="b.label">
            <NuxtLink v-if="!external(b.url) && !b.url.startsWith('mailto:')" class="pill" :class="`pill--${b.color}`" :to="b.url">{{ b.label }}</NuxtLink>
            <a v-else class="pill" :class="`pill--${b.color}`" :href="b.url" :target="external(b.url) ? '_blank' : undefined" :rel="external(b.url) ? 'noopener' : undefined">{{ b.label }}</a>
          </li>
        </ul>
        <div class="outro__band" />
      </footer>
    </div>
    <LightBox v-model="open" :images="gallery" />
  </main>
</template>

<style scoped>
.folio {
  --pink: #f6106c; --green: #a5c008; --blue: #14a4db; --blush: #ffeff6; --paper: #fdfdff;
  --hand: 'Nanum Pen Script', 'Comic Sans MS', cursive;
  --loud: 'Sunshiney', 'Comic Sans MS', cursive;
  background: var(--paper); color: var(--ink); font-family: var(--hand); letter-spacing: 0;
}
.c-pink { color: var(--pink); } .c-green { color: var(--green); } .c-blue { color: var(--blue); }
:deep(img) { width: 100%; }
h1, h2, h3, p, ul { margin: 0; padding: 0; font-weight: 400; }
ul { list-style: none; }

/* pill buttons */
.pill {
  display: inline-flex; align-items: center; justify-content: center;
  width: 18.8rem; height: 2.7rem; border-radius: 99rem;
  font-family: var(--hand); font-size: 1.8rem; line-height: 1; letter-spacing: 0.1rem; white-space: nowrap;
  color: #fff; background: var(--c); transition: background-color 0.15s, color 0.15s, border-color 0.15s;
}
.pill--pink { --c: var(--pink); } .pill--pink:hover { background: color-mix(in srgb, var(--blue) 80%, transparent); }
.pill--blue { --c: var(--blue); } .pill--green { --c: var(--green); }
.pill--blue:hover, .pill--green:hover { background: color-mix(in srgb, var(--pink) 80%, transparent); }
.pill--outline { width: 21.6rem; background: var(--blush); color: var(--pink); border: 0.2rem solid var(--green); }
.pill--outline:hover { background: var(--pink); color: #fff; border-color: var(--pink); }

/* hero */
.hero { position: relative; height: 50rem; }
.hello {
  position: absolute; left: 20rem; top: 17.1rem; width: 62.4rem;
  display: flex; justify-content: center; align-items: flex-start;
  font-family: var(--loud); font-size: 10rem; line-height: 9rem; letter-spacing: 0.1rem; white-space: nowrap;
}
.hello :deep(.hello__photo) { flex: none; width: 14rem; margin: 0 2.2rem 0 0.4rem; }
.jump a { font-size: 1.5rem; line-height: 1.3rem; letter-spacing: 0.4rem; text-decoration: underline; text-decoration-thickness: 0.1rem; text-underline-offset: 0.35rem; }
.jump__web { position: absolute; left: 20rem; top: 29.5rem; text-decoration-color: var(--pink) !important; }
.jump__art { position: absolute; right: 20rem; top: 29.5rem; text-decoration-color: var(--green) !important; }
.jump a:hover { color: var(--pink); }
.jump .ghost {
  position: absolute; left: 60.2rem; top: 29.5rem; width: 7.4rem; text-decoration: none;
  animation: ghost-in 0.5s ease-out 0.7s both, ghost-loop 5s ease-in-out 1.2s infinite;
}
.ghost__label {
  position: absolute; left: 50%; top: 100%; translate: -50% 0.2rem; white-space: nowrap;
  font-family: var(--loud); font-size: 1.3rem; letter-spacing: 0.05rem; color: var(--ink);
  opacity: 0; transition: opacity 0.2s;
}
.ghost:hover .ghost__label, .ghost:focus-visible .ghost__label { opacity: 1; }
@keyframes ghost-in { from { transform: translateY(0) rotate(0deg); opacity: 0; } to { transform: translateY(-1.1rem) rotate(1deg); opacity: 1; } }
@keyframes ghost-loop {
  0%, 100% { transform: translateY(-1.1rem) rotate(1deg); }
  35% { transform: translateY(0.3rem) rotate(-1deg); }
  55% { transform: translateY(-0.8rem) rotate(0.5deg); }
  65% { transform: translateY(-0.7rem) rotate(4deg) scale(1.12); }
  68% { transform: translateY(-0.9rem) rotate(-5deg) scale(1.12); }
  71% { transform: translateY(-0.5rem) rotate(5deg) scale(1.12); }
  74% { transform: translateY(-0.9rem) rotate(-4deg) scale(1.12); }
  77% { transform: translateY(-0.6rem) rotate(3deg) scale(1.06); }
  80% { transform: translateY(-0.7rem) rotate(0deg) scale(1); }
  92% { transform: translateY(-1.02rem) rotate(0.8deg); }
}

/* about */
.about { position: relative; height: 53rem; }
.about :deep(.sticker) { position: absolute; }
.about :deep(.sticker--left) { left: 7.2rem; top: 6.3rem; width: 7.1rem; rotate: -9deg; }
.about :deep(.sticker--right) { left: 88.7rem; top: 22.1rem; width: 7.4rem; rotate: 10deg; }
.bio { position: absolute; left: 20rem; top: 14.1rem; width: 64.3rem; text-align: center; font-size: 1.8rem; line-height: 1.8rem; letter-spacing: 0.7rem; }
.bio__line { display: block; white-space: nowrap; }
.hl { color: #fff; background: var(--c); padding: 0 0 0 0.5rem; margin-left: -0.3rem; }
.hl--0 { --c: var(--pink); } .hl--1 { --c: var(--green); } .hl--2 { --c: var(--blue); }
.cta { position: absolute; left: 41.8rem; top: 30.9rem; }

/* section headings */
.title { position: absolute; width: 34.6rem; }
.title h2 { font-family: var(--loud); font-size: 10rem; line-height: 9rem; letter-spacing: 0.1rem; text-align: center; white-space: nowrap; }
.title :deep(.title__star) { position: absolute; width: 5.6rem; rotate: -6deg; }
.title--web { left: 15rem; top: 7.6rem; } .title--web :deep(.title__star) { left: 27.1rem; top: -2.8rem; }
.title--art { left: 33.9rem; top: 11.3rem; } .title--art :deep(.title__star) { left: 21.2rem; top: -3rem; }

/* web design */
.web { position: relative; height: 116.2rem; scroll-margin-top: 0; }
.web__intro { position: absolute; left: 52.7rem; top: 6.2rem; width: 40rem; font-size: 1.4rem; line-height: 1.1rem; letter-spacing: 0.25rem; }
.web__intro :deep(p + p) { margin-top: 1rem; }
.web__intro :deep(.accent) { font-family: var(--loud); font-size: 1.6rem; letter-spacing: 0.1rem; color: #000; }
.strip { position: absolute; left: 0; width: 100%; font-size: 1.6rem; line-height: 2.2rem; letter-spacing: 0.5rem; color: #000; }
.strip--labels { top: 22.4rem; } .strip--artists { top: 109.9rem; }
.grid { position: absolute; left: 3.6rem; top: 30.3rem; display: grid; grid-template-columns: repeat(3, 30.9rem); column-gap: 1rem; row-gap: 1.9rem; }
.card { text-align: center; }
.card__shot { display: block; aspect-ratio: 309 / 184; overflow: hidden; }
.card__shot :deep(img) { height: 100%; object-fit: cover; transition: transform 0.4s var(--ease); }
a.card__shot:hover :deep(img) { transform: scale(1.03); }
.card__title { margin-top: 1.1rem; font-family: var(--loud); font-size: 1.8rem; line-height: 2.4rem; letter-spacing: 0.1rem; }
.card__role { font-size: 1.2rem; line-height: 1.8rem; letter-spacing: 0.1rem; color: var(--pink); }

/* digital art */
.art { position: relative; padding-top: 29.7rem; }
.work { position: relative; height: calc(var(--h) * 0.1rem); }
.work + .work { margin-top: calc(var(--gap) * 0.1rem); }
.collage {
  --u: 0.1rem;
  position: absolute; left: calc(var(--bx) * var(--u)); top: calc(var(--by) * var(--u));
  width: calc(var(--bw) * var(--u)); height: calc(var(--bh) * var(--u));
}
.collage__item {
  position: absolute; left: calc((var(--x) - var(--bx)) * var(--u)); top: calc((var(--y) - var(--by)) * var(--u));
  width: calc(var(--w) * var(--u)); padding: 0; border: 0; background: none; cursor: zoom-in;
  transition: transform 0.25s var(--ease);
}
.collage__item:hover { transform: scale(1.03) rotate(-0.6deg); }
.collage__item--shadow { filter: drop-shadow(0.8rem 0.1rem 0.4rem rgb(0 0 0 / 0.06)); }
.work__text { position: absolute; left: calc(var(--tx) * 0.1rem); top: calc(var(--ty) * 0.1rem); width: calc(var(--tw) * 0.1rem); text-align: var(--ta); }
.work__text h3 { font-family: var(--loud); font-size: 4rem; line-height: 4rem; letter-spacing: 0.1rem; white-space: nowrap; }
.work__text p { margin-top: 0.6rem; font-size: 2rem; line-height: 2.4rem; letter-spacing: 0.1rem; color: var(--pink); }
.work__text .pill { margin-top: 2.9rem; }

/* footer */
.outro { position: relative; padding-top: 14.6rem; text-align: center; }
.outro :deep(.outro__logo) { width: 32.2rem; margin: 0 auto; }
.outro__buttons { position: relative; z-index: 1; display: flex; justify-content: center; gap: 2rem; margin-top: 3.9rem; }
.outro__band { height: 14rem; margin: -1.8rem calc((100vw - 100%) / -2) 0; background: var(--blush); }

@media (max-width: 760px) {
  .pill { width: 13.8rem; height: 2.6rem; font-size: 1.4rem; letter-spacing: 0.05rem; }
  .pill--outline { width: 13.8rem; }

  .hero { height: auto; padding: 6rem 1.6rem 0; }
  .hello { position: static; width: auto; flex-wrap: wrap; font-size: 5.6rem; line-height: 5.2rem; }
  .hello :deep(.hello__photo) { width: 8.4rem; margin: 0 0 0 0.6rem; }
  .hello > span:last-child { flex-basis: 100%; text-align: center; margin-top: -1.2rem; }
  .jump { display: flex; align-items: flex-start; justify-content: space-between; margin-top: 3rem; padding: 0 1rem; }
  .jump a, .jump .ghost { position: relative; left: auto; right: auto; top: auto; }
  .jump a { font-size: 1.4rem; letter-spacing: 0.25rem; }
  .jump .ghost { width: 5.6rem; margin-top: -1rem; }
  .ghost__label { opacity: 1; font-size: 1.1rem; }

  .about { height: auto; padding: 11rem 2rem 4rem; text-align: center; }
  .about :deep(.sticker--left) { left: 2.4rem; top: 1.6rem; width: 3.6rem; }
  .about :deep(.sticker--right) { left: auto; right: 2.6rem; top: 4rem; width: 4.2rem; }
  .bio { position: static; width: auto; font-size: 1.5rem; line-height: 2.1rem; letter-spacing: 0.22rem; }
  .bio__line { display: inline; white-space: normal; }
  .hl { padding: 0.1rem 0.2rem 0.1rem 0.4rem; margin: 0; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
  .cta { position: static; margin-top: 2.6rem; }

  .title { position: relative; left: auto; top: auto; width: auto; }
  .title h2 { font-size: 5.6rem; line-height: 5.6rem; }
  .title--web :deep(.title__star), .title--art :deep(.title__star) { left: auto; right: 6.4rem; top: -2.4rem; width: 3.6rem; }

  .web { height: auto; padding-top: 5rem; }
  .web__intro { position: static; width: auto; margin-top: 1.6rem; padding: 0 2rem; text-align: center; font-size: 1.3rem; line-height: 1.5rem; letter-spacing: 0.15rem; }
  .web__intro :deep(.accent) { font-size: 1.5rem; }
  .strip { position: static; margin: 2rem 0; font-size: 1.4rem; letter-spacing: 0.35rem; }
  .grid { position: static; grid-template-columns: 26rem; justify-content: center; row-gap: 2.4rem; }
  .card__shot { aspect-ratio: 309 / 184; }
  .card__title { font-size: 1.7rem; }
  .card__role { font-size: 1.25rem; }

  .art { padding-top: 5rem; }
  .work { height: auto; margin-top: 4rem; }
  .work + .work { margin-top: 5rem; }
  .collage { --u: calc(26rem / var(--bw)); position: relative; left: auto; top: auto; margin: 0 auto; width: 26rem; height: calc(26rem * var(--bh) / var(--bw)); }
  .work__text { position: static; width: auto; margin-top: 2.4rem; padding: 0 1.6rem; text-align: center; }
  .work__text h3 { font-size: 2.6rem; line-height: 2.8rem; white-space: normal; }
  .work__text p { font-size: 1.6rem; line-height: 1.9rem; }
  .work__text .pill { margin-top: 1.6rem; }

  .outro { padding-top: 7rem; }
  .outro :deep(.outro__logo) { width: 22rem; }
  .outro__buttons { flex-wrap: wrap; gap: 1rem; margin-top: 3rem; padding: 0 1.6rem; }
  .outro__band { height: 7rem; margin-top: -1.4rem; }
}

@media (prefers-reduced-motion: reduce) {
  .jump .ghost { animation: none; transform: translateY(-1.1rem) rotate(1deg); }
}
</style>
