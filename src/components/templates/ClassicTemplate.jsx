import { HEADING_TRACKING } from "../../constants.js";
import { contactBits } from "../../utils/helpers.js";
import SectionBody from "./SectionBody.jsx";

export default function ClassicTemplate({ data, design, font }) {
  const { profile, sections } = data;
  const acc = design.accent;
  const t = {
    itemTitle: { fontSize: 12.5, fontWeight: 700, color: "#1a1a1a" },
    itemSub: { fontSize: 11.5, color: "#3c3c3c", marginTop: 1 },
    meta: { fontSize: 10.5, color: "#666", whiteSpace: "nowrap" },
    body: { fontSize: 11, color: "#2c2c2c", lineHeight: 1.5 },
    skillsMode: "inline",
  };
  const H = ({ children }) => (
    <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: HEADING_TRACKING, textTransform: "uppercase", color: acc, borderBottom: `1.5px solid ${acc}`, paddingBottom: 4, margin: "18px 0 10px" }}>{children}</div>
  );
  return (
    <div style={{ padding: "44px 52px", fontFamily: font, color: "#1a1a1a" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 20 }}>
        <div>
          <div style={{ fontSize: 27, fontWeight: 800, letterSpacing: 0.3 }}>{profile.name || "Your Name"}</div>
          {profile.title && <div style={{ fontSize: 13, color: acc, fontWeight: 600, marginTop: 2 }}>{profile.title}</div>}
          <div style={{ fontSize: 10.5, color: "#555", marginTop: 8, lineHeight: 1.6 }}>{contactBits(profile).join("   •   ")}</div>
        </div>
        {design.showPhoto && profile.photo && (
          <img src={profile.photo} alt="" style={{ width: 74, height: 74, objectFit: "cover", borderRadius: 4 }} />
        )}
      </div>
      {profile.summary && (<><H>Profile</H><div style={{ ...t.body, fontSize: 11.5 }}>{profile.summary}</div></>)}
      {sections.filter((s) => s.visible && s.items.length).map((s) => (
        <div key={s.id}><H>{s.title}</H><SectionBody section={s} t={t} /></div>
      ))}
    </div>
  );
}
