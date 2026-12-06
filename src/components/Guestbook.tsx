import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Floral } from './Ornaments'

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

const when = (at: number) =>
  new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(at)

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
    setWishes(current => [{ id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, name: name.trim(), message: message.trim(), at: Date.now() }, ...current])
    setMessage('')
  }

  return (
    <section className="guestbook" aria-labelledby="guestbook-title">
      <div className="guestbook__floral" data-sway="left"><Floral kind="bouquet" /></div>
      <form className="guestbook__card" onSubmit={submit} data-reveal>
        <h2 id="guestbook-title" className="section-title">Guestbook</h2>
        <label className="sr-only" htmlFor="wish-name">Your name</label>
        <input id="wish-name" value={name} onChange={event => setName(event.target.value)} placeholder="Enter your name*" maxLength={60} required autoComplete="name" />
        <label className="sr-only" htmlFor="wish-message">Your wishes</label>
        <textarea id="wish-message" value={message} onChange={event => setMessage(event.target.value)} placeholder="Enter your wishes*" maxLength={400} rows={4} required />
        <div className="guestbook__actions">
          <button className="pill pill--wine" type="submit" data-magnetic="0.25">Send wishes</button>
        </div>
      </form>

      <ul className="wishes" aria-label="Wishes">
        <AnimatePresence initial={false}>
          {wishes.map(wish => (
            <motion.li
              key={wish.id}
              layout
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="wishes__head">
                <strong>{wish.name}</strong>
                <time>{when(wish.at)}</time>
              </div>
              <p>{wish.message}</p>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!wishes.length && <p className="wishes__empty">Be the first to leave your wishes for the couple.</p>}
    </section>
  )
}
