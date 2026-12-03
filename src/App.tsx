import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { CalendarDays, Clock3, MapPin, Navigation, Pause, Play, Shirt, Sparkles } from 'lucide-react'
import { weddingConfig } from './weddingConfig'

const PLACEHOLDER = '/assets/botanical-placeholder.png'
const tba = 'To be announced'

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
    <section className="countdown" aria-label="Wedding countdown">
      {units.map(([label, value]) => (
        <div className="countdown__unit" key={label}>
          <span>{String(value).padStart(2, '0')}</span>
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
      <div className="portrait-frame">
        <img
          src={src}
          alt={alt}
          className="portrait-image"
          style={{
            objectPosition: hasPhoto
              ? `${weddingConfig.photoFocalPoint.x}% ${weddingConfig.photoFocalPoint.y}%`
              : '50% 50%',
          }}
          onError={() => setFailed(true)}
        />
      </div>
      <figcaption>{hasPhoto ? 'The soon-to-be newlyweds' : 'Our portrait is coming soon'}</figcaption>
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

function EnvelopeCover({ onStart, onOpen }: { onStart: () => void; onOpen: () => void }) {
  const reduceMotion = useReducedMotion()
  const [isOpening, setIsOpening] = useState(false)

  const handleOpen = () => {
    onStart()
    if (reduceMotion) {
      onOpen()
      return
    }
    setIsOpening(true)
  }

  return (
    <motion.section
      className="cover"
      aria-labelledby="cover-title"
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: '-8%' }}
      transition={{ duration: reduceMotion ? 0.15 : 0.65, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="cover__botanical" aria-hidden="true" />
      <div className="cover__content">
        <p className="cover__note">A wedding invitation</p>
        <h1 id="cover-title">
          <span>{weddingConfig.brideName}</span>
          <em>&amp;</em>
          <span>{weddingConfig.groomName}</span>
        </h1>
        <div className="envelope-scene">
          <div className="envelope" aria-hidden="true">
            <div className="envelope__back" />
            <motion.div
              className="envelope-card"
              initial={false}
              animate={{ y: isOpening ? '-80%' : '0%' }}
              transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              onAnimationComplete={() => { if (isOpening) onOpen() }}
            >
              <span>{initial(weddingConfig.brideName)}</span><i>&amp;</i><span>{initial(weddingConfig.groomName)}</span>
            </motion.div>
            <motion.div
              className="envelope__flap"
              animate={{ rotateX: isOpening ? 180 : 0 }}
              transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
            />
            <div className="envelope__front" />
            <motion.div className="wax-seal" animate={{ opacity: isOpening ? 0 : 1 }} transition={{ duration: 0.23 }}>
              <span>{initial(weddingConfig.brideName)}</span>
            </motion.div>
          </div>
          <button
            className="envelope-hit-area"
            type="button"
            aria-label="Open sealed envelope"
            tabIndex={-1}
            onClick={handleOpen}
            disabled={isOpening}
          />
        </div>
        <button className="button button--light" type="button" onClick={handleOpen} disabled={isOpening}>
          <span>{isOpening ? 'Opening…' : 'Open Invitation'}</span>
        </button>
      </div>
    </motion.section>
  )
}

function App() {
  const [opened, setOpened] = useState(false)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const reduceMotion = useReducedMotion()
  const invitationRef = useRef<HTMLElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const musicPath = weddingConfig.musicPath.trim()
  const target = countdownTarget(weddingConfig.date, weddingConfig.timezone)

  function playMusic() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.error) audio.load()
    void audio.play().catch(() => setMusicPlaying(false))
  }

  return (
    <>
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
        {!opened && <EnvelopeCover onStart={playMusic} onOpen={() => setOpened(true)} />}
      </AnimatePresence>
      {opened && <motion.main
        ref={invitationRef}
        tabIndex={-1}
        className="invitation"
        aria-label="Wedding invitation"
        initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0.15 : 0.65 }}
        onAnimationComplete={() => invitationRef.current?.focus({ preventScroll: true })}
      >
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

        {target !== null && <Countdown target={target} />}

        <section className="details-section" aria-labelledby="details-title">
          <div className="section-heading">
            <CalendarDays aria-hidden="true" />
            <h2 id="details-title">Wedding schedule</h2>
          </div>
          <div className="schedule-line" aria-label="Wedding date and timezone">
            <span>{formatDate(weddingConfig.date)}</span>
            {target !== null && <span>{weddingConfig.timezone}</span>}
          </div>
          <div className="details-grid">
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
          <Shirt aria-hidden="true" />
          <div>
            <h2 id="attire-title">Dress code</h2>
            <p>{display(weddingConfig.attire)}</p>
          </div>
        </section>

        <section className="rsvp-section" aria-labelledby="rsvp-title">
          <div className="rsvp-section__ornament" aria-hidden="true" />
          <h2 id="rsvp-title">RSVP</h2>
          <p>{weddingConfig.rsvpUrl.trim() ? 'Please let us know if you can join us.' : tba}</p>
          {weddingConfig.rsvpUrl.trim() && (
            <a className="button button--burgundy" href={weddingConfig.rsvpUrl.trim()} target="_blank" rel="noreferrer">
              RSVP
            </a>
          )}
        </section>

        <footer>
          <MapPin size={18} aria-hidden="true" />
          <p>With love, {weddingConfig.brideName} &amp; {weddingConfig.groomName}</p>
        </footer>
      </motion.main>}
      {opened && musicPath && (
        <button
          className="music-control"
          type="button"
          aria-label={musicPlaying ? 'Pause music' : 'Play music'}
          onClick={() => musicPlaying ? audioRef.current?.pause() : playMusic()}
        >
          {musicPlaying ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
        </button>
      )}
    </>
  )
}

export default App
