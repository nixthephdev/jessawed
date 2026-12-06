import { useState } from 'react'
import { motion, useIsPresent, useReducedMotion, useSpring } from 'motion/react'
import { weddingConfig } from '../weddingConfig'
import { parseDate } from '../lib/dates'
import { finePointer } from '../motion/gsap'
import { GoldDust } from '../motion/GoldDust'
import { Crest, Floral, Rule } from './Ornaments'
import { Letters } from './Letters'

const EASE_OUT = [0.16, 1, 0.3, 1] as const
const EASE_IN_OUT = [0.76, 0, 0.24, 1] as const

type CoverProps = { onStart: () => void; onOpen: () => void; onRevealed: () => void }

/**
 * The sealed card guests see first. Opening it passes a sweep of light across the foil,
 * then lifts the card away before the invitation appears.
 */
export function Cover({ onStart, onOpen, onRevealed }: CoverProps) {
  const reduceMotion = useReducedMotion()
  const isPresent = useIsPresent() // false while fading out: let taps reach the invitation beneath
  const [opening, setOpening] = useState(false)
  const tiltX = useSpring(0, { stiffness: 90, damping: 18 })
  const tiltY = useSpring(0, { stiffness: 90, damping: 18 })
  const { brideName, groomName, date, location } = weddingConfig
  const [year, month, day] = date.split('-')
  const numericDate = parseDate(date) ? `${day} · ${month} · ${year}` : ''

  const handleOpen = () => {
    if (opening) return
    onStart()
    // Mount the invitation underneath straight away, so its first render happens behind the animation.
    onOpen()
    if (reduceMotion) {
      onRevealed()
      return
    }
    tiltX.set(0)
    tiltY.set(0)
    setOpening(true)
  }

  // Mouse users: the card turns very slightly toward the pointer, like paper in hand.
  const handlePointerMove = (event: React.PointerEvent) => {
    if (opening || reduceMotion || event.pointerType !== 'mouse' || !finePointer()) return
    tiltY.set((event.clientX / window.innerWidth - 0.5) * 6)
    tiltX.set((event.clientY / window.innerHeight - 0.5) * -5)
  }

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1.4, delay, ease: EASE_OUT },
  })

  return (
    <motion.section
      className="cover"
      aria-labelledby="cover-title"
      style={{ pointerEvents: isPresent ? undefined : 'none' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => { tiltX.set(0); tiltY.set(0) }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0.15 : 0.9, ease: EASE_IN_OUT }}
    >
      <GoldDust className="cover__dust" />
      <div className="cover__stage">
        <motion.article
          className={`invite-card${opening ? ' is-opening' : ''}`}
          style={{ rotateX: tiltX, rotateY: tiltY }}
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={opening
            ? { opacity: [1, 1, 0], y: [0, -6, -90], scale: [1, 1.015, 1.04], filter: ['blur(0px)', 'blur(0px)', 'blur(8px)'] }
            : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          transition={opening
            ? { duration: 1.5, delay: 0.55, ease: EASE_IN_OUT, times: [0, 0.3, 1] }
            : { duration: 1.6, ease: EASE_OUT }}
          onAnimationComplete={() => { if (opening) onRevealed() }}
        >
          <div className="invite-card__floral invite-card__floral--top" aria-hidden="true"><Floral kind="branch" flip="x" /></div>
          <div className="invite-card__floral invite-card__floral--bottom" aria-hidden="true"><Floral kind="branch" flip="y" /></div>

          <motion.div {...rise(0.3)}><Crest className="invite-card__crest" /></motion.div>
          <motion.p className="eyebrow" {...rise(0.5)}>The wedding of</motion.p>
          <motion.h1
            id="cover-title"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.6 } } }}
          >
            <span><Letters text={brideName} /></span>
            <motion.em variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 1.2 } } }}>&amp;</motion.em>
            <span><Letters text={groomName} /></span>
          </motion.h1>
          <motion.div className="invite-card__meta" {...rise(1.1)}>
            <Rule />
            {numericDate && <p className="invite-card__date">{numericDate}</p>}
            {location.trim() && <p className="invite-card__place">{location.trim()}</p>}
          </motion.div>
          <motion.div {...rise(1.35)}>
            <button
              className="btn btn--primary"
              type="button"
              data-magnetic="0.25"
              data-cursor="Open"
              aria-label="Open invitation"
              onClick={handleOpen}
              disabled={opening}
            >
              {opening ? 'Opening' : 'Open invitation'}
            </button>
          </motion.div>
        </motion.article>
      </div>
    </motion.section>
  )
}
