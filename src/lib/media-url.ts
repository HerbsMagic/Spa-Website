/** CMS media URLs are absolute (server URL). Make same-site ones relative so next/image treats them as local. */
export function localMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null
  const m = /^https?:\/\/[^/]+(\/api\/media\/file\/.*)$/.exec(url)
  return m ? m[1]! : url
}
