import { HEADING_TRACKING } from "../../constants.js";
import { contactBits, hexToRgba } from "../../utils/helpers.js";
import SectionBody from "./SectionBody.jsx";

export default function ExecutiveTemplate({ data, design, font }) {
  const { profile, sections } = data;
  const acc = design.accent;
  const t = {
    itemTitle: { fontSize: 12.5, fontWeight: 700, color: "#1c1c1c" },
    itemSub: { fontSize: 11.5, color: acc, fontWeight: 600, marginTop: 1 },
    meta: { fontSize: 10.5, color: "#777", whiteSpace: "nowrap" },
    body: { fontSize: 11, color: "#2e2e2e", lineHeight: 1.5 },
    skillsMode: "chips",
    chip: { fontSize: 10.5, padding: "3px 10px", borderRadius: 3, fontWeight: 500, background: hexToRgba(acc, 0.1), color: acc, border: `1px solid ${hexToRgba(acc, 0.25)}` },
  };
  const H = ({ children }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "20px 0 10px" }}>
      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: HEADING_TRACKING, textTransform: "uppercase", color: acc }}>{children}</span>
      <span style={{ flex: 1, height: 1, background: hexToRgba(acc, 0.3) }} />
    </div>
  );
  return (
    <div style={{ fontFamily: font, color: "#1c1c1c" }}>
      <div style={{ background: acc, color: "#fff", padding: "34px 52px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20 }}>
        <div>
          <div style={{ fontSize: 27, fontWeight: 800, letterSpacing: 0.4 }}>{profile.name || "Your Name"}</div>
          {profile.title && <div style={{ fontSize: 13, opacity: 0.9, marginTop: 3, fontWeight: 500 }}>{profile.title}</div>}
          <div style={{ fontSize: 10, opacity: 0.85, marginTop: 10, lineHeight: 1.7 }}>{contactBits(profile).join("   |   ")}</div>
        </div>
        {design.showPhoto && profile.photo && (
          <img src={profile.photo} alt="" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: "50%", border: "2.5px solid rgba(255,255,255,0.7)", flexShrink: 0 }} />
        )}
      </div>
      <div style={{ padding: "10px 52px 44px" }}>
        {profile.summary && (<><H>Profile</H><div style={{ ...t.body, fontSize: 11.5 }}>{profile.summary}</div></>)}
        {sections.filter((s) => s.visible && s.items.length).map((s) => (
          <div key={s.id}><H>{s.title}</H><SectionBody section={s} t={t} /></div>
        ))}
      </div>
    </div>
  );
}
