import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Section } from './Sections'

export type Wish = { id: string; name: string; message: string; at: number }

const ENDPOINT = '/api/wishes'
const REFRESH_MS = 15_000

const when = (at: number) => new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric' }).format(at)

const isWish = (value: unknown): value is Wish => {
  const wish = value as Wish | null
  return Boolean(wish && typeof wish.id === 'string' && typeof wish.name === 'string' && typeof wish.message === 'string' && typeof wish.at === 'number')
}

/** Newest first, one entry per id. */
const merge = (...lists: Wish[][]) => {
  const byId = new Map<string, Wish>()
  lists.flat().forEach(wish => byId.set(wish.id, wish))
  return [...byId.values()].sort((a, b) => b.at - a.at)
}

/**
 * Guests leave a name and a wish that every visitor sees. Wishes are stored by the
 * /api/wishes function and the list refreshes while the page is open.
 */
export function Guestbook() {
  const [wishes, setWishes] = useState<Wish[]>([])
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('') // honeypot, hidden from people
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle')
  const [error, setError] = useState('')
  // Wishes sent from this page, kept until the shared list (cached a few seconds) includes them.
  const sent = useRef<Wish[]>([])

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(ENDPOINT, { headers: { Accept: 'application/json' } })
      if (!response.ok) return
      const data = await response.json()
      const shared = Array.isArray(data?.wishes) ? data.wishes.filter(isWish) : []
      const ids = new Set(shared.map((wish: Wish) => wish.id))
      sent.current = sent.current.filter(wish => !ids.has(wish.id))
      setWishes(merge(shared, sent.current))
    } catch {
      // Offline or the guestbook isn't connected: keep what is already shown.
    }
  }, [])

  useEffect(() => {
    refresh()
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') refresh()
    }, REFRESH_MS)
    const onVisible = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refresh])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !message.trim() || status === 'sending') return
    setStatus('sending')
    setError('')
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, message, website }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !isWish(data?.wish)) throw new Error(data?.error ?? 'Your wish could not be sent. Please try again.')
      sent.current = [...sent.current, data.wish]
      setWishes(current => merge(current, [data.wish]))
      setMessage('')
      setStatus('idle')
    } catch (problem) {
      setError(problem instanceof Error && problem.message !== 'Failed to fetch' ? problem.message : 'Your wish could not be sent. Please try again.')
      setStatus('error')
    }
  }

  return (
    <Section id="guestbook" eyebrow="Guestbook" title="Leave Your Wishes">
      <form className="reply-card" onSubmit={submit} data-reveal>
        <div className="field">
          <input id="wish-name" value={name} onChange={event => setName(event.target.value)} placeholder=" " maxLength={60} required autoComplete="name" />
          <label htmlFor="wish-name">Your name</label>
        </div>
        <div className="field">
          <textarea id="wish-message" value={message} onChange={event => setMessage(event.target.value)} placeholder=" " maxLength={400} rows={3} required />
          <label htmlFor="wish-message">Your wishes</label>
        </div>
        <div className="field--trap" aria-hidden="true">
          <label htmlFor="wish-website">Website</label>
          <input id="wish-website" value={website} onChange={event => setWebsite(event.target.value)} tabIndex={-1} autoComplete="off" />
        </div>
        <button className="btn btn--primary" type="submit" data-magnetic="0.2" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send wishes'}
        </button>
        <p className="reply-card__status" role="status">{status === 'error' ? error : ''}</p>
      </form>

      <ul className="wishes" aria-label="Wishes">
        <AnimatePresence initial={false}>
          {wishes.map(wish => (
            <motion.li
              key={wish.id}
              layout
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <blockquote>
                <p>{wish.message}</p>
                <footer><strong>{wish.name}</strong> <time dateTime={new Date(wish.at).toISOString()}>{when(wish.at)}</time></footer>
              </blockquote>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!wishes.length && <p className="muted wishes__empty">Be the first to leave a note for the couple.</p>}
    </Section>
  )
}
