import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { weddingConfig } from './weddingConfig'
import { dateInWords, ordinalWords, parseTime, timeInWords, weddingInstant, yearWords } from './lib/dates'

const defaults = structuredClone(weddingConfig)

/** A stand-in for /api/wishes that every render of the app shares, like the real server. */
let serverWishes: { id: string; name: string; message: string; at: number }[] = []
let serverDown = false
const fakeServer = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
  if (serverDown) throw new TypeError('Failed to fetch')
  if (String(input) !== '/api/wishes') return new Response('Not found', { status: 404 })
  if (init?.method === 'POST') {
    const { name, message } = JSON.parse(String(init.body))
    const wish = { id: `wish-${serverWishes.length + 1}`, name, message, at: Date.now() }
    serverWishes = [wish, ...serverWishes]
    return Response.json({ wish }, { status: 201 })
  }
  return Response.json({ wishes: serverWishes })
})

beforeEach(() => {
  weddingConfig.musicPath = ''
  serverWishes = []
  serverDown = false
  vi.stubGlobal('fetch', fakeServer)
})
afterEach(() => {
  vi.unstubAllGlobals()
  Object.assign(weddingConfig, structuredClone(defaults))
})

async function openInvitation() {
  await userEvent.click(screen.getByRole('button', { name: /open invitation/i }))
  return screen.findByRole('main', { name: /wedding invitation/i }, { timeout: 3500 })
}

function clearDetails() {
  Object.assign(weddingConfig, {
    date: '', timezone: '', location: '', ceremonyTime: '', ceremonyVenue: '', ceremonyAddress: '', ceremonyDirectionsUrl: '',
    receptionTime: '', receptionVenue: '', receptionAddress: '', receptionDirectionsUrl: '', attire: '', rsvpUrl: '', rsvpBy: '',
  })
}

const galleryCount = (text: string) => (_: string, element: Element | null) =>
  Boolean(element?.classList.contains('strip__count') && element.textContent === text)

