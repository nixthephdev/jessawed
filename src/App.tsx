import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { Pause, Play } from 'lucide-react'
import { weddingConfig } from './weddingConfig'
import { formatDate } from './lib/dates'
import { Cover } from './components/Cover'
import { Hero, initial } from './components/Hero'
import { Gallery } from './components/Gallery'
import { CeremonyCard, DressCode, ReceptionCard, Schedule, Venue } from './components/Sections'
import { Guestbook } from './components/Guestbook'
import { GiftBox } from './components/GiftBox'
import { ChurchSketch, HeartIcon } from './components/Ornaments'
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
  const { brideName, groomName, date } = weddingConfig
  const footerDate = formatDate(date, { month: 'long', day: 'numeric', year: 'numeric' })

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
          <div className="scroll-progress" aria-hidden="true" />
          <div className="sheet">
            <Hero />
            <CeremonyCard />
            <Gallery />
            <ReceptionCard />
            <Venue />
            <DressCode />
            <Schedule />
            <Guestbook />
            <GiftBox />
            <footer className="footer">
              <ChurchSketch className="footer__sketch" />
              <span className="footer__monogram" aria-hidden="true">
                {initial(brideName)}<i>&amp;</i>{initial(groomName)}
              </span>
              <p>With love, {brideName} &amp; {groomName}</p>
              {footerDate && <p className="footer__date">{footerDate}</p>}
              <HeartIcon className="footer__heart" />
            </footer>
          </div>
        </main>
      )}
      {revealed && musicPath && (
        <button
          className={`music-control${musicPlaying ? ' is-playing' : ''}`}
          type="button"
          data-magnetic="0.4"
          aria-label={musicPlaying ? 'Pause music' : 'Play music'}
          onClick={() => (musicPlaying ? audioRef.current?.pause() : playMusic())}
        >
          {musicPlaying ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
        </button>
      )}
      <Cursor />
    </MotionConfig>
  )
}

export default App
