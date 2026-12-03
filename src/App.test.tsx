import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { weddingConfig } from './weddingConfig'

const defaults = { ...weddingConfig }
beforeEach(() => { weddingConfig.musicPath = '' })
afterEach(() => Object.assign(weddingConfig, defaults))

async function openInvitation() {
  await userEvent.click(screen.getByRole('button', { name: /open invitation/i }))
  return screen.findByRole('main', { name: /wedding invitation/i }, { timeout: 2500 })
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
    }, { timeout: 2500 })
    expect(screen.getByText(/together with our families/i)).toBeInTheDocument()
  })

  it('shows unconfirmed details without rendering unavailable actions', async () => {
    render(<App />)
    await openInvitation()
    expect(screen.getAllByText('To be announced').length).toBeGreaterThan(3)
    expect(screen.queryByRole('link', { name: /get directions/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^rsvp$/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: /wedding countdown/i })).not.toBeInTheDocument()
  })

  it('uses the botanical placeholder while no photo is configured', async () => {
    render(<App />)
    await openInvitation()
    const image = screen.getByAltText(/burgundy flowers/i)
    expect(image).toHaveAttribute('src', '/assets/botanical-placeholder.png')
  })

  it('replaces the placeholder with a configured photo and falls back on error', async () => {
    weddingConfig.photoPath = '/photos/couple.jpg'
    render(<App />)
    await openInvitation()
    const photo = screen.getByAltText(/jessa and/i)
    expect(photo).toHaveAttribute('src', '/photos/couple.jpg')
    expect(photo).toHaveStyle({ objectPosition: '50% 38%' })
    fireEvent.error(photo)
    expect(screen.getByAltText(/burgundy flowers/i)).toHaveAttribute(
      'src',
      '/assets/botanical-placeholder.png',
    )
  })

  it('shows configured actions and counts down to midnight in the wedding timezone', async () => {
    const clock = vi.spyOn(Date, 'now')
    clock.mockReturnValue(Date.parse('2027-06-19T16:00:00Z'))
    // The countdown time is checked after the opening animation, which uses performance.now().
    try {
      weddingConfig.date = '2027-06-21'
      weddingConfig.timezone = 'Asia/Singapore'
      weddingConfig.ceremonyDirectionsUrl = 'https://example.com/directions'
      weddingConfig.rsvpUrl = 'https://example.com/rsvp'
      render(<App />)
      await openInvitation()
      const countdown = screen.getByRole('region', { name: /wedding countdown/i })
      expect(countdown).toHaveTextContent('01Days00Hours00Minutes00Seconds')
      expect(screen.getByRole('link', { name: /directions to the ceremony/i })).toHaveAttribute('href', weddingConfig.ceremonyDirectionsUrl)
      expect(screen.getByRole('link', { name: /^rsvp$/i })).toHaveAttribute('href', weddingConfig.rsvpUrl)
    } finally {
      clock.mockRestore()
    }
  })
})
