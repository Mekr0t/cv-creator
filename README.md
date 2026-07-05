# CV Studio

A CV/resume builder with ATS-safe templates, content linting, job-description keyword matching, and multi-format export (PDF via print, Word, plain text, JSON draft).

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL. `npm run build` produces a static `dist/` bundle; `npm run preview` serves it locally.

## AI suggestions (optional)

The Review tab's "AI suggestions" button calls the Anthropic API directly from the browser. To enable it:

1. Copy `.env.example` to `.env`.
2. Set `VITE_ANTHROPIC_API_KEY` to a key from [console.anthropic.com](https://console.anthropic.com/).
3. Restart `npm run dev`.

**Security note:** because this is a client-side call, the key ends up in the built JS bundle and is visible to anyone who opens dev tools. This is fine for local use or a private/internal deployment, but do not ship a public build with a real key baked in — put a small backend proxy in front of the Anthropic API instead if you need this feature in production.

Everything else (templates, linting, keyword matching, exports, draft autosave) works fully offline with no key required.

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
