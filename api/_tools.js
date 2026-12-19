// The small, safe set of things the assistant may do on the site (Gemini function calling).
// The browser runs them (src/system/osActions.js) and checks every argument again there.
// Keep the names and enums in step with osActions.js.
export const APP_IDS = ['about', 'finder', 'projects', 'safari', 'assistant', 'mail', 'calendar', 'timeline', 'notes', 'photos', 'music', 'store', 'certificates', 'paint', 'camera', 'guestbook', 'cards', 'snakes', 'activity', 'settings', 'terminal', 'trash', 'youtube', 'spotify', 'resume']
export const WALLPAPER_IDS = ['auto', 'next', 'sierra-sunset', 'golden-gate', 'yosemite', 'half-dome', 'big-sur', 'moraine-lake', 'himalaya', 'sunset', 'aurora', 'ocean', 'peach', 'lavender', 'forest', 'midnight', 'candy']

const S = (description, extra = {}) => ({ type: 'STRING', description, ...extra })
const N = (description) => ({ type: 'INTEGER', description })
const obj = (properties, required = []) => ({ type: 'OBJECT', properties, ...(required.length ? { required } : {}) })

export const FUNCTIONS = [
  { name: 'open_app', description: 'Open an app on the portfolio desktop or phone. resume opens Recruiter Mode with her one-page resume.', parameters: obj({ app: S('App id', { enum: APP_IDS }) }, ['app']) },
  { name: 'close_app', description: 'Close one app, or all open apps.', parameters: obj({ app: S('App id, or "all"', { enum: [...APP_IDS, 'all'] }) }, ['app']) },
  { name: 'set_brightness', description: 'Change screen brightness. Give level (20 to 100) or direction.', parameters: obj({ level: N('Brightness percent, 20 to 100'), direction: S('Step up or down by 20', { enum: ['up', 'down'] }) }) },
  { name: 'set_volume', description: 'Change the site volume. Give level (0 to 100) or direction.', parameters: obj({ level: N('Volume percent, 0 to 100'), direction: S('Step up or down by 20', { enum: ['up', 'down'] }) }) },
  { name: 'set_mute', description: 'Mute or unmute the site sound.', parameters: obj({ muted: { type: 'BOOLEAN', description: 'true to mute' } }, ['muted']) },
  { name: 'set_theme', description: 'Switch dark mode or light mode, or follow the system.', parameters: obj({ theme: S('Theme', { enum: ['dark', 'light', 'auto'] }) }, ['theme']) },
  { name: 'set_wallpaper', description: 'Change the desktop wallpaper. "next" picks the next one, "auto" follows the time of day.', parameters: obj({ wallpaper: S('Wallpaper id', { enum: WALLPAPER_IDS }) }, ['wallpaper']) },
  { name: 'set_toggle', description: 'Turn Night Shift or Do Not Disturb on or off.', parameters: obj({ setting: S('Which setting', { enum: ['night_shift', 'do_not_disturb'] }), on: { type: 'BOOLEAN', description: 'true to turn on' } }, ['setting', 'on']) },
  { name: 'open_spotlight', description: 'Open Spotlight search (desktop only).', parameters: obj({}) },
  { name: 'music', description: "Control the Music app's player.", parameters: obj({ action: S('What to do', { enum: ['play', 'pause', 'next'] }) }, ['action']) },
]

export const TOOLS = [{ functionDeclarations: FUNCTIONS }]

export const SITE_GUIDE = `This site looks and works like a Mac (a phone on small screens). Apps you can open for the visitor: ${APP_IDS.join(', ')}. When the visitor asks you to do something on the site (open or close an app, brightness, volume, mute, dark or light mode, wallpaper, Night Shift, Do Not Disturb, Spotlight, play or pause music), call the matching function, then confirm in a few words. Never claim you did something without calling the function.`
