import { A4_H, HEADING_TRACKING } from "../../constants.js";
import { contactBits, initials } from "../../utils/helpers.js";
import SectionBody from "./SectionBody.jsx";

export default function SidebarTemplate({ data, design, font }) {
  const { profile, sections } = data;
  const acc = design.accent;
  const sideTypes = ["skills", "languages", "certifications"];
  const side = sections.filter((s) => s.visible && s.items.length && sideTypes.includes(s.type));
  const main = sections.filter((s) => s.visible && s.items.length && !sideTypes.includes(s.type));
  const t = {
    itemTitle: { fontSize: 12.5, fontWeight: 700, color: "#1a1a1a" },
    itemSub: { fontSize: 11.5, color: acc, fontWeight: 600, marginTop: 1 },
    meta: { fontSize: 10.5, color: "#777", whiteSpace: "nowrap" },
    body: { fontSize: 11, color: "#2c2c2c", lineHeight: 1.5 },
  };
  const HMain = ({ children }) => (
    <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: HEADING_TRACKING, textTransform: "uppercase", color: "#1a1a1a", borderBottom: `2px solid ${acc}`, paddingBottom: 4, margin: "20px 0 10px" }}>{children}</div>
  );
  const HSide = ({ children }) => (
    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: HEADING_TRACKING, textTransform: "uppercase", color: "rgba(255,255,255,0.65)", margin: "22px 0 10px" }}>{children}</div>
  );
  return (
    <div className="cv-sheet" style={{ fontFamily: font, display: "flex", minHeight: A4_H, color: "#1a1a1a" }}>
      <div style={{ width: "33%", background: acc, color: "#fff", padding: "36px 26px", boxSizing: "border-box" }}>
        <div style={{ textAlign: "center" }}>
          {design.showPhoto && (
            profile.photo
              ? <img src={profile.photo} alt="" style={{ width: 110, height: 110, objectFit: "cover", borderRadius: "50%", border: "3px solid rgba(255,255,255,0.55)" }} />
              : <div style={{ width: 110, height: 110, borderRadius: "50%", background: "rgba(255,255,255,0.15)", border: "3px solid rgba(255,255,255,0.4)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 700 }}>{initials(profile.name)}</div>
          )}
        </div>
        <HSide>Contact</HSide>
        <div style={{ fontSize: 10.5, lineHeight: 1.8, wordBreak: "break-word", color: "rgba(255,255,255,0.92)" }}>
          {contactBits(profile).map((c, i) => <div key={i} style={{ marginBottom: 4 }}>{c}</div>)}
        </div>
        {side.map((s) => (
          <div key={s.id}>
            <HSide>{s.title}</HSide>
            {s.type === "skills" && s.items.map((sk) => (
              <div key={sk.id} style={{ marginBottom: 9 }}>
                <div style={{ fontSize: 10.5, marginBottom: 3, color: "rgba(255,255,255,0.95)" }}>{sk.name}</div>
                <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.22)" }}>
                  <div style={{ height: 4, borderRadius: 2, width: `${(sk.level || 3) * 20}%`, background: "rgba(255,255,255,0.9)" }} />
                </div>
              </div>
            ))}
            {s.type === "languages" && s.items.map((l) => (
              <div key={l.id} style={{ fontSize: 10.5, marginBottom: 5, display: "flex", justifyContent: "space-between", color: "rgba(255,255,255,0.95)" }}>
                <span>{l.name}</span><span style={{ opacity: 0.7 }}>{l.level}</span>
              </div>
            ))}
            {s.type === "certifications" && s.items.map((c) => (
              <div key={c.id} style={{ fontSize: 10.5, marginBottom: 7, lineHeight: 1.45, color: "rgba(255,255,255,0.95)" }}>
                <div style={{ fontWeight: 600 }}>{c.name}</div>
                <div style={{ opacity: 0.7 }}>{[c.issuer, c.year].filter(Boolean).join(", ")}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ width: "67%", padding: "36px 36px 44px", boxSizing: "border-box" }}>
        <div style={{ fontSize: 26, fontWeight: 800 }}>{profile.name || "Your Name"}</div>
        {profile.title && <div style={{ fontSize: 13, color: acc, fontWeight: 600, marginTop: 2 }}>{profile.title}</div>}
        {profile.summary && <div style={{ ...t.body, fontSize: 11.5, marginTop: 14 }}>{profile.summary}</div>}
        {main.map((s) => (
          <div key={s.id}><HMain>{s.title}</HMain><SectionBody section={s} t={t} /></div>
        ))}
      </div>
    </div>
  );
}
