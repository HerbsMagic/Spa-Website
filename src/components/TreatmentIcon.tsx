/*
 * Round treatment icons (designer brief §3): procedures only, never titles or
 * qualifications. Each kind has its own consistent colour and a simple line
 * illustration. Vacuum therapy is a traditional glass cup, never a device.
 */

export const ICON_KINDS = ['consult', 'waves', 'cup', 'drop', 'face', 'fascia', 'stone', 'hands', 'child', 'chair', 'leaf', 'spine', 'foot', 'sculpt', 'aroma', 'compress'] as const
export type IconKind = (typeof ICON_KINDS)[number]

export const ICON_COLOR: Record<IconKind, string> = {
  drop: '#5b8fc7', // lymphatic: blue water drop
  waves: '#8a8f5c', // relaxation: muted olive
  cup: '#c27a4a', // vacuum: warm terracotta / amber
  face: '#d9a0a0', // facial lifting: soft blush
  fascia: '#8c6f9c', // myofascial: its own fascia colour
  stone: '#7d7368',
  hands: '#b8875e',
  child: '#e0a85c',
  chair: '#6f8c86',
  leaf: '#6f9a6a',
  spine: '#5f7d95',
  foot: '#9a7b4f',
  sculpt: '#4f8d8d',
  aroma: '#a77fb0',
  compress: '#6d86b5',
  consult: '#3f5d6e',
}

