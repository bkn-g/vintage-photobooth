import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/libre-franklin/latin-500.css'
import '@fontsource/libre-franklin/latin-700.css'
import '@fontsource/alfa-slab-one/latin-400.css'
import '@fontsource/courier-prime/latin-400.css'
import '@fontsource/reenie-beanie/latin-400.css'
import { brand } from './brand'
import './base.css'
import App from './App'
for (const [k, v] of Object.entries(brand.colors))
  document.documentElement.style.setProperty('--' + k, v)
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
