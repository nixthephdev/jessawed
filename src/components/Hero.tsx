import { useState } from 'react'
import { weddingConfig } from '../weddingConfig'
import { formatDate } from '../lib/dates'
import { GoldDust } from '../motion/GoldDust'

const ARTWORK = '/assets/botanical-placeholder.png'

/** The couple's portrait in an arched frame; the botanical painting until a photo is set. */
function ArchPortrait() {
  const [failed, setFailed] = useState(false)
  const { photoPath, brideName, groomName, photoFocalPoint } = weddingConfig
  const hasPhoto = Boolean(photoPath.trim()) && !failed
  return (
    <figure className="arch" data-hero="arch">
      <span className="arch__frame" aria-hidden="true" />
      <div className="arch__window">
        <img
          src={hasPhoto ? photoPath.trim() : ARTWORK}
          alt={hasPhoto ? `${brideName} and ${groomName}` : 'Burgundy ranunculus and hellebores painted on ivory paper'}
          style={{ objectPosition: hasPhoto ? `${photoFocalPoint.x}% ${photoFocalPoint.y}%` : '30% 50%' }}
          onError={() => setFailed(true)}
          data-hero="photo"
        />
      </div>
    </figure>
  )
}

export function Hero() {
  const { brideName, groomName, date, location } = weddingConfig
  const longDate = formatDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <header className="hero">
      <GoldDust className="hero__dust" />
      <div className="hero__inner">
        <p className="eyebrow eyebrow--light" data-hero="eyebrow">Save the date</p>
        <ArchPortrait />
        <h2 className="hero__names" aria-label={`${brideName} and ${groomName}`}>
          <span>{brideName}</span>
          <em aria-hidden="true">&amp;</em>
          <span>{groomName}</span>
        </h2>
        {longDate && <p className="hero__date" data-hero="meta">{longDate}</p>}
        {location.trim() && <p className="hero__place" data-hero="meta">{location.trim()}</p>}
      </div>
      <span className="scroll-cue" aria-hidden="true"><i /></span>
    </header>
  )
}
