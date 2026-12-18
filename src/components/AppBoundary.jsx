import { Component } from 'react'

// Keeps one broken app from blanking the whole screen (the "black screen" on some phones).
export default class AppBoundary extends Component {
  state = { err: null }
  static getDerivedStateFromError(err) { return { err } }
  componentDidCatch(err) { console.error('App crashed:', err) }
  render() {
    if (!this.state.err) return this.props.children
    return (
      <div style={{ height: '100%', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', color: 'var(--text)', background: 'var(--win-solid)' }}>
        <div>
          <div style={{ fontSize: 34 }}>😕</div>
          <b style={{ display: 'block', margin: '8px 0 4px' }}>This app hit a problem</b>
          <small style={{ color: 'var(--muted)', display: 'block', marginBottom: 14 }}>{String(this.state.err?.message || this.state.err).slice(0, 120)}</small>
          <button className="btn" onClick={() => this.setState({ err: null })}>Try again</button>
        </div>
      </div>
    )
  }
}
