import { useId } from 'react'
import { weddingConfig } from '../weddingConfig'

export const initial = (name: string) => name.replace(/^\[/, '').trim().charAt(0).toUpperCase()

const point = (degrees: number, radius: number) => {
  const angle = (degrees * Math.PI) / 180
  return [60 + radius * Math.sin(angle), 60 - radius * Math.cos(angle)] as const
}

const LEAF = 'M0 0C2.6-3 2.8-8 0-12.5C-2.8-8-2.6-3 0 0Z'

/**
 * One laurel branch following the circle. Angles run clockwise from the top;
 * `clockwise` says which way the branch grows from its base at the bottom.
 */
function Laurel({ from, to, clockwise }: { from: number; to: number; clockwise: boolean }) {
  const radius = 51
  const [x1, y1] = point(from, radius)
  const [x2, y2] = point(to, radius)
  const steps = 8
  const leaves = Array.from({ length: steps }, (_, index) => {
    const t = from + ((to - from) * (index + 0.5)) / steps
    const [x, y] = point(t, radius)
    const heading = clockwise ? t + 90 : t - 90
    const side = index % 2 ? 1 : -1
    return { x, y, rotate: heading + side * 34, scale: 0.75 + (index / steps) * 0.25 }
  })
  const [tx, ty] = point(to, radius)
  return (
    <g>
      <path d={`M${x1} ${y1}A${radius} ${radius} 0 0 ${clockwise ? 1 : 0} ${x2} ${y2}`} fill="none" strokeWidth="0.6" />
      {leaves.map((leaf, index) => (
        <path key={index} d={LEAF} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.rotate}) scale(${leaf.scale})`} strokeWidth="0.5" />
      ))}
      <path d={LEAF} transform={`translate(${tx} ${ty}) rotate(${clockwise ? to + 90 : to - 90}) scale(0.8)`} strokeWidth="0.5" />
    </g>
  )
}

/** The couple's monogram inside a fine double ring held by two laurel branches, in gold foil. */
export function Crest({ className = '' }: { className?: string }) {
  const gradient = useId()
  const { brideName, groomName } = weddingConfig
  return (
    <svg className={`crest ${className}`} viewBox="0 0 120 120" role="img" aria-label={`${brideName} and ${groomName} monogram`}>
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8f6a2e" />
          <stop offset="0.45" stopColor="#e3cb8f" />
          <stop offset="0.7" stopColor="#a8833f" />
          <stop offset="1" stopColor="#d6ba7c" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${gradient})`} fill={`url(#${gradient})`} fillOpacity="0.85">
        <circle cx="60" cy="60" r="41" fill="none" strokeWidth="0.7" />
        <circle cx="60" cy="60" r="38.5" fill="none" strokeWidth="0.35" />
        <Laurel from={196} to={318} clockwise />
        <Laurel from={164} to={42} clockwise={false} />
      </g>
      <g fill={`url(#${gradient})`} fontFamily="'Cormorant Garamond', Georgia, serif" textAnchor="middle">
        <text x="45" y="69" fontSize="27" fontWeight="300">{initial(brideName)}</text>
        <text x="60" y="66" fontSize="13" fontStyle="italic">&amp;</text>
        <text x="75" y="69" fontSize="27" fontWeight="300">{initial(groomName)}</text>
      </g>
    </svg>
  )
}

/** Gold wax seal pressed with the couple's initials. */
export function WaxSeal({ className = '' }: { className?: string }) {
  const { brideName, groomName } = weddingConfig
  return (
    <span className={`wax-seal ${className}`} aria-hidden="true">
      <span>{initial(brideName)}<i>&amp;</i>{initial(groomName)}</span>
    </span>
  )
}

/** A hairline with a small diamond at its centre. */
export function Rule({ className = '' }: { className?: string }) {
  return <span className={`rule ${className}`} aria-hidden="true"><i /></span>
}

type FloralProps = { kind: 'branch' | 'bouquet'; className?: string; flip?: 'x' | 'y' }

/**
 * A sprig cut from the botanical artwork. Each cut runs through stems, which fade out;
 * the bouquet's left side is the painting's own edge, so it sits flush against a page edge.
 */
export function Floral({ kind, className = '', flip }: FloralProps) {
  return (
    <img
      className={`floral floral--${kind}${flip ? ` floral--flip-${flip}` : ''} ${className}`}
      src={`/assets/florals/${kind}.png`}
      alt=""
      aria-hidden="true"
      draggable={false}
      loading={kind === 'branch' ? 'eager' : 'lazy'}
    />
  )
}
