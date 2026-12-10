import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

// Content comes from EmDash at build time when EMDASH_URL is set, otherwise from the
// snapshot in ../content/content.json. Either way the output is plain static files.
const cmsUrl = process.env.EMDASH_URL || ''
// Where the image optimiser reads its masters from. Only the optimised variants end up in the
// deployed site. Snapshot mode: the prepared files in source-assets. CMS mode: .media/, which
// scripts/sync-media.mjs fills from the CMS before each build.
const imageDir = fileURLToPath(new URL(cmsUrl ? './.media' : '../source-assets/web-ready', import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },
  modules: ['@nuxt/image', '@nuxt/fonts'],
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#2a2c31' },
      ],
      noscript: [{ innerHTML: '<style>[class*=reveal]{opacity:1!important;transform:none!important}</style>' }],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  runtimeConfig: {
    public: { siteUrl: process.env.SITE_URL || 'https://claudiarhys.com' },
  },

  nitro: {
    // bundle the shared CMS client (web/lib) into the server build instead of leaving a relative import
    externals: { inline: [fileURLToPath(new URL('./lib', import.meta.url))] },

    preset: 'static',

    // Listed explicitly (with the trailing slash the links use) so each page is rendered once.
    prerender: {
      crawlLinks: false,
      routes: ['/', '/archives/', '/narratives/', '/manifesto/', '/correspondences/', '/portfolio/'],
      failOnError: true,
    },
  },

  image: {
    format: ['webp'],
    quality: 80,
    dir: imageDir,
  },

  fonts: {
    defaults: { subsets: ['latin', 'latin-ext'] },
    // Leave the --font-* theme variables in main.css as written: no size-adjusted fallback faces,
    // so the few glyphs the web fonts lack keep rendering in plain Georgia, as they always have.
    processCSSVariables: false,
    families: [
      { name: 'Astloch', provider: 'google', weights: [400, 700], global: true },
      { name: 'Tagesschrift', provider: 'google', weights: [400], global: true },
      // the unlinked /portfolio page has its own hand-drawn look
      { name: 'Sunshiney', provider: 'google', weights: [400], global: true },
      { name: 'Nanum Pen Script', provider: 'google', weights: [400], global: true },
    ],
  },
})
