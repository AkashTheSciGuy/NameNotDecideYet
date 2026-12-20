# Browser extension — Person 1
Initial Manifest V3 scaffold. From this directory run `npm install` and `npm run build`. In Chrome open `chrome://extensions`, enable Developer mode, select Load unpacked and choose `dist`.

Open a job page and click Extract current page. Review extracted fields or enter a URL manually. Analyze displays an explicitly inconclusive placeholder; no data is transmitted. Tags persist in Chrome local storage and can be removed. Extraction is preliminary (LinkedIn-style selectors with generic fallbacks). Automatic scanning, site-level hiding/restoring, background service worker and real API integration are future work. No AI keys belong in this extension.
