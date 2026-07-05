import { STOPWORDS, SHORT_TECH } from "../constants.js";

export function extractKeywords(jd) {
  const tokens = (jd.toLowerCase().match(/[a-z][a-z0-9+#.]*/g) || []).map((t) => t.replace(/\.+$/, ""));
  const freq = {};
  tokens.forEach((t) => {
    const keep = (!STOPWORDS.has(t) && t.length > 2) || SHORT_TECH.has(t);
    if (keep) freq[t] = (freq[t] || 0) + 1;
  });
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
  let kws = sorted.filter(([w, c]) => c >= 2 || SHORT_TECH.has(w)).slice(0, 28).map(([w]) => w);
  if (kws.length < 8) kws = sorted.slice(0, 15).map(([w]) => w);
  return kws;
}

export function cvCorpus(data) {
  const parts = [data.profile.title, data.profile.summary];
  data.sections.forEach((s) => s.items.forEach((it) =>
    Object.values(it).forEach((v) => { if (typeof v === "string") parts.push(v); })
  ));
  return parts.filter(Boolean).join(" ").toLowerCase();
}
