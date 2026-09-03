import { A4_W, A4_H, FONTS, ATS_TITLES } from "../../constants.js";
import ClassicTemplate from "./ClassicTemplate.jsx";
import ExecutiveTemplate from "./ExecutiveTemplate.jsx";
import MinimalTemplate from "./MinimalTemplate.jsx";
import SidebarTemplate from "./SidebarTemplate.jsx";

export default function CVDocument({ data, design }) {
  // ATS mode: force single-column Classic, hide photo, normalize section titles
  const d = design.atsMode ? { ...design, template: "classic", showPhoto: false } : design;
  const dt = design.atsMode
    ? { ...data, sections: data.sections.map((s) => ({ ...s, title: ATS_TITLES[s.type] || s.title })) }
    : data;
  const font = FONTS.find((f) => f.id === d.font)?.stack || FONTS[0].stack;
  const props = { data: dt, design: d, font };
  return (
    <div className="cv-sheet" style={{
      width: A4_W, minHeight: A4_H, background: "#ffffff", boxSizing: "border-box",
      WebkitPrintColorAdjust: "exact", printColorAdjust: "exact",
      /* Substituted glyphs have no Unicode codepoint, so a PDF writer that
         reverse-maps glyph -> character cannot resolve them and records U+FFFD
         instead. Firefox does exactly this: "+421" and "9:16" arrive in the
         text layer as replacement characters, because Inter's `calt` raises
         punctuation next to figures (plus.case, colon.case) and none of its 27
         punctuation alternates carry a codepoint. Space Grotesk and Source
         Serif 4 have the same hole in `liga` — every fi/fl ligature glyph is
         codepoint-less, which would silently break "Certifications".
         Turning both off costs nothing an ATS cares about. */
      fontVariantLigatures: "none",
      fontFeatureSettings: '"calt" 0, "liga" 0, "clig" 0, "dlig" 0',
    }}>
      {d.template === "executive" ? <ExecutiveTemplate {...props} />
        : d.template === "sidebar" ? <SidebarTemplate {...props} />
        : d.template === "minimal" ? <MinimalTemplate {...props} />
        : <ClassicTemplate {...props} />}
    </div>
  );
}
