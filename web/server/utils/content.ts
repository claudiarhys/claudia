import { readFile } from 'node:fs/promises'
import { basename, extname, resolve } from 'node:path'
// @ts-expect-error plain .mjs module, also used by scripts/sync-media.mjs
import { fetchContent } from '../../lib/emdash-source.mjs'

type Entry = { slug: string, data: Record<string, any> }
type Collections = Record<string, Entry[]>

let cached: Promise<Collections> | undefined

// Snapshot files reference media by filename. Images resolve against the optimiser's source
// folder (see image.dir in nuxt.config); videos are copied to public/media/video.
function localise(value: any): any {
  if (Array.isArray(value)) return value.map(localise)
  if (value && typeof value === 'object') {
    if (typeof value.file === 'string' && value.width) {
      const { file, ...rest } = value
      const isVideo = /\.(mp4|webm|mov)$/i.test(file)
      return { ...rest, src: isVideo ? `/media/video/${file}` : `/${file}` }
    }
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localise(v)]))
  }
  return value
}

// CMS image URLs -> the copy in .media/ (the optimiser's source folder in CMS mode)
function relink(value: any): any {
  if (Array.isArray(value)) return value.map(relink)
  if (value && typeof value === 'object') {
    if (typeof value.src === 'string' && value.width && /^https?:/.test(value.src))
      return { ...value, src: '/' + basename(new URL(value.src).pathname) }
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, relink(v)]))
  }
  return value
}

async function load(): Promise<Collections> {
  const url = process.env.EMDASH_URL
  if (url) {
    const c: Collections = await fetchContent({ url, token: process.env.EMDASH_TOKEN })
    // scripts/sync-media.mjs has already downloaded the media; point at those copies so the
    // finished site never loads anything from the CMS.
    for (const reel of c.reels ?? []) {
      const src: string | undefined = reel.data.video?.src
      if (src) reel.data.video.src = `/media/video/${reel.slug}${extname(new URL(src).pathname) || '.mp4'}`
    }
    return relink(c)
  }
  const file = resolve(process.cwd(), '../content/content.json')
  return localise(JSON.parse(await readFile(file, 'utf8')).collections)
}

/** Everything the pages need, shaped for the templates. */
export async function loadContent() {
  cached ||= load()
  const c = await cached
  const one = (name: string) => c[name]?.[0]?.data ?? {}
  const many = (name: string) =>
    (c[name] ?? []).map(e => ({ slug: e.slug, ...e.data })).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
  return {
    site: one('site'),
    home: one('page_home'),
    archives: one('page_archives'),
    narratives: one('page_narratives'),
    manifesto: one('page_manifesto'),
    correspondences: one('page_correspondences'),
    projects: many('projects'),
    personalWorks: many('personal_works'),
    writings: many('writings'),
    reels: many('reels').map(({ hls, ...r }) => r),
    portfolio: one('page_portfolio'),
    portfolioArt: many('portfolio_art'),
  }
}
