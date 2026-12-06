import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { weddingConfig } from '../weddingConfig'
import { dateInWords, formatDate, googleCalendarUrl, icsUrl, monthGrid, parseDate, timeInWords, weddingInstant } from '../lib/dates'
import { GoldDust } from '../motion/GoldDust'
import { Crest, Floral, Rule, WaxSeal } from './Ornaments'

export const TBA = 'To be announced'
const display = (value: string) => value.trim() || TBA

type SectionProps = { id: string; eyebrow: string; title: string; tone?: 'paper' | 'wine'; className?: string; children: ReactNode }

/** Every section opens the same way: a small label, a light serif title and a hairline ornament. */
export function Section({ id, eyebrow, title, tone = 'paper', className = '', children }: SectionProps) {
  return (
    <section id={id} className={`section section--${tone} ${className}`} aria-labelledby={`${id}-title`}>
      <header className="section__head">
        <p className="eyebrow" data-reveal>{eyebrow}</p>
        <h2 id={`${id}-title`} data-split>{title}</h2>
        <Rule />
      </header>
      {children}
    </section>
  )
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
          {/* Keyed by value so each change eases the new number in. */}
          <span className="countdown__value"><span key={value}>{String(value).padStart(2, '0')}</span></span>
          <small>{label}</small>
        </div>
      ))}
    </section>
  )
}

/** The invitation itself, in the wording of engraved stationery. */
export function Intro() {
  const c = weddingConfig
  const words = dateInWords(c.date)
  const time = timeInWords(c.ceremonyTime)
  const target = weddingInstant(c.date, c.timezone, c.ceremonyTime)
  return (
    <section className="intro" aria-label="Invitation">
      <div className="intro__floral" data-floral="left"><Floral kind="bouquet" /></div>
      <div className="intro__body">
        {c.hostLine.trim() && <p className="intro__host" data-reveal>{c.hostLine.trim()}</p>}
        <p className="intro__names" data-reveal="stagger">
          <span>{c.brideName}</span>
          <em>&amp;</em>
          <span>{c.groomName}</span>
        </p>
        {c.invitationWording.trim() && <p className="intro__wording" data-reveal>{c.invitationWording.trim()}</p>}
        <Rule />
        {words ? (
          <div className="intro__when" data-reveal="stagger">
            <p>{words.day}</p>
            <p>{words.year}</p>
            {time && <p>at {time}</p>}
          </div>
        ) : <p className="intro__when" data-reveal>Date {TBA.toLowerCase()}</p>}
        <p className="intro__where" data-reveal>
          {display(c.ceremonyVenue)}
          {c.location.trim() && <><br /><span>{c.location.trim()}</span></>}
        </p>
      </div>
      {target !== null && <Countdown target={target} />}
    </section>
  )
}

function EventCard({ label, time, venue, address, directions }: { label: string; time: string; venue: string; address: string; directions: string }) {
  return (
    <article className="event-card" data-reveal>
      <p className="eyebrow">{label}</p>
      <p className="event-card__time">{display(time)}</p>
      <h3>{display(venue)}</h3>
      {address.trim() && <p className="event-card__address">{address.trim()}</p>}
      {directions.trim() && (
        <a className="link" href={directions.trim()} target="_blank" rel="noreferrer" aria-label={`Get directions to the ${label.toLowerCase()}`}>
          Directions <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
        </a>
      )}
    </article>
  )
}

export function Events() {
  const c = weddingConfig
  return (
    <Section id="celebration" eyebrow="The celebration" title="Ceremony & Reception">
      <div className="events">
        <EventCard label="Ceremony" time={c.ceremonyTime} venue={c.ceremonyVenue} address={c.ceremonyAddress} directions={c.ceremonyDirectionsUrl} />
        <EventCard label="Reception" time={c.receptionTime} venue={c.receptionVenue} address={c.receptionAddress} directions={c.receptionDirectionsUrl} />
      </div>
    </Section>
  )
}

