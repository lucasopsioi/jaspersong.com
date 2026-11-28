# jaspersong.com

Source of [jaspersong.com](https://jaspersong.com) — a single static page (HTML + CSS + vanilla JS, no build step), served by GitHub Pages.

- `index.html` — content (English; Chinese strings live in `main.js`)
- `styles.css` — design tokens, light/dark themes, responsive layout
- `main.js` — language and theme toggles, the provenance-gate demo, the evaluation chart

All figures on the page come from the READMEs of the linked repositories. Screenshots show fictional, seed-generated demo data.

Run locally: `python3 -m http.server 4317` and open http://127.0.0.1:4317/.
