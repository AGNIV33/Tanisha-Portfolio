---
title: How I built this portfolio
date: 2026-02-02
tags: design, code
---
# How I built this portfolio

I wanted a portfolio people would actually *play* with, so I built a tiny desktop in the browser.

## The stack

1. **React + Vite** for a fast, small app
2. Each app loads only when you open it, so the first load stays light
3. Sounds are generated in code with the Web Audio API
4. Wallpapers are pure CSS, so they cost almost nothing to download

## What I learned

Small details matter: window shadows, the dock bounce, and a click sound that is *just* quiet enough.

```js
const delight = details.map(polish)
```

*More posts coming soon (placeholder content).*
