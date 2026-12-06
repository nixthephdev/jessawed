import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { weddingConfig } from './src/weddingConfig'

/** The address guests are sent; link previews need absolute URLs. */
const SITE_URL = 'https://jessa-and-dale.vercel.app'

/** Fills the share-preview tags in index.html from the wedding details, since link crawlers don't run JavaScript. */
function sharePreview(): Plugin {
  const { brideName, groomName, date, location } = weddingConfig
  const when = date ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`)) : ''
  const where = location.split(',')[0]?.trim()
  const values: Record<string, string> = {
    SITE_URL,
    SHARE_TITLE: `${brideName} & ${groomName} — Wedding Invitation`,
    SHARE_DESCRIPTION: ['You are invited to celebrate our wedding', [when, where].filter(Boolean).join(' · ')].filter(Boolean).join(': ') + '.',
  }
  const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  return {
    name: 'share-preview',
    transformIndexHtml: html => html.replace(/%(SITE_URL|SHARE_TITLE|SHARE_DESCRIPTION)%/g, (_, key: string) => escape(values[key])),
  }
}

export default defineConfig({
  plugins: [react(), sharePreview()],
})
