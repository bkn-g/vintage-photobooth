import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/nunito/600.css'
import '@fontsource/nunito/800.css'
import '@fontsource/montserrat/900.css'
import '@fontsource/caveat/700.css'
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
