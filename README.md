# TanishaOS: Tanisha Somani's macOS-style portfolio

A portfolio that looks and works like a Mac desktop in the browser. React + Vite, no backend required.
A macOS-inspired fan design, not affiliated with Apple.

## Run it

```
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in /dist
```

Tip: `http://localhost:5173/?skipboot` skips the startup animation while you edit.

## Change the details (one file)

Everything about Tanisha lives in **`src/data/profile.js`**: name, role, about text, skills, education,
experience, projects, certificates, availability, photos, songs, failed projects. Edit it and every app,
the AI assistant and Recruiter Mode update.

- Photo: put `tanisha.jpg` in `public/` and set `avatar: '/tanisha.jpg'`
- Resume PDF: put it in `public/` and set `resumePdf`
- Certificates: images in `public/certificates/`, set each `image`
- Photography: images in `public/photos/`, set each `src`
- Music: MP3s in `public/music/`, set each song's `src` (songs without one play a built-in synth tune)
- Blog posts: add a `.md` file to `src/content/posts/` (title/date/tags at the top, see the examples)

## Live content from the admin panel

Tanisha edits her content in the separate **Tanisha Admin** project. It saves to Supabase, and this site reads it
at startup (`src/system/content.js`). `src/data/profile.js` stays the fallback: without the two `VITE_SUPABASE_*`
keys, or if Supabase is slow (2.5 s) or down, the site shows the built-in profile (or the last copy the browser saw).

## Optional keys (add in Vercel → Settings → Environment Variables)

See `.env.example`. Without keys everything still works with local fallbacks.

| Feature | Keys | Without it |
|---|---|---|
| Guestbook + visitor counter | `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_API_KEY` (free Firestore) | notes saved in the visitor's browser, counter estimated |
| Mail contact form | `VITE_CONTACT_ENDPOINT` (e.g. a Formspree URL) | opens the visitor's email app |
| Live content, contact inbox, guestbook, app-open stats (admin panel) | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (publishable key) + run the admin repo's `supabase/002_visitors.sql` | uses `src/data/profile.js`; Mail opens the email app; guestbook is browser-only |
| Visitor analytics | none: turn on **Analytics** in the Vercel project | nothing is tracked |

Firestore rules for the guestbook (Firebase console → Firestore → Rules):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /guestbook/{id} { allow read: if true; allow create: if request.resource.data.message.size() <= 280; }
    match /stats/visitors { allow read, write: if true; }
  }
}
```

## Deploy to Vercel (free)

Push this folder to GitHub, import it in Vercel (framework: Vite), deploy.

## Hidden things

- Konami code on the desktop: ↑ ↑ ↓ ↓ ← → ← → B A
- Ctrl/⌘ + Shift + . shows the hidden `.secrets` folder
- `DO_NOT_OPEN.exe` in the Bin, or Shut Down from the T menu
- Terminal: try `sudo hire tanisha`
- Share button on every window copies a direct link, e.g. `/?app=projects`

## Wallpaper photo credits

The photo wallpapers in `public/wallpapers/` come from Wikimedia Commons and are free to use with credit (the same list shows under Settings → Wallpaper):

- Golden Gate: Brocken Inaglory, CC BY-SA 3.0
- Yosemite Valley, Half Dome, Big Sur: David Iliff (Diliff), CC BY-SA 3.0
- Moraine Lake: Gorgo, public domain
- Himalaya (Chola Mountain Lake, Nepal): Vyacheslav Argenberg, CC BY 4.0

They were cropped to 16:10 and converted to WebP.

## Icon credits

Finder, Safari, System Settings, Music, Photos, Terminal, Photo Booth, Paint, Activity Monitor and Bin use icons from the [WhiteSur icon theme](https://github.com/vinceliuice/WhiteSur-icon-theme) by vinceliuice (GPL-3.0, community-made macOS Big Sur-style artwork). The licence text and list are in `public/icons/whitesur/`. The other icons are drawn in this project. Apple's own icon files are not used.
