import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionConfig, useIsPresent, useReducedMotion, useSpring } from 'motion/react'
import { CalendarDays, Clock3, MapPin, Navigation, Pause, Play, Shirt, Sparkles } from 'lucide-react'
import { weddingConfig } from './weddingConfig'
import { Cursor } from './motion/Cursor'
import { GoldDust } from './motion/GoldDust'
import { Marquee } from './motion/Marquee'
import { finePointer } from './motion/gsap'
import { useInvitationMotion } from './motion/useInvitationMotion'
import { useSmoothScroll } from './motion/useSmoothScroll'

const PLACEHOLDER = '/assets/botanical-placeholder.png'
const tba = 'To be announced'
const CURTAIN: [number, number, number, number] = [0.76, 0, 0.24, 1]

function initial(name: string) {
  return name.replace(/^\[/, '').trim().charAt(0).toUpperCase()
}

function display(value: string) {
  return value.trim() || tba
}

function formatDate(date: string) {
  const parsed = parseDate(date)
  if (!parsed) return tba
  return new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed)
}

function parseDate(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`)
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === date ? parsed : null
}

function countdownTarget(date: string, timezone: string) {
  const parsed = parseDate(date)
  if (!parsed || !timezone.trim()) return null
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone, timeZoneName: 'longOffset',
    })
    function offset(at: number) {
      const name = formatter.formatToParts(at).find(part => part.type === 'timeZoneName')?.value
      const match = name?.match(/^GMT([+-])(\d{2}):(\d{2})$/)
      if (!match) return 0
      const [, sign, hours, minutes] = match
      return (sign === '-' ? -1 : 1) * (Number(hours) * 60 + Number(minutes)) * 60_000
    }
    const guess = +parsed - offset(+parsed)
    return +parsed - offset(guess)
  } catch {
    return null
  }
}

function Countdown({ target }: { target: number }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const distance = Math.max(0, target - now)
  const units = [
    ['Days', Math.floor(distance / 86_400_000)],
    ['Hours', Math.floor((distance / 3_600_000) % 24)],
    ['Minutes', Math.floor((distance / 60_000) % 60)],
    ['Seconds', Math.floor((distance / 1000) % 60)],
  ] as const

  return (
    <section className="countdown" aria-label="Wedding countdown" data-reveal="stagger">
      {units.map(([label, value]) => (
        <div className="countdown__unit" key={label}>
          {/* Keyed by value so each change rolls the new number in. */}
          <span className="countdown__value"><span key={value}>{String(value).padStart(2, '0')}</span></span>
          <small>{label}</small>
        </div>
      ))}
    </section>
  )
}

function Portrait() {
  const [failed, setFailed] = useState(false)
  const hasPhoto = Boolean(weddingConfig.photoPath.trim()) && !failed
  const src = hasPhoto ? weddingConfig.photoPath.trim() : PLACEHOLDER
  const alt = hasPhoto
    ? `${weddingConfig.brideName} and ${weddingConfig.groomName}`
    : 'Burgundy flowers and olive branches arranged on warm ivory paper'

  return (
    <figure className="portrait-wrap">
      <div className="portrait-frame" data-clip>
        <div className="portrait-window">
          <img
            src={src}
            alt={alt}
            className="portrait-image"
            data-parallax="5"
            style={{
              objectPosition: hasPhoto
                ? `${weddingConfig.photoFocalPoint.x}% ${weddingConfig.photoFocalPoint.y}%`
                : '50% 50%',
            }}
            onError={() => setFailed(true)}
          />
        </div>
      </div>
      <figcaption data-reveal>{hasPhoto ? 'The soon-to-be newlyweds' : 'Our portrait is coming soon'}</figcaption>
    </figure>
  )
}

type DetailProps = {
  icon: React.ReactNode
  title: string
  time?: string
  venue?: string
  address?: string
  directionsUrl?: string
}

function Detail({ icon, title, time = '', venue = '', address = '', directionsUrl = '' }: DetailProps) {
  return (
    <article className="detail">
      <div className="detail__icon" aria-hidden="true">{icon}</div>
      <div>
        <h3>{title}</h3>
        {(time.trim() || venue.trim() || address.trim()) ? (
          <>
            <p className="detail__time">Time: {display(time)}</p>
            <p>Venue: {display(venue)}</p>
          </>
        ) : <p>{tba}</p>}
        {address && <p className="detail__address">{address}</p>}
        {directionsUrl.trim() && (
          <a className="text-link" href={directionsUrl.trim()} target="_blank" rel="noreferrer" aria-label={`Get directions to the ${title.toLowerCase()}`}>
            <Navigation size={17} aria-hidden="true" /> Get directions
          </a>
        )}
      </div>
    </article>
  )
}

const letterRise = { hidden: { y: '115%' }, show: { y: '0%', transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1] as const } } }

/** Letters that rise one by one (whole words never break); screen readers get the plain text. */
function Letters({ text }: { text: string }) {
  const words = text.split(' ')
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={wordIndex}>
            <span className="letters__word">
              {Array.from(word).map((letter, index) => (
                <span className="letters__mask" key={index}>
                  <motion.span className="letters__char" variants={letterRise}>{letter}</motion.span>
                </span>
              ))}
            </span>
            {wordIndex < words.length - 1 && ' '}
          </span>
        ))}
      </span>
    </>
  )
}

type CoverProps = { onStart: () => void; onOpen: () => void; onRevealed: () => void }

function EnvelopeCover({ onStart, onOpen, onRevealed }: CoverProps) {
  const reduceMotion = useReducedMotion()
  const isPresent = useIsPresent() // false while fading out: let taps reach the invitation beneath
  const [isOpening, setIsOpening] = useState(false)
  const [bloom, setBloom] = useState<{ x: number; y: number; radius: number } | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const tiltX = useSpring(0, { stiffness: 110, damping: 14 })
  const tiltY = useSpring(0, { stiffness: 110, damping: 14 })

  const handleOpen = () => {
    onStart()
    // Mount the invitation underneath straight away, so its first render happens
    // behind the envelope animation rather than stalling the bloom.
    onOpen()
    if (reduceMotion) {
      onRevealed()
      return
    }
    tiltX.set(0)
    tiltY.set(0)
    setIsOpening(true)
  }

  // The card has risen: grow it into the page.
  const handleCardRisen = () => {
    if (!isOpening) return
    const box = cardRef.current?.getBoundingClientRect()
    const x = box ? box.left + box.width / 2 : window.innerWidth / 2
    const y = box ? box.top + box.height / 2 : window.innerHeight / 2
    setBloom({ x, y, radius: Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) })
  }

  // Mouse users: the envelope leans toward the pointer.
  const handlePointerMove = (event: React.PointerEvent) => {
    if (isOpening || reduceMotion || event.pointerType !== 'mouse' || !finePointer()) return
    tiltY.set((event.clientX / window.innerWidth - 0.5) * 22)
    tiltX.set((event.clientY / window.innerHeight - 0.5) * -16)
  }

  return (
    <motion.section
      className="cover"
      aria-labelledby="cover-title"
      style={{ pointerEvents: isPresent ? undefined : 'none' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => { tiltX.set(0); tiltY.set(0) }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0.15 : 0.45, ease: CURTAIN }}
    >
      <div className="cover__botanical" aria-hidden="true" />
      <GoldDust className="cover__dust" />
      <div className="cover__content">
        <motion.p
          className="cover__note"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.1 }}
        >
          A wedding invitation
        </motion.p>
        <motion.h1
          id="cover-title"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.25 } } }}
        >
          <span><Letters text={weddingConfig.brideName} /></span>
          <motion.em
            variants={{ hidden: { opacity: 0, scale: 0.4, rotate: -30 }, show: { opacity: 1, scale: 1, rotate: 0, transition: { duration: 0.9 } } }}
          >
            &amp;
          </motion.em>
          <span><Letters text={weddingConfig.groomName} /></span>
        </motion.h1>
        <motion.div
          className="envelope-scene"
          initial={{ opacity: 0, y: 40, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.3, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className={`envelope-float${isOpening ? ' is-still' : ''}`}>
            <motion.div className="envelope-tilt" style={{ rotateX: tiltX, rotateY: tiltY }}>
              <div className="envelope" aria-hidden="true">
                <div className="envelope__back" />
                <motion.div
                  ref={cardRef}
                  className="envelope-card"
                  initial={false}
                  animate={{ y: isOpening ? '-80%' : '0%' }}
                  transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  onAnimationComplete={handleCardRisen}
                >
                  <span>{initial(weddingConfig.brideName)}</span><i>&amp;</i><span>{initial(weddingConfig.groomName)}</span>
                </motion.div>
                <motion.div
                  className="envelope__flap"
                  animate={{ rotateX: isOpening ? 180 : 0 }}
                  transition={{ duration: 0.72, ease: CURTAIN }}
                />
                <div className="envelope__front" />
                <motion.div
                  className={`wax-seal${isOpening ? ' is-breaking' : ''}`}
                  style={{ x: '-50%', y: '-50%' }}
                  initial={false}
                  animate={isOpening
                    ? { scale: [1, 1.22, 0], rotate: [-7, -16, 28], opacity: [1, 1, 0] }
                    : { scale: 1, rotate: -7, opacity: 1 }}
                  transition={{ duration: isOpening ? 0.42 : 0.2, ease: 'easeIn' }}
                >
                  <span>{initial(weddingConfig.brideName)}</span>
                </motion.div>
              </div>
            </motion.div>
          </div>
          <button
            className="envelope-hit-area"
            type="button"
            aria-label="Open sealed envelope"
            tabIndex={-1}
            data-cursor="Open"
            onClick={handleOpen}
            disabled={isOpening}
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1 }}
        >
          <button className="button button--light" type="button" data-magnetic="0.35" onClick={handleOpen} disabled={isOpening}>
            <span>{isOpening ? 'Opening…' : 'Open Invitation'}</span>
          </button>
        </motion.div>
      </div>

      {bloom && (
        <motion.div
          className="cover__bloom"
          aria-hidden="true"
          initial={{ clipPath: `circle(0px at ${bloom.x}px ${bloom.y}px)` }}
          animate={{ clipPath: `circle(${bloom.radius}px at ${bloom.x}px ${bloom.y}px)` }}
          transition={{ duration: 0.85, ease: CURTAIN }}
          onAnimationComplete={onRevealed}
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.25 }}
          >
            {initial(weddingConfig.brideName)}<i>&amp;</i>{initial(weddingConfig.groomName)}
          </motion.span>
        </motion.div>
      )}
    </motion.section>
  )
}

function App() {
  const [opened, setOpened] = useState(false) // invitation mounted (still under the cover)
  const [revealed, setRevealed] = useState(false) // cover gone; invitation in charge
  const [musicPlaying, setMusicPlaying] = useState(false)
  const invitationRef = useRef<HTMLElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const musicPath = weddingConfig.musicPath.trim()
  const target = countdownTarget(weddingConfig.date, weddingConfig.timezone)
  const couple = `${weddingConfig.brideName} & ${weddingConfig.groomName}`
  const knownDate = parseDate(weddingConfig.date) ? formatDate(weddingConfig.date) : ''
  const welcome = weddingConfig.welcomeMessage.trim()

  useSmoothScroll(revealed)
  useInvitationMotion(invitationRef, revealed)

  useEffect(() => {
    if (revealed) invitationRef.current?.focus({ preventScroll: true })
  }, [revealed])

  function playMusic() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.error) audio.load()
    void audio.play().catch(() => setMusicPlaying(false))
  }

  return (
    <MotionConfig reducedMotion="user">
      {musicPath && (
        <audio
          ref={audioRef}
          src={musicPath}
          preload="none"
          onPlay={() => setMusicPlaying(true)}
          onPause={() => setMusicPlaying(false)}
          onEnded={() => setMusicPlaying(false)}
          onError={() => setMusicPlaying(false)}
        />
      )}
      <AnimatePresence>
        {!revealed && (
          <EnvelopeCover onStart={playMusic} onOpen={() => setOpened(true)} onRevealed={() => setRevealed(true)} />
        )}
      </AnimatePresence>
      {opened && <main
        ref={invitationRef}
        tabIndex={-1}
        className="invitation"
        aria-label="Wedding invitation"
      >
        <div className="scroll-progress" aria-hidden="true" />
        <header className="hero">
          <div className="hero__monogram" aria-hidden="true">
            <span>{initial(weddingConfig.brideName)}<i>&amp;</i>{initial(weddingConfig.groomName)}</span>
          </div>
          <p className="hero__date">{formatDate(weddingConfig.date)}</p>
          <h2>
            <span>{weddingConfig.brideName}</span>
            <em>&amp;</em>
            <span>{weddingConfig.groomName}</span>
          </h2>
          <p className="hero__invitation">
            Together with our families, we invite you to celebrate our wedding.
          </p>
          <div className="hero__flourish" aria-hidden="true"><span /></div>
        </header>

        <section className="portrait-section" aria-label="Couple portrait">
          <Portrait />
        </section>

        <Marquee
          primary={[couple, 'Save the date', ...(knownDate ? [knownDate] : []), 'With love']}
          secondary={[0, 1, 2].flatMap(() => ['Ceremony', 'Reception', 'Celebration', 'Together'])}
        />

        {welcome && (
          <section className="welcome" aria-label="A note from the couple">
            <p data-scrub-words>{welcome}</p>
          </section>
        )}

        {target !== null && <Countdown target={target} />}

        <section className="details-section" aria-labelledby="details-title">
          <div className="section-heading">
            <CalendarDays aria-hidden="true" />
            <h2 id="details-title" data-split>Wedding schedule</h2>
          </div>
          <div className="schedule-line" aria-label="Wedding date and timezone" data-reveal>
            <span>{formatDate(weddingConfig.date)}</span>
            {target !== null && <span>{weddingConfig.timezone}</span>}
          </div>
          <div className="details-grid" data-reveal="sides">
            <Detail
              icon={<Sparkles size={25} />}
              title="Ceremony"
              time={weddingConfig.ceremonyTime}
              venue={weddingConfig.ceremonyVenue}
              address={weddingConfig.ceremonyAddress}
              directionsUrl={weddingConfig.ceremonyDirectionsUrl}
            />
            <Detail
              icon={<Clock3 size={25} />}
              title="Reception"
              time={weddingConfig.receptionTime}
              venue={weddingConfig.receptionVenue}
              address={weddingConfig.receptionAddress}
              directionsUrl={weddingConfig.receptionDirectionsUrl}
            />
          </div>
        </section>

        <section className="attire-section" aria-labelledby="attire-title">
          <svg className="attire-section__trace" aria-hidden="true">
            <rect data-draw pathLength={1} x="0" y="0" width="100%" height="100%" />
          </svg>
          <Shirt aria-hidden="true" />
          <div>
            <h2 id="attire-title" data-split>Dress code</h2>
            <p data-reveal>{display(weddingConfig.attire)}</p>
          </div>
        </section>

        <section className="rsvp-section" aria-labelledby="rsvp-title">
          <GoldDust className="rsvp-section__dust" />
          <div className="rsvp-section__ornament" aria-hidden="true" />
          <h2 id="rsvp-title" data-split="chars">RSVP</h2>
          <p data-reveal>{weddingConfig.rsvpUrl.trim() ? 'Please let us know if you can join us.' : tba}</p>
          {weddingConfig.rsvpUrl.trim() && (
            <a
              className="button button--burgundy"
              href={weddingConfig.rsvpUrl.trim()}
              target="_blank"
              rel="noreferrer"
              data-magnetic="0.35"
              data-cursor="Reply"
            >
              RSVP
            </a>
          )}
        </section>

        <footer data-reveal="stagger">
          <MapPin size={18} aria-hidden="true" />
          <p>With love, {weddingConfig.brideName} &amp; {weddingConfig.groomName}</p>
        </footer>
      </main>}
      {revealed && musicPath && (
        <button
          className={`music-control${musicPlaying ? ' is-playing' : ''}`}
          type="button"
          data-magnetic="0.4"
          aria-label={musicPlaying ? 'Pause music' : 'Play music'}
          onClick={() => musicPlaying ? audioRef.current?.pause() : playMusic()}
        >
          {musicPlaying ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
        </button>
      )}
      <Cursor />
    </MotionConfig>
  )
}

export default App
