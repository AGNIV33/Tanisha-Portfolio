import { createRoot } from 'react-dom/client'
import { loadLiveContent } from './system/content'
import './styles.css'
import './apps.css'

// Load the live profile (from the admin panel) first, then load the app, so every module
// that reads the profile at import time already sees the newest content.
loadLiveContent().then(async () => {
  const [{ default: App }, { SystemProvider }] = await Promise.all([import('./App'), import('./system/store')])
  createRoot(document.getElementById('root')).render(
    <SystemProvider>
      <App />
    </SystemProvider>
  )
})

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
