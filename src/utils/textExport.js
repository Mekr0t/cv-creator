import { contactBits, range, toBullets, effTitle } from "./helpers.js";

export function toPlainText(data, ats) {
  const p = data.profile;
  const L = [];
  L.push((p.name || "").toUpperCase());
  if (p.title) L.push(p.title);
  const c = contactBits(p).join(" | ");
  if (c) L.push(c);
  if (p.summary) { L.push("", "SUMMARY", p.summary); }
  data.sections.filter((s) => s.visible && s.items.length).forEach((s) => {
    L.push("", effTitle(s, ats).toUpperCase());
    if (s.type === "skills") {
      L.push(s.items.map((i) => i.name).filter(Boolean).join(", "));
      return;
    }
    s.items.forEach((it) => {
      if (s.type === "experience") {
        L.push(`${it.role || ""} — ${[it.company, it.location].filter(Boolean).join(", ")}${range(it.start, it.end) ? ` (${range(it.start, it.end)})` : ""}`);
        toBullets(it.description).forEach((b) => L.push(`- ${b}`));
      } else if (s.type === "education") {
        L.push(`${it.degree || ""} — ${[it.school, it.location].filter(Boolean).join(", ")}${range(it.start, it.end) ? ` (${range(it.start, it.end)})` : ""}`);
        if (it.note) L.push(`  ${it.note}`);
      } else if (s.type === "languages") {
        L.push(`${it.name || ""}${it.level ? " — " + it.level : ""}`);
      } else if (s.type === "certifications") {
        L.push(`${it.name || ""}${it.issuer ? " — " + it.issuer : ""}${it.year ? ` (${it.year})` : ""}`);
      } else {
        L.push(`${it.heading || ""}${it.date ? ` (${it.date})` : ""}`);
        if (it.sub) L.push(`  ${it.sub}`);
        toBullets(it.description).forEach((b) => L.push(`- ${b}`));
      }
    });
  });
  return L.join("\n");
}

const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function cvToDocHtml(data, ats) {
  const p = data.profile;
  let h = `<h1>${esc(p.name)}</h1>`;
  if (p.title) h += `<p class="t"><b>${esc(p.title)}</b></p>`;
  h += `<p class="t">${esc(contactBits(p).join(" | "))}</p>`;
  if (p.summary) h += `<h2>Summary</h2><p>${esc(p.summary)}</p>`;
  data.sections.filter((s) => s.visible && s.items.length).forEach((s) => {
    h += `<h2>${esc(effTitle(s, ats))}</h2>`;
    if (s.type === "skills") { h += `<p>${esc(s.items.map((i) => i.name).filter(Boolean).join(", "))}</p>`; return; }
    s.items.forEach((it) => {
      if (s.type === "experience") {
        h += `<p class="t"><b>${esc(it.role)}</b> — ${esc([it.company, it.location].filter(Boolean).join(", "))} <span class="d">${esc(range(it.start, it.end))}</span></p>`;
        const bl = toBullets(it.description);
        if (bl.length) h += `<ul>${bl.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`;
      } else if (s.type === "education") {
        h += `<p class="t"><b>${esc(it.degree)}</b> — ${esc([it.school, it.location].filter(Boolean).join(", "))} <span class="d">${esc(range(it.start, it.end))}</span></p>`;
        if (it.note) h += `<p>${esc(it.note)}</p>`;
      } else if (s.type === "languages") {
        h += `<p class="t">${esc(it.name)}${it.level ? " — " + esc(it.level) : ""}</p>`;
      } else if (s.type === "certifications") {
        h += `<p class="t"><b>${esc(it.name)}</b>${it.issuer ? " — " + esc(it.issuer) : ""}${it.year ? ` (${esc(it.year)})` : ""}</p>`;
      } else {
        h += `<p class="t"><b>${esc(it.heading)}</b>${it.sub ? " — " + esc(it.sub) : ""} <span class="d">${esc(it.date)}</span></p>`;
        const bl = toBullets(it.description);
        if (bl.length) h += `<ul>${bl.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`;
      }
    });
  });
  return h;
}

export const DOC_HEADER = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>CV</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#111}h1{font-size:20pt;margin:0 0 2pt}h2{font-size:11pt;text-transform:uppercase;letter-spacing:1pt;border-bottom:1pt solid #555;padding-bottom:2pt;margin:14pt 0 6pt}p{margin:2pt 0}p.t{margin:6pt 0 1pt}span.d{color:#666;font-size:9pt}ul{margin:2pt 0 6pt;padding-left:18pt}li{margin-bottom:2pt}</style></head><body>`;
