import { STOPWORDS, SHORT_TECH } from "../constants.js";

/* Matching is token-based, not substring-based. `corpus.includes("ui")` used to
   report a hit on the word "built", and "java" hit on "javascript" — so the
   Review tab told people they already covered skills they never mentioned. */

const TOKEN_RE = /[a-z][a-z0-9+#.]*/g;

const tokenize = (text) =>
  (String(text || "").toLowerCase().match(TOKEN_RE) || [])
    .map((t) => t.replace(/\.+$/, ""))
    .filter(Boolean);

// Light plural fold so a posting asking for "APIs" matches a CV saying "API".
// Guards keep "css"/"js" (too short) and "process" (double-s) intact.
const stem = (t) => (t.length > 3 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t);

const dedupeByStem = (words) => {
  const seen = new Set();
  return words.filter((w) => {
    const s = stem(w);
    if (seen.has(s)) return false;
    seen.add(s);
    return true;
  });
};

export function extractKeywords(jd) {
  const freq = {};
  tokenize(jd).forEach((t) => {
    if ((!STOPWORDS.has(t) && t.length > 2) || SHORT_TECH.has(t)) freq[t] = (freq[t] || 0) + 1;
  });
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
  const strong = sorted.filter(([w, c]) => c >= 2 || SHORT_TECH.has(w)).map(([w]) => w);
  if (strong.length >= 8) return dedupeByStem(strong).slice(0, 28);

  // Short postings repeat nothing, so every term ties at one mention. Top the
  // list up with the next most frequent terms instead of rebuilding it — the
  // rebuild silently dropped the SHORT_TECH hits ("sql", "ai", "ui") that only
  // qualified because they are known tech tokens, not because they recurred.
  return dedupeByStem([...strong, ...sorted.map(([w]) => w)]).slice(0, 15);
}

/* Returns the set of stems the CV actually contains. Item ids are skipped —
   they are random base36 strings, and an 8-char id has a ~0.5% chance of
   containing any given two-letter tech token, which registered as a match. */
export function cvCorpus(data) {
  const out = new Set();
  const add = (text) =>
    tokenize(text).forEach((t) => {
      out.add(stem(t));
      // "next.js" should also satisfy a posting asking for "next" or "js".
      if (t.includes(".")) t.split(".").filter(Boolean).forEach((p) => out.add(stem(p)));
    });

  add(data.profile.title);
  add(data.profile.summary);
  data.sections.forEach((s) =>
    (s.items || []).forEach((it) =>
      Object.entries(it).forEach(([k, v]) => { if (k !== "id" && typeof v === "string") add(v); }),
    ),
  );
  return out;
}

export function matchJD(jd, data) {
  const corpus = cvCorpus(data);
  const matched = [], missing = [];
  extractKeywords(jd).forEach((k) => (corpus.has(stem(k)) ? matched : missing).push(k));
  return { matched, missing };
}
