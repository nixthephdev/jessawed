/**
 * Guestbook API, served by Vercel at /api/wishes.
 *   GET  → the latest wishes, newest first
 *   POST → { name, message } adds a wish and returns it
 *
 * Wishes live in a Redis list on Upstash (Vercel Marketplace). The integration sets
 * KV_REST_API_URL / KV_REST_API_TOKEN; UPSTASH_REDIS_REST_* names work too.
 */

type Wish = { id: string; name: string; message: string; at: number }

const KEY = 'guestbook:wishes'
const KEEP = 500 // wishes stored
const SHOW = 200 // wishes returned
const PER_MINUTE = 5 // posts allowed from one address per minute

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN

/** Runs Redis commands in one round trip through Upstash's REST pipeline. */
async function redis(...commands: (string | number)[][]): Promise<unknown[]> {
  const response = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  })
  if (!response.ok) throw new Error(`Redis responded ${response.status}`)
  const results = (await response.json()) as { result?: unknown; error?: string }[]
  const failed = results.find(result => result.error)
  if (failed) throw new Error(failed.error)
  return results.map(result => result.result)
}

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } })

/** Collapses whitespace, drops control characters and trims to a length. */
const clean = (value: unknown, max: number) =>
  typeof value === 'string'
    ? value.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max)
    : ''

const parse = (raw: unknown): Wish | null => {
  try {
    const wish = typeof raw === 'string' ? JSON.parse(raw) : null
    return wish && typeof wish.name === 'string' && typeof wish.message === 'string' ? wish : null
  } catch {
    return null
  }
}

export async function GET() {
  if (!url || !token) return json({ error: 'The guestbook is not connected yet.' }, 503)
  try {
    const [list] = await redis(['LRANGE', KEY, 0, SHOW - 1])
    const wishes = (list as unknown[]).map(parse).filter(Boolean)
    // A few seconds at the edge keeps polling cheap; new posts are added on the page right away.
    return json({ wishes }, 200, { 'Cache-Control': 'public, s-maxage=5, stale-while-revalidate=10' })
  } catch {
    return json({ error: 'Wishes could not be loaded.' }, 502)
  }
}

export async function POST(request: Request) {
  if (!url || !token) return json({ error: 'The guestbook is not connected yet.' }, 503)

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Send a name and a wish.' }, 400)
  }

  const name = clean(body.name, 60)
  const message = clean(body.message, 400)
  if (!name || !message) return json({ error: 'Please write your name and your wish.' }, 400)

  const wish: Wish = { id: crypto.randomUUID(), name, message, at: Date.now() }

  // A hidden field that people never fill in; bots that do get a polite, fake success.
  if (clean(body.website, 200)) return json({ wish }, 201)

  const address = (request.headers.get('x-forwarded-for') ?? request.headers.get('x-real-ip') ?? 'unknown').split(',')[0].trim()
  const limitKey = `guestbook:rate:${address}`

  try {
    const [count] = await redis(['INCR', limitKey], ['EXPIRE', limitKey, 60, 'NX'])
    if (Number(count) > PER_MINUTE) return json({ error: 'That was a lot of wishes at once. Please wait a minute.' }, 429)
    await redis(['LPUSH', KEY, JSON.stringify(wish)], ['LTRIM', KEY, 0, KEEP - 1])
    return json({ wish }, 201)
  } catch {
    return json({ error: 'Your wish could not be sent. Please try again.' }, 502)
  }
}
