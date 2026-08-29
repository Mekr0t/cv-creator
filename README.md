# CV Studio

A CV/resume builder with ATS-safe templates, content linting, job-description keyword matching, and multi-format export (PDF via print, Word, plain text, JSON draft).

**[Live demo](https://cv-creator-liard.vercel.app/)** — loads with sample content so you can try it immediately.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL. `npm run build` produces a static `dist/` bundle; `npm run preview` serves it locally.

## AI suggestions (optional, off by default)

The Review tab can call the Anthropic API to rewrite your weakest bullets for a
specific posting. It is **disabled unless you supply your own key**, and the
hosted demo ships without one — with no key configured, Vite drops the API call
from the bundle entirely and the tab explains that the feature is off.

To enable it locally:

1. Copy `.env.example` to `.env`.
2. Set `VITE_ANTHROPIC_API_KEY` to a key from [console.anthropic.com](https://console.anthropic.com/).
3. Restart `npm run dev`.

**Do not set this key on a public build.** `VITE_*` variables are inlined into
the JavaScript at build time, so anyone who opens dev tools can read the key and
spend your credit. Enabling this feature on a public deployment means putting a
backend proxy in front of the Anthropic API so the key stays server-side.

Everything else — the four templates, ATS mode, content linting, job-description
keyword matching, autosave and all four export formats — runs entirely in the
browser with no key and no network calls.

## Deploying

The app is a static single-page bundle with no router, so any static host works.

**Vercel** (what the demo runs on): import the repo, accept the auto-detected
Vite settings, deploy. No configuration files needed; leave `VITE_ANTHROPIC_API_KEY`
unset so the build ships without a key.

**GitHub Pages**: served from a subpath, so set `base: "/cv-creator/"` in
`vite.config.js` first, then publish `dist/` via a workflow. Without that, every
asset resolves to the domain root and the page loads blank.

## Project layout

```
src/
  constants.js          design tokens, template/accent/font catalogs, word lists
  utils/                lint rules, JD keyword extraction, plain-text/Word export, sample data
  components/
    templates/           the four printable CV layouts
    editor/               form primitives + per-item editor
    CVStudio.jsx          app shell: state, tabs, persistence, exports
```

Drafts autosave to `localStorage` in the browser.
