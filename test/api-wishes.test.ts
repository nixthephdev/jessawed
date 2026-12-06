// Lives outside api/ so Vercel doesn't deploy it as a function.

/** An in-memory Redis that answers Upstash REST pipeline calls. */
function fakeUpstash() {
  const lists = new Map<string, string[]>()
  const counters = new Map<string, number>()
  const run = ([command, key, ...args]: (string | number)[]) => {
    const list = lists.get(String(key)) ?? []
    switch (command) {
      case 'LPUSH': lists.set(String(key), [String(args[0]), ...list]); return list.length + 1
      case 'LTRIM': lists.set(String(key), list.slice(Number(args[0]), Number(args[1]) + 1)); return 'OK'
      case 'LRANGE': return list.slice(Number(args[0]), Number(args[1]) + 1)
      case 'INCR': counters.set(String(key), (counters.get(String(key)) ?? 0) + 1); return counters.get(String(key))
      case 'EXPIRE': return 1
      default: throw new Error(`Unexpected ${command}`)
    }
  }
  return vi.fn(async (_url: string, init: RequestInit) => {
    const commands = JSON.parse(String(init.body)) as (string | number)[][]
    return Response.json(commands.map(command => ({ result: run(command) })))
  })
}

const post = (body: unknown, ip = '203.0.113.7') =>
  new Request('https://example.com/api/wishes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })

async function loadApi() {
  vi.resetModules()
  return import('../api/wishes')
}

describe('/api/wishes', () => {
  beforeEach(() => {
    vi.stubEnv('KV_REST_API_URL', 'https://redis.example.com')
    vi.stubEnv('KV_REST_API_TOKEN', 'token')
    vi.stubGlobal('fetch', fakeUpstash())
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('stores a cleaned wish and lists it newest first', async () => {
    const api = await loadApi()
    expect((await api.POST(post({ name: '  Tita   Rose ', message: 'Congratulations!' }))).status).toBe(201)
    await api.POST(post({ name: 'Tito Ben', message: 'Best wishes' }))
    const { wishes } = await (await api.GET()).json()
    expect(wishes.map((wish: { name: string }) => wish.name)).toEqual(['Tito Ben', 'Tita Rose'])
  })

  it('refuses empty wishes', async () => {
    const api = await loadApi()
    expect((await api.POST(post({ name: 'Rose', message: '   ' }))).status).toBe(400)
  })

  it('quietly drops posts that fill the hidden field', async () => {
    const api = await loadApi()
    expect((await api.POST(post({ name: 'Bot', message: 'Buy now', website: 'spam.example' }))).status).toBe(201)
    expect((await (await api.GET()).json()).wishes).toEqual([])
  })

  it('slows down floods from one address', async () => {
    const api = await loadApi()
    const statuses = []
    for (let i = 0; i < 6; i++) statuses.push((await api.POST(post({ name: 'Rose', message: `Wish ${i}` }))).status)
    expect(statuses).toEqual([201, 201, 201, 201, 201, 429])
  })

  it('reports when no database is connected', async () => {
    vi.unstubAllEnvs()
    vi.stubEnv('KV_REST_API_URL', '')
    vi.stubEnv('KV_REST_API_TOKEN', '')
    const api = await loadApi()
    expect((await api.GET()).status).toBe(503)
  })
})
