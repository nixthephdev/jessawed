import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { weddingConfig } from '../weddingConfig'
import { HeartBurst } from './Ornaments'

const EASE_OUT = [0.16, 1, 0.3, 1] as const

function MiniGift({ className, tone }: { className: string; tone: 'gold' | 'wine' | 'ivory' }) {
  return (
    <span className={`mini-gift mini-gift--${tone} ${className}`} aria-hidden="true">
      <i />
    </span>
  )
}

/** A wrapped present: tap it and the lid flies off, hearts spill out and the note rises. */
export function GiftBox() {
  const [open, setOpen] = useState(false)
  const message = weddingConfig.giftMessage.trim()
  if (!message) return null

  return (
    <section className="gift" aria-labelledby="gift-title">
      <h2 id="gift-title" className="section-title" data-split>Gift Box</h2>
      <div className="gift__stage">
        <MiniGift className="mini-gift--a" tone="gold" />
        <MiniGift className="mini-gift--b" tone="ivory" />
        <MiniGift className="mini-gift--c" tone="wine" />
        <MiniGift className="mini-gift--d" tone="gold" />
        <span className="gift__spark gift__spark--a" aria-hidden="true">✦</span>
        <span className="gift__spark gift__spark--b" aria-hidden="true">✦</span>
        <button
          className={`present${open ? ' is-open' : ''}`}
          type="button"
          aria-expanded={open}
          aria-controls="gift-message"
          aria-label={open ? 'Gift box opened' : 'Open the gift box'}
          data-cursor={open ? undefined : 'Open'}
          onClick={() => setOpen(true)}
          disabled={open}
        >
          <motion.span
            className="present__lid"
            animate={open ? { y: -95, x: 30, rotate: 24, opacity: [1, 1, 0] } : { y: 0, x: 0, rotate: 0, opacity: 1 }}
            transition={{ duration: 1.1, ease: EASE_OUT, times: open ? [0, 0.6, 1] : undefined }}
          >
            <span className="present__bow" />
          </motion.span>
          <span className="present__box" />
          {open && <HeartBurst count={20} spread={150} />}
        </button>
      </div>
      <p className="gift__hint" aria-hidden={open}>{open ? '' : 'Tap to open'}</p>
      <div id="gift-message" className="gift__message-wrap">
        <AnimatePresence>
          {open && (
            <motion.p
              className="gift__message"
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.35, ease: EASE_OUT }}
            >
              {message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
