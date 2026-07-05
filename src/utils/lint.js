import { ACTION_VERBS, VAGUE_PHRASES } from "../constants.js";
import { uid, toBullets } from "./helpers.js";

export function lintCV(data, pages) {
  const issues = [];
  const add = (severity, where, message) => issues.push({ id: uid(), severity, where, message });
  const p = data.profile;
  const val = (x) => (x || "").trim();

  if (!val(p.name)) add("error", "Profile", "Full name is missing");
  if (!val(p.email)) add("error", "Profile", "Email is missing — recruiters can't reach you");
  else if (!/^\S+@\S+\.\S+$/.test(val(p.email))) add("warn", "Profile", "Email looks invalid");
  if (!val(p.phone)) add("warn", "Profile", "Phone number is missing");
  if (!val(p.summary)) add("tip", "Profile", "Add a 2–3 sentence summary tailored to the role");
  else if (p.summary.length > 550) add("warn", "Profile", `Summary is ${p.summary.length} characters — keep it under ~450`);

  data.sections.filter((s) => s.visible).forEach((s) => {
    if (s.type === "experience") {
      if (!s.items.length) add("warn", s.title, "No work experience entries yet");
      s.items.forEach((it, idx) => {
        const label = `${s.title} · ${val(it.role) || val(it.company) || `entry ${idx + 1}`}`;
        if (!val(it.role)) add("error", label, "Job title is missing");
        if (!val(it.company)) add("error", label, "Company is missing");
        if (!val(it.start)) add("warn", label, "Start date is missing — ATS timelines need dates");
        const bullets = toBullets(it.description);
        if (!bullets.length) add("warn", label, "Add 2–4 achievement bullets");
        let hasNumber = false;
        bullets.forEach((b) => {
          const lower = b.toLowerCase();
          const vague = VAGUE_PHRASES.find((v) => lower.includes(v));
          if (vague) add("warn", label, `Vague phrasing “${vague}…” — describe the outcome instead`);
          else {
            const first = lower.match(/[a-z]+/);
            if (first && !ACTION_VERBS.has(first[0]))
              add("tip", label, `Start “${b.slice(0, 34)}${b.length > 34 ? "…" : ""}” with an action verb`);
          }
          if (/\d/.test(b)) hasNumber = true;
          if (b.length > 220) add("warn", label, "A bullet is very long — split or shorten it");
        });
        if (bullets.length && !hasNumber) add("tip", label, "No measurable result — add a number or % if you can");
      });
    }
    if (s.type === "education") {
      s.items.forEach((it, idx) => {
        if (!val(it.degree) || !val(it.school))
          add("warn", `${s.title} · entry ${idx + 1}`, "Degree or school name is missing");
      });
    }
    if (s.type === "skills") {
      const names = s.items.map((i) => val(i.name).toLowerCase()).filter(Boolean);
      const dupes = [...new Set(names.filter((n, i) => names.indexOf(n) !== i))];
      dupes.forEach((d) => add("warn", s.title, `Duplicate skill “${d}”`));
      if (names.length > 15) add("tip", s.title, `${names.length} skills listed — trim to the ones that match the job`);
    }
  });
  if (pages > 2) add("warn", "Layout", `CV runs to ${pages} pages — aim for 1–2`);
  return issues;
}
