import { ATS_TITLES } from "../constants.js";

export const uid = () => Math.random().toString(36).slice(2, 10);

export const hexToRgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
export const toBullets = (t) => (t || "").split("\n").map((s) => s.trim()).filter(Boolean);
export const range = (a, b) => [a, b].filter(Boolean).join(" – ");
export const initials = (name) =>
  (name || "CV").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
export const contactBits = (p) => [p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean);
export const effTitle = (s, ats) => (ats ? (ATS_TITLES[s.type] || s.title) : s.title);

export const download = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
};
