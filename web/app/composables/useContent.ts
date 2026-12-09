// The whole site's content is small, so it is loaded once, serialised into the page, and
// kept in memory: moving between pages never waits on the network.
export async function useContent() {
  const content = useState<Record<string, any> | null>('content', () => null)
  if (!content.value) content.value = await $fetch('/api/content')
  return content.value as Record<string, any>
}

export function usePageSeo(site: any, page: any, path: string) {
  const title = page.seo_title || site.title
  const description = page.seo_description || site.description
  const siteUrl = useRuntimeConfig().public.siteUrl as string

  // share image: the page's own lettering on the site's dark background
  const share = page.heading || page.headline || page.logo
  let ogImage: string | undefined
  if (share?.src) {
    const url = useImage()(share.src, { width: 1200, height: 630, fit: 'contain', background: '2a2c31', format: 'jpeg', quality: 85 })
    ogImage = siteUrl + url
    prerenderUrls([url])
  }
  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogType: 'website',
    ogSiteName: site.title,
    ogUrl: siteUrl + path,
    ogImage,
    twitterCard: 'summary_large_image',
  })
  useHead({ link: [{ rel: 'canonical', href: siteUrl + path }] })
}
