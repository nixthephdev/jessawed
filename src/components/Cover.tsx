import { useState } from 'react'
import { motion, useIsPresent, useReducedMotion, useSpring } from 'motion/react'
import { weddingConfig } from '../weddingConfig'
import { formatDate } from '../lib/dates'
import { finePointer } from '../motion/gsap'
import { HeartRain } from '../motion/HeartRain'
import { Floral, HeartBurst, HeartIcon } from './Ornaments'
import { Letters } from './Letters'

const EASE_OUT = [0.16, 1, 0.3, 1] as const
const EASE_IN_OUT = [0.76, 0, 0.24, 1] as const

type CoverProps = { onStart: () => void; onOpen: () => void; onRevealed: () => void }

/**
 * The sealed card guests see first. Opening it pulses the heart seal, parts the flowers,
 * lifts the card away in a soft blur and throws a handful of hearts before the page appears.
 */
export function Cover({ onStart, onOpen, onRevealed }: CoverProps) {
  const reduceMotion = useReducedMotion()
  const isPresent = useIsPresent() // false while fading out: let taps reach the invitation beneath
  const [opening, setOpening] = useState(false)
  const tiltX = useSpring(0, { stiffness: 120, damping: 16 })
  const tiltY = useSpring(0, { stiffness: 120, damping: 16 })
  const date = formatDate(weddingConfig.date, { month: 'long', day: 'numeric', year: 'numeric' })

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

  // Mouse users: the card leans gently toward the pointer.
  const handlePointerMove = (event: React.PointerEvent) => {
    if (opening || reduceMotion || event.pointerType !== 'mouse' || !finePointer()) return
    tiltY.set((event.clientX / window.innerWidth - 0.5) * 10)
    tiltX.set((event.clientY / window.innerHeight - 0.5) * -8)
  }

  return (
    <motion.section
      className="cover"
      aria-labelledby="cover-title"
      style={{ pointerEvents: isPresent ? undefined : 'none' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => { tiltX.set(0); tiltY.set(0) }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0.15 : 0.7, ease: EASE_IN_OUT }}
    >
      <HeartRain className="cover__hearts" />
      <div className="cover__stage">
        <motion.div
          className="cover-card"
          style={{ rotateX: tiltX, rotateY: tiltY }}
          initial={{ opacity: 0, y: 36, scale: 0.94 }}
          animate={opening
            ? { opacity: [1, 1, 0], y: ['0vh', '2vh', '-75vh'], scale: [1, 1.02, 0.9], filter: ['blur(0px)', 'blur(0px)', 'blur(10px)'] }
            : { opacity: 1, y: '0vh', scale: 1, filter: 'blur(0px)' }}
          transition={opening
            ? { duration: 1.25, delay: 0.45, ease: EASE_IN_OUT, times: [0, 0.25, 1] }
            : { duration: 1.2, ease: EASE_OUT }}
          onAnimationComplete={() => { if (opening) onRevealed() }}
        >
          <motion.div
            className="cover-card__floral cover-card__floral--left"
            animate={opening ? { x: -60, opacity: 0, filter: 'blur(6px)' } : { x: 0, opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, delay: opening ? 0.2 : 0, ease: EASE_OUT }}
          >
            <Floral kind="cluster" />
          </motion.div>
          <motion.div
            className="cover-card__floral cover-card__floral--right"
            animate={opening ? { x: 60, opacity: 0, filter: 'blur(6px)' } : { x: 0, opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, delay: opening ? 0.2 : 0, ease: EASE_OUT }}
          >
            <Floral kind="cluster" flip />
          </motion.div>

          <motion.span
            className={`cover-card__seal${opening ? ' is-opening' : ''}`}
            initial={{ scale: 0, rotate: -40 }}
            animate={opening ? { scale: [1, 1.25, 1], rotate: 0 } : { scale: 1, rotate: 0 }}
            transition={opening ? { duration: 0.5, ease: 'easeOut' } : { duration: 0.9, delay: 0.3, ease: EASE_OUT }}
          >
            <HeartIcon />
          </motion.span>

          <motion.h1
            id="cover-title"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.45 } } }}
          >
            <span><Letters text={weddingConfig.brideName} /></span>
            <motion.em variants={{ hidden: { opacity: 0, scale: 0.4 }, show: { opacity: 1, scale: 1, transition: { duration: 0.8 } } }}>
              &amp;
            </motion.em>
            <span><Letters text={weddingConfig.groomName} /></span>
          </motion.h1>

          <motion.div
            className="cover-card__details"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1 }}
          >
            <span className="ornament-rule" aria-hidden="true"><i /></span>
            {date && <p className="cover-card__date">{date}</p>}
            <p className="cover-card__note">Cordially invite you</p>
            <button
              className="pill pill--wine cover-card__open"
              type="button"
              data-magnetic="0.3"
              data-cursor="Open"
              aria-label="Open invitation"
              onClick={handleOpen}
              disabled={opening}
            >
              {opening ? 'Opening…' : 'Open'}
            </button>
          </motion.div>
        </motion.div>
        {opening && <HeartBurst delay={0.4} />}
      </div>
    </motion.section>
  )
}
