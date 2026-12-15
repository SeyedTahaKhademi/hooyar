import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

document.addEventListener('pointerdown', () => document.documentElement.removeAttribute('data-keyboard'), true)
document.addEventListener('keydown', e => {
  if (e.key === 'Tab' || e.key.startsWith('Arrow')) document.documentElement.setAttribute('data-keyboard','')
}, true)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
