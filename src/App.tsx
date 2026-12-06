import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { Play } from 'lucide-react'
import { weddingConfig } from './weddingConfig'
import { Cover } from './components/Cover'
import { Hero } from './components/Hero'
import { Gallery } from './components/Gallery'
import { Guestbook } from './components/Guestbook'
import { initial } from './components/Ornaments'
import { Attire, CalendarSection, Events, Footer, Gifts, Intro, Rsvp, Schedule } from './components/Sections'
import { Cursor } from './motion/Cursor'
import { useInvitationMotion } from './motion/useInvitationMotion'
import { useSmoothScroll } from './motion/useSmoothScroll'

function App() {
  const [opened, setOpened] = useState(false) // invitation mounted (still under the cover)
  const [revealed, setRevealed] = useState(false) // cover gone; invitation in charge
  const [musicPlaying, setMusicPlaying] = useState(false)
  const invitationRef = useRef<HTMLElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const musicPath = weddingConfig.musicPath.trim()
  const { brideName, groomName } = weddingConfig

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
          loop
          onPlay={() => setMusicPlaying(true)}
          onPause={() => setMusicPlaying(false)}
          onEnded={() => setMusicPlaying(false)}
          onError={() => setMusicPlaying(false)}
        />
      )}
      <AnimatePresence>
        {!revealed && <Cover onStart={playMusic} onOpen={() => setOpened(true)} onRevealed={() => setRevealed(true)} />}
      </AnimatePresence>
      {opened && (
        <main ref={invitationRef} tabIndex={-1} className="invitation" aria-label="Wedding invitation">
          <Hero />
          <div className="content">
            <nav className="topbar" aria-label="Invitation">
              <a className="topbar__mark" href="#top" onClick={event => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }} aria-label="Back to top">
                {initial(brideName)}<i>&amp;</i>{initial(groomName)}
              </a>
              <a className="topbar__link" href="#rsvp">RSVP</a>
              <span className="topbar__progress" aria-hidden="true" />
            </nav>
            <Intro />
            <Events />
            <Schedule />
            <Gallery />
            <CalendarSection />
            <Attire />
            <Rsvp />
            <Guestbook />
            <Gifts />
            <Footer />
          </div>
        </main>
      )}
      {revealed && musicPath && (
        <button
          className={`music${musicPlaying ? ' is-playing' : ''}`}
          type="button"
          aria-label={musicPlaying ? 'Pause music' : 'Play music'}
          onClick={() => (musicPlaying ? audioRef.current?.pause() : playMusic())}
        >
          {musicPlaying
            ? <span className="music__bars" aria-hidden="true"><i /><i /><i /></span>
            : <Play size={14} strokeWidth={1.5} aria-hidden="true" />}
        </button>
      )}
      <Cursor />
    </MotionConfig>
  )
}

export default App
