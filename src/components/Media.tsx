import Image from 'next/image'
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
}

/** CMS image with dimensions + srcset, or an authored aura surface when no photo exists. */
export function Media({ media, sizes = '100vw', priority, className, fallback = 'green', fallbackLabel }: Props) {
  if (media && typeof media === 'object' && media.url && media.mimeType?.startsWith('image/')) {
    return (
      <Image
        src={media.url}
        alt={media.alt ?? ''}
        width={media.width ?? 1600}
        height={media.height ?? 1000}
        sizes={sizes}
        priority={priority}
        className={className}
        style={media.focalX != null ? { objectPosition: `${media.focalX}% ${media.focalY}%` } : undefined}
      />
    )
  }
  return (
    <div className={`art-field ${fallback === 'green' ? '' : fallback} ${className ?? ''}`} aria-hidden="true">
      <AuraStatic className="art-aura" rings={6} strokeOpacity={fallback === 'linen' ? 0.5 : 0.45} />
      {fallbackLabel ? <span className="art-label">{fallbackLabel}</span> : null}
    </div>
  )
}
