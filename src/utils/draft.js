import { FONTS, TEMPLATES, DEFAULT_DESIGN, ATS_TITLES } from "../constants.js";
import { uid } from "./helpers.js";
import { newItem } from "./sampleData.js";

/* Drafts arrive from localStorage and from user-supplied JSON files. Neither is
   trusted: a missing `items` array or a section without a type used to throw
   during render and blank the page. Everything below coerces to the shape the
   editor and templates expect, or gives up and returns null. */

const SECTION_TYPES = ["experience", "education", "skills", "languages", "certifications", "custom"];
const HEX = /^#[0-9a-fA-F]{6}$/;

const str = (v) => (typeof v === "string" ? v : "");

// Duplicate ids break React keys and make patch/remove hit several entries at once.
const takeId = (raw, seen) => {
  let id = str(raw);
  while (!id || seen.has(id)) id = uid();
  seen.add(id);
  return id;
};

const normalizeItem = (type, raw, seen) => {
  const base = newItem(type);
  const out = { ...base, id: takeId(raw.id, seen) };
  Object.keys(base).forEach((k) => {
    if (k === "id") return;
    if (k === "level" && type === "skills") {
      const n = Math.round(Number(raw.level));
      out.level = Number.isFinite(n) && raw.level !== "" && raw.level != null
        ? Math.min(5, Math.max(1, n))
        : base.level;
    } else {
      out[k] = str(raw[k]);
    }
  });
  return out;
};

export function normalizeData(raw) {
  if (!raw || typeof raw !== "object") return null;
  const p = raw.profile;
  if (!p || typeof p !== "object" || !Array.isArray(raw.sections)) return null;

  const sectionIds = new Set();
  return {
    profile: {
      name: str(p.name), title: str(p.title), email: str(p.email), phone: str(p.phone),
      location: str(p.location), website: str(p.website), linkedin: str(p.linkedin),
      summary: str(p.summary),
      photo: str(p.photo).startsWith("data:image/") ? p.photo : null,
    },
    sections: raw.sections
      .filter((s) => s && typeof s === "object")
      .map((s) => {
        const type = SECTION_TYPES.includes(s.type) ? s.type : "custom";
        const itemIds = new Set();
        return {
          id: takeId(s.id, sectionIds),
          type,
          title: str(s.title) || ATS_TITLES[type] || "Section",
          visible: s.visible !== false,
          items: (Array.isArray(s.items) ? s.items : [])
            .filter((it) => it && typeof it === "object")
            .map((it) => normalizeItem(type, it, itemIds)),
        };
      }),
  };
}

export function normalizeDesign(raw) {
  const d = raw && typeof raw === "object" ? raw : {};
  return {
    template: TEMPLATES.some((t) => t.id === d.template) ? d.template : DEFAULT_DESIGN.template,
    accent: HEX.test(str(d.accent)) ? d.accent : DEFAULT_DESIGN.accent,
    font: FONTS.some((f) => f.id === d.font) ? d.font : DEFAULT_DESIGN.font,
    showPhoto: d.showPhoto !== false,
    atsMode: d.atsMode === true,
  };
}

// Used to decide whether replacing the draft needs a confirmation step.
export const hasContent = (data) =>
  Object.entries(data.profile).some(([k, v]) => k !== "photo" && str(v).trim()) ||
  !!data.profile.photo ||
  data.sections.some((s) => s.items.length > 0);
