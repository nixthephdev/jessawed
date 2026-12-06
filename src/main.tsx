import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cormorant-garamond/300.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/300-italic.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource/jost/400.css'
import '@fontsource/jost/500.css'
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