describe('wedding invitation', () => {
  it('opens from the native button with keyboard activation', async () => {
    const user = userEvent.setup()
    render(<App />)
    const button = screen.getByRole('button', { name: /open invitation/i })
    expect(screen.queryByRole('main')).not.toBeInTheDocument()
    await user.tab()
    expect(button).toHaveFocus()
    await user.keyboard('{Enter}')
    await waitFor(() => {
      expect(screen.getByRole('main', { name: /wedding invitation/i })).toHaveFocus()
    }, { timeout: 3500 })
    expect(screen.getByRole('heading', { name: /jessa and dale/i })).toBeInTheDocument()
  })

  it('spells out the invitation like engraved stationery', async () => {
    render(<App />)
    await openInvitation()
    expect(screen.getByText('Together with their families')).toBeInTheDocument()
    expect(screen.getByText('Saturday, the nineteenth of June')).toBeInTheDocument()
    expect(screen.getByText('two thousand and twenty-seven')).toBeInTheDocument()
    expect(screen.getByText("at three o'clock in the afternoon")).toBeInTheDocument()
  })

  it('shows unconfirmed details without rendering unavailable actions', async () => {
    clearDetails()
    render(<App />)
    await openInvitation()
    expect(screen.getAllByText('To be announced').length).toBeGreaterThan(3)
    expect(screen.queryByRole('link', { name: /get directions/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /confirm attendance/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /google calendar/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: /wedding countdown/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getByText(/online reply card opens soon/i)).toBeInTheDocument()
  })

  it('frames the botanical painting in the arch until a photo is configured', async () => {
    render(<App />)
    await openInvitation()
    expect(screen.getByAltText(/burgundy ranunculus and hellebores/i)).toHaveAttribute('src', '/assets/botanical-placeholder.png')
  })

  it('shows a configured photo and falls back to the painting on error', async () => {
    weddingConfig.photoPath = '/photos/couple.jpg'
    render(<App />)
    await openInvitation()
    const photo = screen.getByAltText('Jessa and Dale')
    expect(photo).toHaveAttribute('src', '/photos/couple.jpg')
    expect(photo).toHaveStyle({ objectPosition: '50% 38%' })
    fireEvent.error(photo)
    expect(screen.getByAltText(/burgundy ranunculus and hellebores/i)).toHaveAttribute('src', '/assets/botanical-placeholder.png')
  })

  it('counts down to the ceremony in the wedding timezone and marks the calendar', async () => {
    const clock = vi.spyOn(Date, 'now')
    clock.mockReturnValue(Date.parse('2027-06-19T16:00:00Z')) // midnight on the 20th in Singapore
    try {
      Object.assign(weddingConfig, { date: '2027-06-21', timezone: 'Asia/Singapore', ceremonyTime: '3:00 PM', rsvpUrl: 'https://example.com/rsvp' })
      render(<App />)
      await openInvitation()
      expect(screen.getByRole('region', { name: /wedding countdown/i })).toHaveTextContent('01Days15Hours00Minutes00Seconds')
      const calendar = screen.getByRole('table', { name: /june 2027/i })
      expect(within(calendar).getByText('21').closest('td')).toHaveAttribute('aria-current', 'date')
      expect(screen.getByRole('link', { name: /confirm attendance/i })).toHaveAttribute('href', 'https://example.com/rsvp')
      expect(screen.getByRole('link', { name: /google calendar/i }).getAttribute('href')).toContain('dates=20270621T070000Z')
    } finally {
      clock.mockRestore()
    }
  })

  it('links directions to both venues', async () => {
    render(<App />)
    await openInvitation()
    expect(screen.getByRole('link', { name: /directions to the ceremony/i })).toHaveAttribute('href', weddingConfig.ceremonyDirectionsUrl)
    expect(screen.getByRole('link', { name: /directions to the reception/i })).toHaveAttribute('href', weddingConfig.receptionDirectionsUrl)
  })

  it('steps through the gallery', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openInvitation()
    expect(screen.getByText(galleryCount('01 / 06'))).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /previous photo/i })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /next photo/i }))
    expect(screen.getByText(galleryCount('02 / 06'))).toBeInTheDocument()
  })

  it('sends a guestbook wish that other visitors see', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)
    await openInvitation()
    await user.type(screen.getByLabelText('Your name'), 'Tita Rose')
    await user.type(screen.getByLabelText('Your wishes'), 'Congratulations to you both!')
    await user.click(screen.getByRole('button', { name: /send wishes/i }))
    expect(await within(screen.getByRole('list', { name: /wishes/i })).findByText('Tita Rose')).toBeInTheDocument()
    expect(screen.getByLabelText('Your wishes')).toHaveValue('')
    unmount()
    // Another visitor, on another device, loads the shared list.
    render(<App />)
    await openInvitation()
    expect(await screen.findByText('Congratulations to you both!')).toBeInTheDocument()
  })

  it('keeps the wish and explains when it cannot be sent', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openInvitation()
    serverDown = true
    await user.type(screen.getByLabelText('Your name'), 'Tito Ben')
    await user.type(screen.getByLabelText('Your wishes'), 'Best wishes!')
    await user.click(screen.getByRole('button', { name: /send wishes/i }))
    expect(await screen.findByText(/could not be sent/i)).toBeInTheDocument()
    expect(screen.getByLabelText('Your wishes')).toHaveValue('Best wishes!')
  })

  it('breaks the seal on the gift note to reveal the message', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openInvitation()
    expect(screen.queryByText(/greatest gift/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /break the seal/i }))
    expect(await screen.findByText(/greatest gift/i)).toBeInTheDocument()
  })
})

describe('date helpers', () => {
  it('reads common time formats', () => {
    expect(parseTime('3:00 PM')).toBe(15 * 60)
    expect(parseTime('12:30 am')).toBe(30)
    expect(parseTime('18:45')).toBe(18 * 60 + 45)
    expect(parseTime('noonish')).toBeNull()
  })

  it('places the ceremony time in the venue timezone', () => {
    expect(weddingInstant('2027-06-19', 'Asia/Manila', '3:00 PM')).toBe(Date.parse('2027-06-19T07:00:00Z'))
    expect(weddingInstant('2027-06-19', '', '3:00 PM')).toBeNull()
  })

  it('writes dates and times in words', () => {
    expect(timeInWords('3:00 PM')).toBe("three o'clock in the afternoon")
    expect(timeInWords('6:30 PM')).toBe('half past six in the evening')
    expect(timeInWords('10:45 AM')).toBe('quarter to eleven in the morning')
    expect(timeInWords('12:00 PM')).toBe('twelve noon')
    expect(ordinalWords(21)).toBe('twenty-first')
    expect(ordinalWords(30)).toBe('thirtieth')
    expect(yearWords(2027)).toBe('two thousand and twenty-seven')
    expect(dateInWords('2027-06-19')).toEqual({ day: 'Saturday, the nineteenth of June', year: 'two thousand and twenty-seven' })
  })
})
