// During the static build, tell Nitro to also write these URLs (optimised image variants) to disk.
export function prerenderUrls(urls: string[]) {
  if (!import.meta.server || !import.meta.prerender || !urls.length) return
  const event = useRequestEvent() as any
  if (!event) return
  const value = urls.map(u => encodeURIComponent(u)).join(', ')
  if (event.res?.headers?.append) event.res.headers.append('x-nitro-prerender', value)
  else event.node?.res?.appendHeader?.('x-nitro-prerender', value)
}
