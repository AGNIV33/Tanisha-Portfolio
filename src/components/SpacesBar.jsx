import { useSystem } from '../system/store'
import { APPS } from '../apps/registry'

// Small bar at the top while a full-screen app is showing: Desktop + each full-screen app.
export default function SpacesBar() {
  const { state, dispatch } = useSystem()
  const full = state.windows.filter((w) => w.full)
  if (state.space === null && !full.length) return null
  const spaces = [{ id: null, name: 'Desktop' }, ...full.map((w) => ({ id: w.id, name: APPS[w.app].title }))]
  return (
    <div className="spaces-bar glass">
      {spaces.map((sp) => (
        <button key={String(sp.id)} className={state.space === sp.id ? 'on' : ''} onClick={() => dispatch({ type: 'space', id: sp.id })}>{sp.name}</button>
      ))}
    </div>
  )
}
