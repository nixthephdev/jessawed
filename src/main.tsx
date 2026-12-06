import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/italiana/400.css'
import '@fontsource/libre-caslon-text/400.css'
import '@fontsource/libre-caslon-text/400-italic.css'
import '@fontsource/libre-caslon-text/700.css'
import '@fontsource/pinyon-script/400.css'
import 'lenis/dist/lenis.css'
import './styles.css'
import App from './App'
import { weddingConfig } from './weddingConfig'

document.title = `${weddingConfig.brideName} & ${weddingConfig.groomName} — Wedding Invitation`
document.querySelector('meta[name="description"]')?.setAttribute(
  'content',
  `The wedding invitation of ${weddingConfig.brideName} and ${weddingConfig.groomName}.`,
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
