import { useState } from 'react'
import { motion } from 'motion/react'

export function HeartIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.6h2c.7-1.4 2.2-2.6 4.3-2.6 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21Z" />
    </svg>
  )
}

/** Gold wax seal pressed with a heart. */
export function WaxSeal({ className = '' }: { className?: string }) {
  return (
    <span className={`wax-seal ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M12 19.2s-6.2-3.8-7.9-7.7C2.9 8.7 4.6 5.6 7.6 5.6c1.8 0 3 1 3.6 2.1h1.6c.6-1.1 1.8-2.1 3.6-2.1 3 0 4.7 3.1 3.5 5.9-1.7 3.9-7.9 7.7-7.9 7.7Z" />
      </svg>
    </span>
  )
}

const BURST_COLORS = ['#c9a25e', '#e8d3b0', '#b0263f', '#f7efe2', '#8a1733']

/** Hearts flung outward from the centre of their parent, once. */
export function HeartBurst({ count = 26, spread = 240, delay = 0 }: { count?: number; spread?: number; delay?: number }) {
  const [hearts] = useState(() =>
    Array.from({ length: count }, (_, index) => {
      const angle = (index / count) * Math.PI * 2 + Math.random() * 0.5
      const distance = spread * (0.45 + Math.random() * 0.75)
      return {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance - spread * 0.25,
        size: 8 + Math.random() * 12,
        rotate: (Math.random() - 0.5) * 120,
        delay: Math.random() * 0.12,
        color: BURST_COLORS[index % BURST_COLORS.length],
      }
    }),
  )

  return (
    <span className="heart-burst" aria-hidden="true">
      {hearts.map((heart, index) => (
        <motion.span
          key={index}
          className="heart-burst__heart"
          style={{ width: heart.size, height: heart.size, color: heart.color }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
          animate={{ x: heart.x, y: [0, heart.y, heart.y + 90], scale: [0, 1.15, 0.8], opacity: [1, 1, 0], rotate: heart.rotate }}
          transition={{ duration: 1.5, delay: delay + heart.delay, ease: [0.16, 1, 0.3, 1], times: [0, 0.55, 1] }}
        >
          <HeartIcon />
        </motion.span>
      ))}
    </span>
  )
}

type FloralProps = { kind: 'branch' | 'bouquet' | 'spray'; className?: string; flip?: boolean }

/**
 * A sprig cut from the botanical artwork. Each cut runs through stems, which fade out;
 * the bouquet's left side is the painting's own edge, so it sits flush against the page edge.
 */
export function Floral({ kind, className = '', flip = false }: FloralProps) {
  return (
    <img
      className={`floral floral--${kind}${flip ? ' floral--flip' : ''} ${className}`}
      src={`/assets/florals/${kind}.png`}
      alt=""
      aria-hidden="true"
      draggable={false}
      loading={kind === 'bouquet' ? 'lazy' : 'eager'}
    />
  )
}

/** A faint pencil sketch of a church facade that sits behind the page like a watermark. */
export function ChurchSketch({ className = '' }: { className?: string }) {
  const columns = [38, 66, 94, 226, 254, 282]
  return (
    <svg className={`church-sketch ${className}`} viewBox="0 0 320 300" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        {/* dome and lantern */}
        <path d="M118 96c0-34 19-54 42-60 23 6 42 26 42 60" />
        <path d="M128 96c0-28 14-46 32-52M192 96c0-28-14-46-32-52" opacity=".6" />
        <path d="M150 36h20v-12h-20zM160 24V8M154 14h12" />
        <path d="M112 96h96v10h-96z" />
        {/* towers */}
        <path d="M20 300V128h50v172M250 300V128h50v172" />
        <path d="M16 128l29-34 29 34M246 128l29-34 29 34" />
        <path d="M45 94V78M275 94V78" />
        {/* pediment */}
        <path d="M70 160l90-48 90 48z" />
        <path d="M92 156l68-36 68 36" opacity=".55" />
        <circle cx="160" cy="142" r="9" />
        <path d="M70 160h180v10H70z" />
        {/* columns */}
        {[110, 136, 184, 210].map(x => (
          <path key={x} d={`M${x} 170v120M${x + 12} 170v120M${x - 3} 170h18M${x - 3} 290h18`} />
        ))}
        {columns.map(x => (
          <path key={x} d={`M${x - 8} 170h16v26a8 8 0 0 1-16 0z`} opacity=".7" />
        ))}
        {/* doors and windows */}
        <path d="M148 290v-52a12 12 0 0 1 24 0v52" />
        <path d="M30 240v-30a15 15 0 0 1 30 0v30zM260 240v-30a15 15 0 0 1 30 0v30z" opacity=".7" />
        <path d="M0 290h320M6 298h308" />
        {/* hatching */}
        <path d="M24 270l10-10M24 282l22-22M40 290l26-26M254 270l10-10M254 282l22-22M270 290l26-26" opacity=".35" />
      </g>
    </svg>
  )
}
