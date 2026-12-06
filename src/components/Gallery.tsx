import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { weddingConfig } from '../weddingConfig'
import { Section } from './Sections'

const ARTWORK = '/assets/botanical-placeholder.png'

// Until photos are added, each frame shows a different detail of the botanical artwork.
const ARTWORK_DETAILS = [
  // Positions centre each detail in a 4:5 frame at the given zoom (background-size, % of width).
  { position: '70% 0%', zoom: 230, alt: 'A wine-red hellebore on a sprig of olive leaves' },
  { position: '6% 39%', zoom: 220, alt: 'A deep burgundy ranunculus in bloom' },
  { position: '0% 66%', zoom: 230, alt: 'A hellebore with golden stamens' },
  { position: '3% 100%', zoom: 190, alt: 'Burgundy ranunculus with ivory blossoms' },
  { position: '63% 100%', zoom: 260, alt: 'Ivory blossoms among olive leaves' },
  { position: '34% 5%', zoom: 260, alt: 'A nodding hellebore' },
]

type Slide = { src: string; alt: string; position?: string; zoom?: number }
const pad = (n: number) => String(n).padStart(2, '0')

/** A swipeable strip of portraits that snaps frame by frame, with arrows and a progress line. */
export function Gallery() {
  const photos = weddingConfig.gallery.filter(photo => photo.src.trim())
  const slides: Slide[] = photos.length ? photos : ARTWORK_DETAILS.map(detail => ({ src: ARTWORK, ...detail }))
  const total = slides.length
  const stripRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  const step = () => {
    const strip = stripRef.current
    const first = strip?.firstElementChild as HTMLElement | null
    if (!strip || !first) return 0
    return first.offsetWidth + parseFloat(getComputedStyle(strip).columnGap || '0')
  }

  const go = (index: number) => {
    const target = Math.max(0, Math.min(total - 1, index))
    setActive(target)
    stripRef.current?.scrollTo?.({ left: target * step(), behavior: 'smooth' })
  }

  const handleScroll = () => {
    const width = step()
    if (width) setActive(Math.round(stripRef.current!.scrollLeft / width))
  }

  return (
    <Section id="gallery" eyebrow="Moments" title="Our Gallery" className="gallery">
      <div
        ref={stripRef}
        className="strip"
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label="Photos"
        onScroll={handleScroll}
        onKeyDown={event => {
          if (event.key === 'ArrowRight') { event.preventDefault(); go(active + 1) }
          if (event.key === 'ArrowLeft') { event.preventDefault(); go(active - 1) }
        }}
        data-reveal
      >
        {slides.map((slide, index) => (
          <figure key={index} className="strip__item" aria-roledescription="slide" aria-label={`${index + 1} of ${total}`}>
            {slide.zoom !== undefined ? (
              <div
                className="strip__art"
                role="img"
                aria-label={slide.alt}
                style={{ backgroundImage: `url(${slide.src})`, backgroundPosition: slide.position, backgroundSize: `${slide.zoom}%` }}
              />
            ) : (
              <img src={slide.src} alt={slide.alt} loading="lazy" draggable={false} />
            )}
          </figure>
        ))}
      </div>
      <div className="strip__controls">
        <button type="button" aria-label="Previous photo" onClick={() => go(active - 1)} disabled={active === 0}>
          <ArrowLeft size={16} strokeWidth={1.25} aria-hidden="true" />
        </button>
        <p className="strip__count" aria-live="polite">
          <span>{pad(active + 1)}</span> / {pad(total)}
        </p>
        <span className="strip__bar" aria-hidden="true"><i style={{ transform: `scaleX(${(active + 1) / total})` }} /></span>
        <button type="button" aria-label="Next photo" onClick={() => go(active + 1)} disabled={active === total - 1}>
          <ArrowRight size={16} strokeWidth={1.25} aria-hidden="true" />
        </button>
      </div>
      {!photos.length && <p className="muted gallery__note">Our photographs are coming soon.</p>}
    </Section>
  )
}