export function Schedule() {
  const { schedule } = weddingConfig
  if (!schedule.length) return null
  return (
    <Section id="schedule" eyebrow="The day" title="Order of Events" tone="wine">
      <ol className="order" data-order>
        {schedule.map(item => (
          <li key={`${item.time}-${item.event}`}>
            <time>{item.time}</time>
            <span>{item.event}</span>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export function CalendarSection() {
  const c = weddingConfig
  const grid = monthGrid(c.date)
  const start = weddingInstant(c.date, c.timezone, c.ceremonyTime)
  if (!grid) return null
  const event = start === null ? null : {
    title: `Wedding of ${c.brideName} & ${c.groomName}`,
    start,
    hours: 9,
    location: [c.ceremonyVenue, c.ceremonyAddress].filter(Boolean).join(', '),
    details: `Ceremony at ${display(c.ceremonyVenue)}, followed by the reception at ${display(c.receptionVenue)}.`,
  }
  return (
    <Section id="calendar" eyebrow="Save the date" title="Mark Your Calendar">
      <div className="calendar" data-reveal>
        <p className="calendar__title">{grid.title}</p>
        <table>
          <caption className="sr-only">{grid.title}, wedding day marked</caption>
          <thead>
            <tr>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => <th key={index} scope="col">{day}</th>)}</tr>
          </thead>
          <tbody>
            {grid.weeks.map((week, row) => (
              <tr key={row}>
                {week.map((day, column) => (
                  <td key={column} aria-current={day === grid.selected ? 'date' : undefined}>
                    {day === grid.selected ? <span className="calendar__day">{day}</span> : day}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {event && (
        <div className="calendar-links" data-reveal>
          <a className="btn btn--ghost" href={googleCalendarUrl(event)} target="_blank" rel="noreferrer">Google Calendar</a>
          <a className="btn btn--ghost" href={icsUrl(event)} download="wedding.ics">Apple · Outlook</a>
        </div>
      )}
    </Section>
  )
}

export function Attire() {
  const { attire, attireNote, attireColors } = weddingConfig
  return (
    <Section id="attire" eyebrow="Attire" title="Dress Code">
      <p className="lead" data-reveal>{display(attire)}</p>
      {attireNote.trim() && attireColors.length > 0 && <p className="muted" data-reveal>{attireNote.trim()}</p>}
      {attireColors.length > 0 && (
        <ul className="chips" aria-label="Suggested colours" data-reveal="stagger">
          {attireColors.map(swatch => (
            <li key={swatch.name}>
              <span style={{ background: swatch.color }} aria-hidden="true" />
              <small>{swatch.name}</small>
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}

export function Rsvp() {
  const { rsvpUrl, rsvpBy } = weddingConfig
  const by = parseDate(rsvpBy) ? formatDate(rsvpBy, { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  return (
    <Section id="rsvp" eyebrow="Kindly reply" title="RSVP" className="rsvp">
      <div className="rsvp__floral" data-floral="right"><Floral kind="bouquet" flip="x" /></div>
      <p className="lead" data-reveal>We would be honoured to celebrate with you.</p>
      {by && <p className="muted" data-reveal>Kindly respond on or before <em>{by}</em>.</p>}
      {rsvpUrl.trim() ? (
        <a className="btn btn--primary" href={rsvpUrl.trim()} target="_blank" rel="noreferrer" data-magnetic="0.25" data-cursor="Reply" data-reveal>
          Confirm attendance
        </a>
      ) : <p className="rsvp__soon" data-reveal>Our online reply card opens soon.</p>}
    </Section>
  )
}

/** A sealed note: breaking the seal unfolds the message. */
export function Gifts() {
  const [open, setOpen] = useState(false)
  const message = weddingConfig.giftMessage.trim()
  if (!message) return null
  return (
    <Section id="gifts" eyebrow="Gifts" title="With Gratitude">
      <div className={`note${open ? ' is-open' : ''}`} data-reveal>
        <button
          className="note__seal"
          type="button"
          aria-expanded={open}
          aria-controls="gift-message"
          aria-label={open ? 'Note opened' : 'Break the seal to read the note'}
          data-cursor={open ? undefined : 'Open'}
          onClick={() => setOpen(true)}
          disabled={open}
        >
          <motion.span
            animate={open ? { scale: [1, 1.12, 0.6], opacity: [1, 1, 0], rotate: [0, -8, 14] } : { scale: 1, opacity: 1, rotate: 0 }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
          >
            <WaxSeal />
          </motion.span>
        </button>
        {!open && <p className="note__hint">Break the seal</p>}
        <div id="gift-message">
          <AnimatePresence>
            {open && (
              <motion.div
                className="note__body"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                transition={{ height: { duration: 0.9, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.8, delay: 0.3 } }}
              >
                <p>{message}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Section>
  )
}

export function Footer() {
  const { brideName, groomName, date, location } = weddingConfig
  const [year, month, day] = date.split('-')
  return (
    <footer className="footer">
      <GoldDust className="footer__dust" />
      <div className="footer__inner" data-reveal="stagger">
        <Crest className="footer__crest" />
        <p className="footer__names">{brideName} <em>&amp;</em> {groomName}</p>
        {parseDate(date) && <p className="footer__date">{day} · {month} · {year}</p>}
        {location.trim() && <p className="footer__place">{location.trim()}</p>}
        <p className="footer__thanks">We can't wait to celebrate with you.</p>
      </div>
    </footer>
  )
}
