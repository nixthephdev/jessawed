import { useEffect, useState } from 'react'
import {
  Cake, Camera, CalendarPlus, Car, Church, Download, GlassWater, Heart, Mic, Music, Navigation, UtensilsCrossed, Users,
} from 'lucide-react'
import { weddingConfig, type ScheduleIcon } from '../weddingConfig'
import { dateParts, googleCalendarUrl, icsUrl, monthGrid, weddingInstant } from '../lib/dates'
import { Floral, HeartIcon } from './Ornaments'

export const TBA = 'To be announced'
const display = (value: string) => value.trim() || TBA

/** "19 | June 2027" with the time and weekday above it. */
function DateBlock({ time }: { time: string }) {
  const parts = dateParts(weddingConfig.date)
  return (
    <div className="date-block">
      <div className="date-block__meta">
        <span>{time.trim() ? `At ${time.trim()}` : `Time ${TBA.toLowerCase()}`}</span>
        {parts && <span>{parts.weekday}</span>}
      </div>
      {parts ? (
        <div className="date-block__date">
          <span className="date-block__day">{parts.day}</span>
          <span className="date-block__month">{parts.month}<br />{parts.year}</span>
        </div>
      ) : <p className="date-block__tba">Date {TBA.toLowerCase()}</p>}
    </div>
  )
}

function EventBlock({ label, venue, address, time }: { label: string; venue: string; address: string; time: string }) {
  return (
    <div className="event-block" data-reveal>
      <h3>{label}</h3>
      <p className="event-block__venue">{display(venue)}</p>
      {address.trim() && <p className="event-block__address">{address.trim()}</p>}
      <DateBlock time={time} />
    </div>
  )
}

export function CeremonyCard() {
  const c = weddingConfig
  const parents = [c.brideParents.trim(), c.groomParents.trim()].filter(Boolean)
  return (
    <section className="card card--wine" aria-labelledby="ceremony-title">
      <div className="card__floral card__floral--right" data-sway="right"><Floral kind="bouquet" flip /></div>
      <h2 id="ceremony-title" className="card__title" data-split>Ceremony Info</h2>
      {parents.length > 0 && (
        <div className={`parents${parents.length === 2 ? ' parents--pair' : ''}`} data-reveal="stagger">
          {parents.map(name => <p key={name}>{name}</p>)}
        </div>
      )}
      {c.welcomeMessage.trim() && <p className="card__lead" data-scrub-words>{c.welcomeMessage.trim()}</p>}
      <p className="card__names" data-reveal="stagger">
        <span>{c.brideName}</span>
        <em>&amp;</em>
        <span>{c.groomName}</span>
      </p>
      <EventBlock label="Wedding Ceremony" venue={c.ceremonyVenue} address={c.ceremonyAddress} time={c.ceremonyTime} />
      <EventBlock label="Reception" venue={c.receptionVenue} address={c.receptionAddress} time={c.receptionTime} />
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
    ['Min', Math.floor((distance / 60_000) % 60)],
    ['Sec', Math.floor((distance / 1000) % 60)],
  ] as const

  return (
    <section className="countdown" aria-label="Wedding countdown">
      <h3>Countdown</h3>
      <div className="countdown__units" data-reveal="stagger">
        {units.map(([label, value]) => (
          <div className="countdown__unit" key={label}>
            {/* Keyed by value so each change rolls the new number in. */}
            <span className="countdown__value"><span key={value}>{String(value).padStart(2, '0')}</span></span>
            <small>{label}</small>
          </div>
        ))}
      </div>
    </section>
  )
}

