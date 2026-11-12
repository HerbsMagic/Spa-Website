import Image from 'next/image'
import { localMediaUrl } from '@/lib/media-url'
import type { Media as MediaDoc } from '@/payload-types'
import { AuraStatic } from './Aura'

type Props = {
  media?: number | MediaDoc | null
  sizes?: string
  priority?: boolean
  className?: string
  /** Art direction used when no photograph has been supplied yet. */
  fallback?: 'green' | 'linen' | 'navy'
  fallbackLabel?: string
  fallbackSrc?: string
}

/** Uploaded photography takes precedence over the site's illustrative artwork. */
export function Media({ media, sizes = '100vw', priority, className, fallback = 'green', fallbackLabel, fallbackSrc }: Props) {
  if (media && typeof media === 'object' && media.url && media.mimeType?.startsWith('image/')) {
    return (
      <Image
        src={localMediaUrl(media.url)!}
        alt={media.alt ?? ''}
        width={media.width ?? 1600}
        height={media.height ?? 1000}
        sizes={sizes}
        preload={priority}
        className={className}
        style={media.focalX != null ? { objectPosition: `${media.focalX}% ${media.focalY}%` } : undefined}
      />
    )
  }
  const artwork = fallbackSrc ?? (fallback === 'green' ? '/images/treatment.webp' : fallback === 'linen' ? '/images/botanical.webp' : null)
  if (artwork) {
    return <Image src={artwork} alt="" width={1536} height={1024} sizes={sizes} preload={priority} className={className} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
  }
  return (
    <div className={`art-field ${fallback === 'green' ? '' : fallback} ${className ?? ''}`} aria-hidden="true">
      <AuraStatic className="art-aura" rings={6} strokeOpacity={fallback === 'linen' ? 0.5 : 0.45} />
      {fallbackLabel ? <span className="art-label">{fallbackLabel}</span> : null}
    </div>
  )
}
