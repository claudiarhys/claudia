// Prepares media for a build so the deployed site serves everything itself.
//  - Snapshot mode (no EMDASH_URL): reel videos are copied from ../source-assets/video;
//    images are read in place from ../source-assets/web-ready by the image optimiser.
//  - CMS mode (EMDASH_URL set): every image the content references is downloaded into .media/
//    (the optimiser's source folder) and reel videos into public/media/video/<reel-slug>.<ext>.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const videos = resolve(web, 'public/media/video')
const images = resolve(web, '.media')

rmSync(resolve(web, 'public/media'), { recursive: true, force: true })
mkdirSync(videos, { recursive: true })

async function download(url, file) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`[media] ${res.status} downloading ${url}`)
  writeFileSync(file, Buffer.from(await res.arrayBuffer()))
}

if (process.env.EMDASH_URL) {
  const { fetchContent } = await import('../lib/emdash-source.mjs')
  const content = await fetchContent({ url: process.env.EMDASH_URL, token: process.env.EMDASH_TOKEN })
  mkdirSync(images, { recursive: true })

  // images: any { src, width, height } value, wherever it sits in the content
  const wanted = new Set()
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk)
    if (!v || typeof v !== 'object') return
    if (typeof v.src === 'string' && v.width && !('duration' in v)) wanted.add(v.src)
    else Object.values(v).forEach(walk)
  }
  walk(content)
  let fetched = 0
  for (const src of wanted) {
    const file = resolve(images, basename(new URL(src).pathname))
    if (existsSync(file)) continue // media ids are unique per upload, so a cached file never goes stale
    await download(src, file)
    fetched++
  }

  let n = 0
  for (const reel of content.reels ?? []) {
    const src = reel.data?.video?.src
    if (!src) continue
    await download(src, resolve(videos, reel.slug + (extname(new URL(src).pathname) || '.mp4')))
    n++
  }
  console.log(`[media] CMS mode: ${wanted.size} images (${fetched} newly downloaded), ${n} reel videos`)
} else {
  const src = resolve(web, '../source-assets/video')
  if (existsSync(src)) cpSync(src, videos, { recursive: true })
  console.log('[media] snapshot mode: copied reel videos from source-assets')
}
