import { createRoot } from 'react-dom/client'
import App from './App'
import { SystemProvider } from './system/store'
import './styles.css'
import './apps.css'

createRoot(document.getElementById('root')).render(
  <SystemProvider>
    <App />
  </SystemProvider>
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
