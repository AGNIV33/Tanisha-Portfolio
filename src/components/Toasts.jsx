import { X } from 'lucide-react'
import AppIcon from './AppIcon'
import { useSystem } from '../system/store'

// macOS-style notification banners
export default function Toasts() {
  const { state, dispatch } = useSystem()
  return (
    <div className="toasts">
      {state.toasts.map((t) => (
        <div key={t.id} className="toast glass">
          <button className="toast-x" onClick={() => dispatch({ type: 'untoast', id: t.id })} aria-label="Dismiss"><X size={10} strokeWidth={3} /></button>
          <AppIcon id={t.app || 'about'} size={34} />
          <div className="toast-text">
            <div className="toast-head"><b>{t.title}</b><small>now</small></div>
            <p>{t.body}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
