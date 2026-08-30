import { HEADING_TRACKING } from "../../constants.js";
import { contactBits } from "../../utils/helpers.js";
import SectionBody from "./SectionBody.jsx";

export default function MinimalTemplate({ data, design, font }) {
  const { profile, sections } = data;
  const acc = design.accent;
  const t = {
    itemTitle: { fontSize: 12.5, fontWeight: 600, color: "#161616" },
    itemSub: { fontSize: 11.5, color: "#555", marginTop: 1 },
    meta: { fontSize: 10.5, color: "#999", whiteSpace: "nowrap" },
    body: { fontSize: 11, color: "#333", lineHeight: 1.55 },
    skillsMode: "chips",
    chip: { fontSize: 10.5, padding: "3px 10px", borderRadius: 99, color: "#444", border: "1px solid #d8d8d8" },
  };
  const H = ({ children }) => (
    <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: HEADING_TRACKING, textTransform: "uppercase", color: "#9a9a9a", margin: "24px 0 10px" }}>{children}</div>
  );
  return (
    <div style={{ padding: "52px 56px", fontFamily: font, color: "#161616" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 20 }}>
        <div>
          <div style={{ fontSize: 30, fontWeight: 300, letterSpacing: 0.5 }}>{profile.name || "Your Name"}</div>
          {profile.title && <div style={{ fontSize: 12.5, color: acc, marginTop: 4, fontWeight: 500 }}>{profile.title}</div>}
        </div>
        {design.showPhoto && profile.photo && (
          <img src={profile.photo} alt="" style={{ width: 68, height: 68, objectFit: "cover", borderRadius: "50%" }} />
        )}
      </div>
      <div style={{ fontSize: 10.5, color: "#777", marginTop: 12, paddingBottom: 16, borderBottom: "1px solid #e4e4e4", lineHeight: 1.7 }}>
        {contactBits(profile).join("  ·  ")}
      </div>
      {profile.summary && (<><H>About</H><div style={{ ...t.body, fontSize: 11.5, maxWidth: 560 }}>{profile.summary}</div></>)}
      {sections.filter((s) => s.visible && s.items.length).map((s) => (
        <div key={s.id}><H>{s.title}</H><SectionBody section={s} t={t} /></div>
      ))}
    </div>
  );
}
