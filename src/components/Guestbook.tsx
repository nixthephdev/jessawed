import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Section } from './Sections'

type Wish = { id: string; name: string; message: string; at: number }

const STORAGE_KEY = 'wedding-guestbook'

function loadWishes(): Wish[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter(wish => wish && typeof wish.name === 'string' && typeof wish.message === 'string') : []
  } catch {
    return []
  }
}

const when = (at: number) => new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric' }).format(at)

/**
 * Guests leave a name and a wish. This static site has no server, so wishes are kept
 * in the guest's own browser; connect a form service to collect them for the couple.
 */
export function Guestbook() {
  const [wishes, setWishes] = useState<Wish[]>(loadWishes)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes))
    } catch {
      // Private browsing or full storage: the wish still shows for this visit.
    }
  }, [wishes])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !message.trim()) return
    const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
    setWishes(current => [{ id, name: name.trim(), message: message.trim(), at: Date.now() }, ...current])
    setMessage('')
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
        <button className="btn btn--primary" type="submit" data-magnetic="0.2">Send wishes</button>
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
                <footer><strong>{wish.name}</strong> <time>{when(wish.at)}</time></footer>
              </blockquote>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!wishes.length && <p className="muted wishes__empty">Be the first to leave a note for the couple.</p>}
    </Section>
  )
}
