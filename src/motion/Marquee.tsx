import { useRef } from 'react'
import { gsap, motionAllowed, ScrollTrigger, useGSAP } from './gsap'

function Band({ items, className }: { items: string[]; className: string }) {
  // Two identical halves so a -50% shift loops seamlessly.
  return (
    <div className={`marquee__band ${className}`}>
      <div className="marquee__track">
        {[0, 1].map(half => (
          <div className="marquee__half" key={half}>
            {items.map((item, index) => (
              <span className="marquee__item" key={index}>
                {item}
                <span className="marquee__mark">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Two crossed ribbons that loop endlessly and speed up (and lean) with scroll velocity. */
export function Marquee({ primary, secondary }: { primary: string[]; secondary: string[] }) {
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (!motionAllowed()) return
    const [first, second] = gsap.utils.toArray<HTMLElement>('.marquee__track', rootRef.current)
    const forward = gsap.fromTo(first, { xPercent: 0 }, { xPercent: -50, duration: 34, ease: 'none', repeat: -1 })
    const backward = gsap.fromTo(second, { xPercent: -50 }, { xPercent: 0, duration: 28, ease: 'none', repeat: -1 })
    // Head-room so scrolling up (negative time scale) can run backwards indefinitely.
    forward.totalTime(forward.duration() * 500)
    backward.totalTime(backward.duration() * 500)

    let direction = 1
    let target = 1
    const skew = gsap.quickSetter([first, second], 'skewX', 'deg')
    ScrollTrigger.create({
      trigger: rootRef.current,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: self => {
        direction = self.direction
        target = direction * (1 + Math.min(Math.abs(self.getVelocity()) / 200, 7))
      },
    })
    const tick = () => {
      const current = forward.timeScale()
      const next = current + (target - current) * 0.1
      forward.timeScale(next)
      backward.timeScale(next)
      skew(gsap.utils.clamp(-8, 8, (next - direction) * -1.3))
      target += (direction - target) * 0.04
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, { scope: rootRef })

  return (
    <div ref={rootRef} className="marquee" aria-hidden="true">
      <Band items={primary} className="marquee__band--primary" />
      <Band items={secondary} className="marquee__band--secondary" />
    </div>
  )
}