function Calendar() {
  const grid = monthGrid(weddingConfig.date)
  if (!grid) return null
  return (
    <div className="calendar" data-reveal>
      <p className="calendar__title">{grid.title}</p>
      <table>
        <caption className="sr-only">{grid.title}, wedding day marked</caption>
        <thead>
          <tr>{['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(day => <th key={day} scope="col">{day}</th>)}</tr>
        </thead>
        <tbody>
          {grid.weeks.map((week, row) => (
            <tr key={row}>
              {week.map((day, column) => (
                <td key={column} aria-current={day === grid.selected ? 'date' : undefined}>
                  {day === grid.selected ? (
                    <span className="calendar__heart"><HeartIcon /><b>{day}</b></span>
                  ) : day}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ReceptionCard() {
  const c = weddingConfig
  const target = weddingInstant(c.date, c.timezone, c.ceremonyTime)
  const couple = `${c.brideName} & ${c.groomName}`
  const event = target === null ? null : {
    title: `Wedding of ${couple}`,
    start: target,
    hours: 9,
    location: [c.ceremonyVenue, c.ceremonyAddress].filter(Boolean).join(', '),
    details: `Ceremony at ${display(c.ceremonyVenue)}, followed by the reception at ${display(c.receptionVenue)}.`,
  }

  return (
    <section className="card card--wine" aria-labelledby="reception-title">
      <div className="card__floral card__floral--left" data-sway="left"><Floral kind="bouquet" /></div>
      <h2 id="reception-title" className="card__title" data-split>Reception Info</h2>
      <p className="card__kicker" data-reveal>The reception will take place at</p>
      <p className="event-block__venue" data-reveal>{display(c.receptionVenue)}</p>
      <div data-reveal><DateBlock time={c.receptionTime} /></div>
      <div className="card__times" data-reveal="stagger">
        <div><small>Ceremony</small><span>{display(c.ceremonyTime)}</span></div>
        <div><small>Reception</small><span>{display(c.receptionTime)}</span></div>
      </div>
      {target !== null && <Countdown target={target} />}
      <Calendar />
      {event && (
        <div className="calendar-links" data-reveal>
          <a href={googleCalendarUrl(event)} target="_blank" rel="noreferrer">
            <CalendarPlus size={15} aria-hidden="true" /> Add to Google Calendar
          </a>
          <a href={icsUrl(event)} download="wedding.ics">
            <Download size={15} aria-hidden="true" /> Apple / Outlook
          </a>
        </div>
      )}
      {c.rsvpUrl.trim() && (
        <a className="pill pill--ivory" href={c.rsvpUrl.trim()} target="_blank" rel="noreferrer" data-magnetic="0.3" data-cursor="Reply">
          Confirm attendance
        </a>
      )}
    </section>
  )
}

const mapUrl = (place: string) => `https://maps.google.com/maps?q=${encodeURIComponent(place)}&z=15&output=embed`

export function Venue() {
  const c = weddingConfig
  const venues = [
    { key: 'ceremony', label: 'Ceremony', name: c.ceremonyVenue, address: c.ceremonyAddress, directions: c.ceremonyDirectionsUrl },
    { key: 'reception', label: 'Reception', name: c.receptionVenue, address: c.receptionAddress, directions: c.receptionDirectionsUrl },
  ]
  const [selected, setSelected] = useState(1)
  const venue = venues[selected]
  const place = [venue.name, venue.address].map(part => part.trim()).filter(Boolean).join(', ')

  return (
    <section className="venue" aria-labelledby="venue-title">
      <h2 id="venue-title" className="section-title" data-split>Wedding Venue</h2>
      <div className="venue__tabs" role="group" aria-label="Choose a venue" data-reveal>
        {venues.map((option, index) => (
          <button
            key={option.key}
            type="button"
            className={index === selected ? 'is-active' : ''}
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="venue__name">{display(venue.name)}</p>
      {venue.address.trim() && <p className="venue__address">{venue.address.trim()}</p>}
      {place ? (
        <div className="venue__map" data-reveal>
          <iframe
            key={venue.key}
            title={`Map of the ${venue.label.toLowerCase()} venue`}
            src={mapUrl(place)}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      ) : <p className="venue__tba">Map {TBA.toLowerCase()}</p>}
      {venue.directions.trim() && (
        <a
          className="text-link"
          href={venue.directions.trim()}
          target="_blank"
          rel="noreferrer"
          aria-label={`Get directions to the ${venue.label.toLowerCase()}`}
        >
          <Navigation size={15} aria-hidden="true" /> Get directions
        </a>
      )}
    </section>
  )
}

export function DressCode() {
  const { attire, attireColors } = weddingConfig
  return (
    <section className="dress-code" aria-labelledby="dress-title">
      <h2 id="dress-title" className="section-title" data-split>Dress Code</h2>
      <p data-reveal>{display(attire)}</p>
      {attireColors.length > 0 && (
        <ul className="swatches" aria-label="Suggested colours" data-reveal="stagger">
          {attireColors.map(swatch => (
            <li key={swatch.name}>
              <span style={{ background: swatch.color }} aria-hidden="true" />
              <small>{swatch.name}</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

const SCHEDULE_ICONS: Record<ScheduleIcon, typeof Heart> = {
  arrival: Users,
  ceremony: Church,
  photos: Camera,
  cocktails: GlassWater,
  dinner: UtensilsCrossed,
  toasts: Mic,
  cake: Cake,
  dance: Music,
  sendoff: Car,
}

export function Schedule() {
  const { schedule } = weddingConfig
  if (!schedule.length) return null
  return (
    <section className="card card--wine schedule" aria-labelledby="schedule-title">
      <div className="card__floral card__floral--top" data-sway="top"><Floral kind="branch" /></div>
      <h2 id="schedule-title" className="card__title" data-split>Wedding Day Schedule</h2>
      <ol className="timeline" data-timeline>
        {schedule.map(item => {
          const Icon = SCHEDULE_ICONS[item.icon] ?? Heart
          return (
            <li key={`${item.time}-${item.event}`}>
              <span className="timeline__icon" aria-hidden="true"><Icon size={16} strokeWidth={1.5} /></span>
              <time>{item.time}</time>
              <span className="timeline__dot" aria-hidden="true" />
              <span className="timeline__event">{item.event}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
