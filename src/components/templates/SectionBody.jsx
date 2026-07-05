import { toBullets, range } from "../../utils/helpers.js";

export default function SectionBody({ section, t }) {
  const items = section.items || [];
  if (!items.length) return null;

  if (section.type === "experience" || section.type === "custom") {
    return items.map((it) => {
      const top = section.type === "experience" ? it.role : it.heading;
      const sub = section.type === "experience" ? [it.company, it.location].filter(Boolean).join(" · ") : it.sub;
      const date = section.type === "experience" ? range(it.start, it.end) : it.date;
      return (
        <div key={it.id} style={{ marginBottom: 12, breakInside: "avoid" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
            <span style={t.itemTitle}>{top}</span>
            <span style={t.meta}>{date}</span>
          </div>
          {sub ? <div style={t.itemSub}>{sub}</div> : null}
          {toBullets(it.description).length > 0 && (
            <ul style={{ margin: "5px 0 0", paddingLeft: 16 }}>
              {toBullets(it.description).map((b, i) => (
                <li key={i} style={{ ...t.body, marginBottom: 2 }}>{b}</li>
              ))}
            </ul>
          )}
        </div>
      );
    });
  }

  if (section.type === "education") {
    return items.map((it) => (
      <div key={it.id} style={{ marginBottom: 10, breakInside: "avoid" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
          <span style={t.itemTitle}>{it.degree}</span>
          <span style={t.meta}>{range(it.start, it.end)}</span>
        </div>
        <div style={t.itemSub}>{[it.school, it.location].filter(Boolean).join(" · ")}</div>
        {it.note ? <div style={{ ...t.body, marginTop: 3 }}>{it.note}</div> : null}
      </div>
    ));
  }

  if (section.type === "skills") {
    if (t.skillsMode === "chips") {
      return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {items.map((s) => <span key={s.id} style={t.chip}>{s.name}</span>)}
        </div>
      );
    }
    return <div style={t.body}>{items.map((s) => s.name).filter(Boolean).join("  ·  ")}</div>;
  }

  if (section.type === "languages") {
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px" }}>
        {items.map((l) => (
          <span key={l.id} style={t.body}>
            <span style={{ fontWeight: 600 }}>{l.name}</span>
            {l.level ? <span style={{ color: t.meta.color }}> — {l.level}</span> : null}
          </span>
        ))}
      </div>
    );
  }

  if (section.type === "certifications") {
    return items.map((c) => (
      <div key={c.id} style={{ ...t.body, marginBottom: 4, display: "flex", justifyContent: "space-between", gap: 12 }}>
        <span><span style={{ fontWeight: 600 }}>{c.name}</span>{c.issuer ? ` — ${c.issuer}` : ""}</span>
        <span style={t.meta}>{c.year}</span>
      </div>
    ));
  }
  return null;
}
