import { GripVertical } from "lucide-react";
import { C } from "../../constants.js";

export const inputStyle = {
  width: "100%", boxSizing: "border-box", background: C.panel2, color: C.text,
  border: `1px solid ${C.border}`, borderRadius: 6, padding: "8px 10px",
  fontSize: 13, outline: "none", fontFamily: "inherit",
};

export function Input({ label, value, onChange, placeholder, half }) {
  return (
    <label className={half ? "block" : "block col-span-2"} style={{ minWidth: 0 }}>
      {label && <span style={{ fontSize: 11, color: C.dim, display: "block", marginBottom: 4 }}>{label}</span>}
      <input style={inputStyle} value={value || ""} placeholder={placeholder || ""} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function TArea({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <label className="block col-span-2">
      {label && <span style={{ fontSize: 11, color: C.dim, display: "block", marginBottom: 4 }}>{label}</span>}
      <textarea style={{ ...inputStyle, resize: "vertical" }} rows={rows} value={value || ""} placeholder={placeholder || ""} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function IconBtn({ onClick, title, children, danger }) {
  return (
    <button onClick={onClick} title={title}
      className="flex items-center justify-center rounded transition-colors flex-shrink-0"
      style={{ width: 26, height: 26, color: danger ? C.red : C.dim, background: "transparent", border: "none", cursor: "pointer" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = C.panel2)}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
      {children}
    </button>
  );
}

export function Grip({ onStart, onEnd }) {
  return (
    <div draggable
      onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", ""); } catch (_) {} onStart(); }}
      onDragEnd={() => onEnd && onEnd()}
      title="Drag to reorder"
      className="flex items-center flex-shrink-0"
      style={{ cursor: "grab", color: C.faint, padding: "2px 1px" }}>
      <GripVertical size={14} />
    </div>
  );
}

export function Toggle({ on, onClick }) {
  return (
    <button onClick={onClick} className="rounded-full relative flex-shrink-0"
      style={{ width: 42, height: 24, background: on ? C.brass : C.panel2, border: `1px solid ${C.border}`, cursor: "pointer" }}>
      <span className="absolute rounded-full" style={{ width: 18, height: 18, top: 2, left: on ? 20 : 2, background: on ? "#17181c" : C.dim, transition: "left .15s" }} />
    </button>
  );
}