const S = { fill: 'none', stroke: '#fff', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

function Glyph({ kind }: { kind: IconKind }) {
  switch (kind) {
    case 'drop':
      return (
        <g {...S}>
          <path d="M16 6.5c3.6 4.6 5.6 8 5.6 10.8a5.6 5.6 0 0 1-11.2 0c0-2.8 2-6.2 5.6-10.8Z" />
          <path d="M13.4 17.6a2.7 2.7 0 0 0 2.4 2.5" />
        </g>
      )
    case 'waves':
      return (
        <g {...S}>
          <path d="M7 12.5c2.2-2 4.4-2 6.6 0s4.4 2 6.6 0 3.3-1.5 4.8-.8" />
          <path d="M7 17c2.2-2 4.4-2 6.6 0s4.4 2 6.6 0 3.3-1.5 4.8-.8" />
          <path d="M7 21.5c2.2-2 4.4-2 6.6 0s4.4 2 6.6 0 3.3-1.5 4.8-.8" />
        </g>
      )
    case 'cup':
      // Traditional glass massage cup: dome, rim and small knob.
      return (
        <g {...S}>
          <circle cx="16" cy="8.2" r="1.6" />
          <path d="M16 9.8v1.2" />
          <path d="M9.5 21c0-6 2.9-10 6.5-10s6.5 4 6.5 10" />
          <path d="M8 21.5h16" />
          <path d="M8.8 23.3h14.4" />
          <path d="M12.6 15.2c.6-1.4 1.5-2.3 2.6-2.7" opacity="0.8" />
        </g>
      )
    case 'face':
      return (
        <g {...S}>
          <path d="M18.5 6.5c-4.5 0-7.5 3.4-7.5 7.8 0 3.2 1.4 5.6 3 7.2l.3 4" />
          <path d="M18.5 6.5c1.4 1.6 2.2 3.4 2.4 5.2l1.7 2.6-1.6.6c.2 1.6 0 3-.8 3.9l-2.4.2v3.5" />
          <path d="M9 20.5c1.6-1.6 2.6-3.6 3-6" opacity="0.8" />
          <path d="m11.6 12.6 1.2-1.6 1.6 1.1" opacity="0.8" />
        </g>
      )
    case 'fascia':
      return (
        <g {...S}>
          <path d="M7 10c4 2 6 2 9 0s5-2 9 0" />
          <path d="M7 16c4 2 6 2 9 0s5-2 9 0" />
          <path d="M7 22c4 2 6 2 9 0s5-2 9 0" />
          <path d="M11 9.5v14M16 9v14M21 9.5v14" opacity="0.55" />
        </g>
      )
    case 'stone':
      return (
        <g {...S}>
          <ellipse cx="16" cy="21.5" rx="8" ry="2.6" />
          <ellipse cx="16" cy="16.6" rx="6" ry="2.2" />
          <ellipse cx="16" cy="12.4" rx="4" ry="1.8" />
          <path d="M13.5 8.5c.6-.8.6-1.6 0-2.4M16 8.5c.6-.8.6-1.6 0-2.4M18.5 8.5c.6-.8.6-1.6 0-2.4" opacity="0.8" />
        </g>
      )
    case 'hands':
      return (
        <g {...S}>
          <path d="M8 21v-6.5a1.4 1.4 0 0 1 2.8 0V17M10.8 15V9.6a1.4 1.4 0 0 1 2.8 0V16M13.6 10.2a1.4 1.4 0 0 1 2.8 0V16" />
          <path d="M8 21c0 2.2 1.8 4 4 4h1.4c2 0 3.6-1.6 3.6-3.6V16" />
          <path d="M24 21v-6.5a1.4 1.4 0 0 0-2.8 0V17M21.2 15V9.6a1.4 1.4 0 0 0-2.8 0V12" opacity="0.75" />
          <path d="M24 21c0 2.2-1.8 4-4 4h-1" opacity="0.75" />
        </g>
      )
    case 'child':
      return (
        <g {...S}>
          <circle cx="16" cy="10" r="3.4" />
          <path d="M10.5 24c.4-4.6 2.6-7.4 5.5-7.4s5.1 2.8 5.5 7.4" />
          <path d="M14.6 9.6h.01M17.4 9.6h.01M15 11.6c.6.4 1.4.4 2 0" />
        </g>
      )
    case 'chair':
      return (
        <g {...S}>
          <path d="M11 7.5h7l-1.5 8.5H12z" />
          <path d="M10 16h10l2.5 4" />
          <path d="M12 16l-2.5 8M20 16l2 8M22.5 20h-4" />
        </g>
      )
    case 'leaf':
      return (
        <g {...S}>
          <path d="M8.5 23.5C8 14 13 8 24 7.5c.5 11-5.5 16.5-15.5 16Z" />
          <path d="M8.5 23.5 19 13" />
          <path d="M13 19h4.5M15.5 16.5v-4" opacity="0.75" />
        </g>
      )
    case 'spine':
      return (
        <g {...S}>
          <rect x="13.4" y="6.2" width="5.2" height="3.4" rx="1.2" />
          <rect x="13" y="11" width="6" height="3.4" rx="1.2" />
          <rect x="13.2" y="15.8" width="5.6" height="3.4" rx="1.2" />
          <rect x="13.6" y="20.6" width="4.8" height="3.4" rx="1.2" />
          <path d="M11 8c-1.5 5-1.5 11 0 16M21 8c1.5 5 1.5 11 0 16" opacity="0.6" />
        </g>
      )
    case 'foot':
      return (
        <g {...S}>
          <path d="M13 25c-2.4 0-3.4-2.2-3-5 .5-3.4.2-6.4 1.5-8.6 1.2-2 4.6-2 5.6.4 1.1 2.6-.2 5.4 0 8.4.2 3-1.4 4.8-4.1 4.8Z" />
          <circle cx="19.8" cy="9.2" r="1.3" />
          <circle cx="22.4" cy="11.2" r="1.1" />
          <circle cx="23.8" cy="14" r="0.95" />
          <circle cx="17" cy="7.4" r="1.5" />
        </g>
      )
    case 'sculpt':
      return (
        <g {...S}>
          <path d="M12 6.5c-1 3.5.5 6 0 9.5s-2 5.5-1 10" />
          <path d="M20 6.5c1 3.5-.5 6 0 9.5s2 5.5 1 10" />
          <path d="m14 12 2-1.5 2 1.5M14 17.5l2-1.5 2 1.5M14 23l2-1.5 2 1.5" opacity="0.8" />
        </g>
      )
    case 'aroma':
      return (
        <g {...S}>
          <path d="M12 25h8M12.5 25c-1.5-1.3-2.2-3-2.2-5h11.4c0 2-.7 3.7-2.2 5" />
          <path d="M16 17.5c-1.6-1.5-1.6-3 0-4.5s1.6-3 0-4.5" />
          <path d="M12.6 17c-1-1-1-2 0-3M19.4 17c1-1 1-2 0-3" opacity="0.75" />
        </g>
      )
    case 'compress':
      return (
        <g {...S}>
          <path d="M12.5 6.5c-.8 6 .8 12-1 19M19.5 6.5c.8 6-.8 12 1 19" />
          <path d="m11.8 10.5 8.3-2M11.9 15l8.4-2M11.7 19.5l8.6-2M11.4 24l8.8-2" opacity="0.8" />
        </g>
      )
    case 'consult':
      return (
        <g {...S}>
          <path d="M8 9.5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-6l-3.5 3v-3H8a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z" />
          <path d="M21 13h3a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v2.5L20.5 22" opacity="0.75" />
          <path d="M10 13.5h7M10 16.5h4.5" opacity="0.8" />
        </g>
      )
  }
}

export function TreatmentIcon({ kind, size = 44, className = '' }: { kind?: string | null; size?: number; className?: string }) {
  const k = (ICON_KINDS as readonly string[]).includes(kind ?? '') ? (kind as IconKind) : 'waves'
  return (
    <svg className={`t-icon ${className}`} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="16" fill={ICON_COLOR[k]} />
      <Glyph kind={k} />
    </svg>
  )
}
