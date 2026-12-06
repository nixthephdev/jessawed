import { useState } from 'react'
import { weddingConfig } from '../weddingConfig'
import { formatDate, parseDate } from '../lib/dates'
import { ChurchSketch, Floral, WaxSeal } from './Ornaments'

export const initial = (name: string) => name.replace(/^\[/, '').trim().charAt(0).toUpperCase()

/** The photo tucked into the envelope: the couple's portrait, or a monogram card until one is set. */
function EnvelopePhoto() {
  const [failed, setFailed] = useState(false)
  const path = weddingConfig.photoPath.trim()
  const { brideName, groomName, date, photoFocalPoint } = weddingConfig
  const [year, month, day] = date.split('-')
  const shortDate = parseDate(date) ? `${month} · ${day} · ${year}` : ''

  if (path && !failed) {
    return (
      <figure className="envelope__photo" data-hero="photo">
        <img
          src={path}
          alt={`${brideName} and ${groomName}`}
          style={{ objectPosition: `${photoFocalPoint.x}% ${photoFocalPoint.y}%` }}
          onError={() => setFailed(true)}
        />
      </figure>
    )
  }

  return (
    <figure className="envelope__photo envelope__photo--monogram" data-hero="photo">
      <div className="monogram-card" role="img" aria-label={`Monogram of ${brideName} and ${groomName}`}>
        <span className="monogram-card__kicker">We're getting married</span>
        <span className="monogram-card__letters">
          {initial(brideName)}<i>&amp;</i>{initial(groomName)}
        </span>
        {shortDate && <span className="monogram-card__date">{shortDate}</span>}
      </div>
    </figure>
  )
}

export function Hero() {
  const { brideName, groomName, date } = weddingConfig
  const longDate = formatDate(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

  return (
    <header className="hero">
      <ChurchSketch className="hero__sketch" />
      <p className="eyebrow" data-hero="eyebrow">Save the date</p>

      <div className="envelope" data-hero="envelope">
        <div className="envelope__flap" />
        <div className="envelope__back" />
        <EnvelopePhoto />
        <div className="envelope__flowers" data-hero="flowers">
          <Floral kind="cluster" />
        </div>
        <div className="envelope__pocket" />
        <WaxSeal className="envelope__seal" />
      </div>

      <h2 className="hero__names" aria-label={`${brideName} and ${groomName}`}>
        <span>{brideName}</span>
        <em aria-hidden="true">&amp;</em>
        <span>{groomName}</span>
      </h2>
      {longDate && <p className="hero__date">{longDate}</p>}
    </header>
  )
}
