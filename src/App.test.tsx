import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { weddingConfig } from './weddingConfig'
import { parseTime, weddingInstant } from './lib/dates'

const defaults = structuredClone(weddingConfig)
beforeEach(() => {
  weddingConfig.musicPath = ''
  window.localStorage.clear()
})
afterEach(() => Object.assign(weddingConfig, structuredClone(defaults)))

async function openInvitation() {
  await userEvent.click(screen.getByRole('button', { name: /open invitation/i }))
  return screen.findByRole('main', { name: /wedding invitation/i }, { timeout: 3000 })
}

function clearDetails() {
  Object.assign(weddingConfig, {
    date: '', timezone: '', ceremonyTime: '', ceremonyVenue: '', ceremonyAddress: '', ceremonyDirectionsUrl: '',
    receptionTime: '', receptionVenue: '', receptionAddress: '', receptionDirectionsUrl: '', attire: '', rsvpUrl: '',
  })
}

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
    }, { timeout: 3000 })
    expect(screen.getByText(/save the date/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /jessa and mark/i })).toBeInTheDocument()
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
  })

  it('tucks a monogram card into the envelope until a photo is configured', async () => {
    render(<App />)
    await openInvitation()
    expect(screen.getByRole('img', { name: /monogram of jessa and mark/i })).toBeInTheDocument()
  })

  it('shows a configured photo and falls back to the monogram on error', async () => {
    weddingConfig.photoPath = '/photos/couple.jpg'
    render(<App />)
    await openInvitation()
    const photo = screen.getByAltText('Jessa and Mark')
    expect(photo).toHaveAttribute('src', '/photos/couple.jpg')
    expect(photo).toHaveStyle({ objectPosition: '50% 38%' })
    fireEvent.error(photo)
    expect(screen.getByRole('img', { name: /monogram of jessa and mark/i })).toBeInTheDocument()
  })

  it('counts down to the ceremony in the wedding timezone and marks the calendar', async () => {
    const clock = vi.spyOn(Date, 'now')
    clock.mockReturnValue(Date.parse('2027-06-19T16:00:00Z')) // midnight on the 20th in Singapore
    try {
      Object.assign(weddingConfig, { date: '2027-06-21', timezone: 'Asia/Singapore', ceremonyTime: '3:00 PM', rsvpUrl: 'https://example.com/rsvp' })
      render(<App />)
      await openInvitation()
      expect(screen.getByRole('region', { name: /wedding countdown/i })).toHaveTextContent('01Days15Hours00Min00Sec')
      const calendar = screen.getByRole('table', { name: /june 2027/i })
      expect(within(calendar).getByText('21').closest('td')).toHaveAttribute('aria-current', 'date')
      expect(screen.getByRole('link', { name: /confirm attendance/i })).toHaveAttribute('href', 'https://example.com/rsvp')
      expect(screen.getByRole('link', { name: /google calendar/i }).getAttribute('href')).toContain('dates=20270621T070000Z')
    } finally {
      clock.mockRestore()
    }
  })

  it('links directions for whichever venue is selected', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openInvitation()
    expect(screen.getByRole('link', { name: /directions to the reception/i })).toHaveAttribute('href', weddingConfig.receptionDirectionsUrl)
    await user.click(screen.getByRole('button', { name: 'Ceremony' }))
    expect(screen.getByRole('link', { name: /directions to the ceremony/i })).toHaveAttribute('href', weddingConfig.ceremonyDirectionsUrl)
    expect(screen.getByTitle(/map of the ceremony venue/i)).toBeInTheDocument()
  })

  it('steps through the gallery', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openInvitation()
    expect(screen.getByText('1 / 6')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /next photo/i }))
    expect(screen.getByText('2 / 6')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /previous photo/i }))
    await user.click(screen.getByRole('button', { name: /previous photo/i }))
    expect(screen.getByText('6 / 6')).toBeInTheDocument()
  })

  it('adds a guestbook wish and keeps it for the next visit', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)
    await openInvitation()
    await user.type(screen.getByLabelText(/your name/i), 'Tita Rose')
    await user.type(screen.getByLabelText(/your wishes/i), 'Congratulations to you both!')
    await user.click(screen.getByRole('button', { name: /send wishes/i }))
    const wishes = screen.getByRole('list', { name: /wishes/i })
    expect(within(wishes).getByText('Tita Rose')).toBeInTheDocument()
    unmount()
    render(<App />)
    await openInvitation()
    expect(screen.getByText('Congratulations to you both!')).toBeInTheDocument()
  })

  it('opens the gift box to reveal the message', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openInvitation()
    expect(screen.queryByText(/greatest gift/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /open the gift box/i }))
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
})
