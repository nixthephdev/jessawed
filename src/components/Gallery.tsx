import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { weddingConfig } from '../weddingConfig'
import { motionAllowed } from '../motion/gsap'

const ARTWORK = '/assets/botanical-placeholder.png'

// Until photos are added, each slide frames a different detail of the botanical artwork.
const ARTWORK_DETAILS = [
  { position: '62% 10%', zoom: 270, alt: 'A wine-red hellebore on a sprig of olive leaves' },
  { position: '22% 45%', zoom: 250, alt: 'A deep burgundy ranunculus in bloom' },
  { position: '10% 64%', zoom: 260, alt: 'A hellebore with golden stamens' },
  { position: '30% 80%', zoom: 210, alt: 'Burgundy ranunculus with ivory blossoms' },
  { position: '58% 86%', zoom: 300, alt: 'Ivory blossoms among olive leaves' },
  { position: '38% 22%', zoom: 300, alt: 'A nodding hellebore bud' },
]

type Slide = { src: string; alt: string; position?: string; zoom?: number }

/** Shortest signed distance from the active slide, wrapping around the ring. */
function offsetOf(index: number, active: number, total: number) {
  let offset = index - active
  if (offset > total / 2) offset -= total
  if (offset < -total / 2) offset += total
  return offset
}

export function Gallery() {
  const photos = weddingConfig.gallery.filter(photo => photo.src.trim())
  const slides: Slide[] = photos.length
    ? photos
    : ARTWORK_DETAILS.map(detail => ({ src: ARTWORK, ...detail }))
  const total = slides.length
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const drag = useRef<{ x: number; id: number } | null>(null)

  const go = (step: number) => setActive(current => (current + step + total) % total)

  // Drift forward on its own while in view, until a guest takes over.
  useEffect(() => {
    if (paused || total < 2 || !motionAllowed()) return
    let visible = false
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting }, { threshold: 0.4 })
    observer.observe(rootRef.current!)
    const timer = window.setInterval(() => { if (visible && !document.hidden) go(1) }, 4200)
    return () => {
      observer.disconnect()
      window.clearInterval(timer)
    }
  }, [paused, total])

  const takeOver = (step: number) => {
    setPaused(true)
    go(step)
  }

  return (
    <section
      ref={rootRef}
      className="gallery"
      aria-roledescription="carousel"
      aria-labelledby="gallery-title"
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') takeOver(-1)
        if (event.key === 'ArrowRight') takeOver(1)
      }}
    >
      <h2 id="gallery-title" className="section-title" data-split>Photo Gallery</h2>
      <div
        className="gallery__stage"
        data-reveal
        onPointerDown={event => { drag.current = { x: event.clientX, id: event.pointerId } }}
        onPointerUp={event => {
          const start = drag.current
          drag.current = null
          if (!start || start.id !== event.pointerId) return
          const distance = event.clientX - start.x
          if (Math.abs(distance) > 40) takeOver(distance < 0 ? 1 : -1)
        }}
        onPointerCancel={() => { drag.current = null }}
      >
        {slides.map((slide, index) => {
          const offset = offsetOf(index, active, total)
          const depth = Math.abs(offset)
          const isArtwork = slide.zoom !== undefined
          return (
            <figure
              key={index}
              className={`gallery__slide${offset === 0 ? ' is-active' : ''}`}
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${total}`}
              aria-hidden={offset !== 0}
              style={{
                transform: `translateX(${offset * 52}%) translateZ(${-depth * 140}px) rotateY(${offset * -38}deg)`,
                zIndex: 10 - depth,
                opacity: depth > 2 ? 0 : 1 - depth * 0.18,
                visibility: depth > 2 ? 'hidden' : undefined,
              }}
              onClick={() => { if (offset !== 0) takeOver(offset) }}
            >
              {isArtwork ? (
                <div
                  className="gallery__art"
                  role="img"
                  aria-label={slide.alt}
                  style={{ backgroundImage: `url(${slide.src})`, backgroundPosition: slide.position, backgroundSize: `${slide.zoom}%` }}
                />
              ) : (
                <img src={slide.src} alt={slide.alt} loading="lazy" draggable={false} />
              )}
            </figure>
          )
        })}
        <button className="gallery__arrow gallery__arrow--prev" type="button" aria-label="Previous photo" onClick={() => takeOver(-1)}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <button className="gallery__arrow gallery__arrow--next" type="button" aria-label="Next photo" onClick={() => takeOver(1)}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="gallery__count" aria-live="polite">
        {active + 1} / {total}
      </p>
      {!photos.length && <p className="gallery__note">Our photos are coming soon</p>}
    </section>
  )
}
