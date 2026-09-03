import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import {
  Plus, Trash2, ChevronUp, ChevronDown, Eye, EyeOff, Download,
  User, Palette, FileText, Sparkles, Eraser, Camera, X, Info,
  AlertCircle, AlertTriangle, Lightbulb, ClipboardCheck,
  ShieldCheck, Wand2, Loader2, Copy, Upload, FileDown, FileJson, FileType, Check
} from "lucide-react";

import { A4_W, A4_H, STORE_KEY, C, ACCENTS, FONTS, TEMPLATES, ATS_DOT, ATS_TITLES, DEFAULT_DESIGN } from "../constants.js";
import { uid, hexToRgba, contactBits, effTitle, download } from "../utils/helpers.js";
import { lintCV } from "../utils/lint.js";
import { matchJD } from "../utils/keywords.js";
import { toPlainText, cvToDocHtml, DOC_HEADER } from "../utils/textExport.js";
import { emptyData, sampleData, newItem } from "../utils/sampleData.js";
import { normalizeData, normalizeDesign, hasContent } from "../utils/draft.js";
import { resizePhoto, isQuotaError, MAX_UPLOAD_BYTES } from "../utils/photo.js";
import CVDocument from "./templates/CVDocument.jsx";
import { Input, TArea, IconBtn, Grip, Toggle, inputStyle } from "./editor/primitives.jsx";
import ItemEditor from "./editor/ItemEditor.jsx";

const AI_MODEL = "claude-opus-4-8";

/* The key is inlined into the bundle at build time, so the hosted demo ships
   without one and the feature is presented as unavailable rather than broken.
   Everything else on this page runs locally and works either way. */
const AI_ENABLED = !!import.meta.env.VITE_ANTHROPIC_API_KEY;

function ConfirmDialog({ request, onCancel, onConfirm }) {
  useEffect(() => {
    if (!request) return;
    const onKey = (e) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [request, onCancel]);

  if (!request) return null;
  return (
    <div className="fixed inset-0 flex items-center justify-center p-4"
      style={{ zIndex: 100, background: "rgba(0,0,0,0.55)" }} onClick={onCancel}>
      <div onClick={(e) => e.stopPropagation()} className="rounded-lg p-5"
        style={{ background: C.panel2, border: `1px solid ${C.border}`, maxWidth: 420, boxShadow: "0 18px 50px rgba(0,0,0,0.6)" }}>
        <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 15, marginBottom: 8 }}>{request.title}</div>
        <div style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.6, marginBottom: 16 }}>{request.body}</div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCancel} className="px-3 py-1.5 rounded-md text-sm"
            style={{ background: "transparent", color: C.dim, border: `1px solid ${C.border}`, cursor: "pointer" }}>
            Cancel
          </button>
          <button onClick={onConfirm} autoFocus className="px-3 py-1.5 rounded-md text-sm font-semibold"
            style={{ background: C.red, color: "#17181c", border: "none", cursor: "pointer" }}>
            {request.label}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CVStudio() {
  const [data, setData] = useState(sampleData);
  const [design, setDesign] = useState(DEFAULT_DESIGN);
  const [tab, setTab] = useState("content");
  const [open, setOpen] = useState({});
  const [exportOpen, setExportOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [jd, setJd] = useState("");
  const [match, setMatch] = useState(null);
  const [ai, setAi] = useState({});
  const [ptOpen, setPtOpen] = useState(false);
  const [save, setSave] = useState({ status: "idle", message: "" });
  const [confirm, setConfirm] = useState(null);
  const photoRef = useRef(null);
  const jsonRef = useRef(null);
  const drag = useRef(null);
  const loadedRef = useRef(false);
  const statusTimer = useRef(null);

  const flash = (m) => {
    setStatus(m);
    if (statusTimer.current) clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatus(""), 2500);
  };

  /* ---- destructive actions ----
     Replacing the draft has no undo and the autosave overwrites the stored copy
     ~800ms later, so anything that discards work asks first. Nothing to lose on
     an empty editor, so skip the prompt there. */
  const closeConfirm = useCallback(() => setConfirm(null), []);
  const askReplace = (title, body, label, action) => {
    if (!hasContent(data)) { action(); return; }
    setConfirm({ title, body, label, action });
  };
  const runConfirm = () => {
    const action = confirm && confirm.action;
    setConfirm(null);
    if (action) action();
  };

  /* ---- persistence (localStorage, private to this browser) ---- */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        const restored = normalizeData(s && s.data);
        if (restored) {
          setData(restored);
          setDesign(normalizeDesign(s.design));
        }
      }
    } catch (_) { /* no saved draft yet */ }
    loadedRef.current = true;
  }, []);

  useEffect(() => {
    if (!loadedRef.current) return;
    // Returning the same object when already pending lets React skip a render.
    setSave((s) => (s.status === "pending" ? s : { status: "pending", message: "" }));
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ data, design }));
        setSave({ status: "saved", message: "" });
      } catch (err) {
        setSave({
          status: "error",
          message: isQuotaError(err)
            ? "Browser storage is full, so your work is no longer being saved automatically." +
              (data.profile.photo ? " Removing the photo usually frees enough space." : "")
            : "Autosave failed, so your work is only held in this tab.",
        });
      }
    }, 800);
    return () => clearTimeout(t);
  }, [data, design]);

  /* ---- state helpers ---- */
  const setProfile = (patch) => setData((d) => ({ ...d, profile: { ...d.profile, ...patch } }));
  const setSections = (fn) => setData((d) => ({ ...d, sections: fn(d.sections) }));
  const patchItem = (sid, iid, patch) =>
    setSections((ss) => ss.map((s) => s.id !== sid ? s : { ...s, items: s.items.map((it) => it.id === iid ? { ...it, ...patch } : it) }));
  const addItem = (sid, type) => setSections((ss) => ss.map((s) => s.id === sid ? { ...s, items: [...s.items, newItem(type)] } : s));
  const removeItem = (sid, iid) => setSections((ss) => ss.map((s) => s.id === sid ? { ...s, items: s.items.filter((it) => it.id !== iid) } : s));
  const moveItem = (sid, iid, dir) => setSections((ss) => ss.map((s) => {
    if (s.id !== sid) return s;
    const i = s.items.findIndex((it) => it.id === iid), j = i + dir;
    if (i < 0 || j < 0 || j >= s.items.length) return s;
    const items = [...s.items]; [items[i], items[j]] = [items[j], items[i]];
    return { ...s, items };
  }));
  const moveSection = (sid, dir) => setSections((ss) => {
    const i = ss.findIndex((s) => s.id === sid), j = i + dir;
    if (i < 0 || j < 0 || j >= ss.length) return ss;
    const arr = [...ss]; [arr[i], arr[j]] = [arr[j], arr[i]];
    return arr;
  });
  const toggleSection = (sid) => setSections((ss) => ss.map((s) => s.id === sid ? { ...s, visible: !s.visible } : s));
  const renameSection = (sid, title) => setSections((ss) => ss.map((s) => s.id === sid ? { ...s, title } : s));
  const deleteSection = (sid) => setSections((ss) => ss.filter((s) => s.id !== sid));
  const addCustomSection = () => setSections((ss) => [...ss, { id: uid(), type: "custom", title: "Projects", visible: true, items: [newItem("custom")] }]);
  const addSkill = (name) => setSections((ss) => {
    if (!ss.some((s) => s.type === "skills"))
      return [...ss, { id: uid(), type: "skills", title: "Skills", visible: true, items: [{ id: uid(), name, level: 3 }] }];
    return ss.map((s) => s.type !== "skills" ? s
      : s.items.some((i) => (i.name || "").toLowerCase() === name.toLowerCase()) ? s
      : { ...s, items: [...s.items, { id: uid(), name, level: 3 }] });
  });

  /* ---- drag & drop ----
     Item rows sit inside the section card, and the card's onDragOver enables
     dropping for section drags — so a section dropped over an item area fires
     the item handler first. Neither handler may clear `drag` until it has
     confirmed the drop is its own, or the bubbled handler finds nothing left. */
  const endDrag = () => { drag.current = null; };
  const dropSection = (targetId) => {
    const d = drag.current;
    if (!d || d.kind !== "section" || d.id === targetId) return;
    drag.current = null;
    setSections((ss) => {
      const from = ss.findIndex((x) => x.id === d.id), to = ss.findIndex((x) => x.id === targetId);
      if (from < 0 || to < 0) return ss;
      const arr = [...ss]; const [m] = arr.splice(from, 1); arr.splice(to, 0, m);
      return arr;
    });
  };
  const dropItem = (e, sid, targetId) => {
    const d = drag.current;
    if (!d || d.kind !== "item" || d.sid !== sid || d.id === targetId) return;
    drag.current = null;
    e.stopPropagation();
    setSections((ss) => ss.map((s) => {
      if (s.id !== sid) return s;
      const from = s.items.findIndex((i) => i.id === d.id), to = s.items.findIndex((i) => i.id === targetId);
      if (from < 0 || to < 0) return s;
      const items = [...s.items]; const [m] = items.splice(from, 1); items.splice(to, 0, m);
      return { ...s, items };
    }));
  };

  /* ---- photo ---- */
  const onPhoto = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) { flash("That file is not an image"); return; }
    if (f.size > MAX_UPLOAD_BYTES) { flash("That image is too large to process"); return; }
    resizePhoto(f)
      .then((photo) => { setProfile({ photo }); flash("Photo added"); })
      .catch(() => flash("That image could not be read"));
  };

  /* ---- exports ---- */
  const fileBase = () => ((data.profile.name || "cv").trim().replace(/\s+/g, "-").toLowerCase() || "cv");
  // Printing before the faces are ready makes the browser fall back and
  // synthesize the heavier weights, which it then draws as outlines instead of
  // text — the CV looks right and its headings vanish from the text layer.
  const exportPDF = async () => {
    setExportOpen(false);
    try { await document.fonts.ready; } catch (_) { /* older browsers: print anyway */ }
    window.print();
  };
  const exportDoc = () => {
    setExportOpen(false);
    const html = DOC_HEADER + cvToDocHtml(data, design.atsMode) + "</body></html>";
    download(new Blob([String.fromCharCode(0xfeff), html], { type: "application/msword" }), fileBase() + ".doc");
    flash("Word file downloaded");
  };
  const exportTxt = () => {
    setExportOpen(false);
    download(new Blob([toPlainText(data, design.atsMode)], { type: "text/plain;charset=utf-8" }), fileBase() + ".txt");
    flash("Plain text downloaded");
  };
  const exportJSON = () => {
    setExportOpen(false);
    download(new Blob([JSON.stringify({ data, design }, null, 2)], { type: "application/json" }), fileBase() + "-draft.json");
    flash("Draft saved as JSON");
  };
  const importJSON = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const s = JSON.parse(r.result);
        const imported = normalizeData(s && s.data);
        if (!imported) { flash("Invalid draft file"); return; }
        askReplace(
          "Import this draft?",
          "The imported draft replaces everything currently in the editor.",
          "Import",
          () => { setData(imported); setDesign(normalizeDesign(s.design)); flash("Draft imported"); },
        );
      } catch (_) { flash("Invalid draft file"); }
    };
    r.readAsText(f);
    e.target.value = "";
    setExportOpen(false);
  };
  const copyPT = async () => {
    try { await navigator.clipboard.writeText(toPlainText(data, design.atsMode)); flash("Copied to clipboard"); }
    catch (_) { flash("Copy blocked — use download"); }
  };

  /* ---- JD tailoring ---- */
  const analyzeJD = () => setMatch(matchJD(jd, data));
  const runAI = async () => {
    if (!AI_ENABLED) return;
    setAi({ loading: true });
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: AI_MODEL,
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: "You are an expert CV coach. Tailor this CV to the job description.\n\nCV (plain text):\n" +
              toPlainText(data, true).slice(0, 5000) +
              "\n\nJOB DESCRIPTION:\n" + jd.slice(0, 4000) +
              "\n\nRespond with RAW minified JSON only — no markdown, no fences, no preamble. Shape: {\"summary\":\"improved 2-3 sentence professional summary tailored to this job\",\"bullets\":[{\"original\":\"exact existing bullet\",\"improved\":\"stronger rewrite with action verb and measurable result\"}],\"add_keywords\":[\"keyword\"],\"note\":\"one sentence of overall advice\"}. Max 4 bullets (pick the weakest), max 8 keywords genuinely missing from the CV.",
          }],
        }),
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const out = await res.json();
      const text = (out.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      setAi({ result: parsed });
    } catch (_) {
      setAi({ error: "Analysis failed — check the job description and try again." });
    }
  };

  /* ---- preview scaling ---- */
  const wrapRef = useRef(null);
  const innerRef = useRef(null);
  const [scale, setScale] = useState(0.5);
  const [contentH, setContentH] = useState(A4_H);

  useEffect(() => {
    const update = () => {
      if (wrapRef.current && wrapRef.current.clientWidth > 0) setScale(Math.min((wrapRef.current.clientWidth - 24) / A4_W, 1));
      if (innerRef.current && innerRef.current.offsetHeight > 0) setContentH(Math.max(innerRef.current.offsetHeight, A4_H));
    };
    update();
    window.addEventListener("resize", update);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (ro && innerRef.current) ro.observe(innerRef.current);
    return () => { window.removeEventListener("resize", update); if (ro) ro.disconnect(); };
  }, [tab]);

  const pages = Math.max(1, Math.ceil(contentH / A4_H));
  const issues = useMemo(() => lintCV(data, pages), [data, pages]);
  const problemCount = issues.filter((i) => i.severity !== "tip").length;
  const tpl = TEMPLATES.find((x) => x.id === design.template);

  const TabBtn = ({ id, icon, label, mobileOnly, badge }) => (
    <button onClick={() => setTab(id)}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${mobileOnly ? "lg:hidden" : ""}`}
      style={{ background: tab === id ? C.panel2 : "transparent", color: tab === id ? C.brass : C.dim, border: `1px solid ${tab === id ? C.border : "transparent"}`, cursor: "pointer" }}>
      {icon}{label}
      {badge > 0 && (
        <span className="rounded-full flex items-center justify-center" style={{ minWidth: 17, height: 17, fontSize: 10, fontWeight: 700, background: C.red, color: "#17181c", padding: "0 4px" }}>{badge}</span>
      )}
    </button>
  );

  const MenuItem = ({ icon: Ic, label, hint, onClick }) => (
    <button onClick={onClick} className="flex items-center gap-2.5 w-full px-3 py-2 text-left"
      style={{ background: "transparent", border: "none", color: C.text, fontSize: 13, cursor: "pointer" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = C.panel)}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
      <Ic size={15} color={C.brass} />
      <span className="flex-1">{label}</span>
      {hint && <span style={{ fontSize: 10, color: C.faint }}>{hint}</span>}
    </button>
  );

  const sevMeta = {
    error: { icon: AlertCircle, color: C.red, label: "Errors" },
    warn: { icon: AlertTriangle, color: C.amber, label: "Warnings" },
    tip: { icon: Lightbulb, color: C.faint, label: "Suggestions" },
  };

  return (
    <div className="app-root" style={{ background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "'Inter','Segoe UI',sans-serif" }}>
      <style>{`
        ::placeholder { color: ${C.faint}; }
        select option { background: ${C.panel2}; }
        .print-only { display: none; }
        @media print {
          @page { size: A4; margin: 0; }
          html, body { background: #fff !important; margin: 0 !important; }
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          /* The preview sheet is a fixed 794x1123px so it looks like A4 on
             screen, but A4 at 96dpi is 793.3x1122.6px. Those numbers overflow
             the printable box by a fraction of a pixel, and that sliver is
             emitted as a blank trailing page. On paper the @page box already
             defines the geometry, so drop the fixed size and let content flow:
             a one-page CV yields one page, a genuinely long one paginates
             normally. */
          .cv-sheet { width: auto !important; min-height: 0 !important; }
          .app-root { min-height: 0 !important; }
        }
      `}</style>

      {/* PRINT COPY */}
      <div className="print-only"><CVDocument data={data} design={design} /></div>

      <div className="no-print">
        <ConfirmDialog request={confirm} onCancel={closeConfirm} onConfirm={runConfirm} />

        {save.status === "error" && (
          <div className="fixed flex items-start gap-2.5 px-4 py-3 rounded-lg"
            style={{ zIndex: 90, left: 16, bottom: 16, maxWidth: 470, background: C.panel2, border: `1px solid ${hexToRgba(C.red, 0.5)}`, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
            <AlertTriangle size={15} color={C.red} style={{ flexShrink: 0, marginTop: 1 }} />
            <span style={{ fontSize: 11.5, color: C.text, lineHeight: 1.55 }}>
              {save.message} Export a JSON draft to keep it.
            </span>
            <button onClick={exportJSON} className="px-2.5 py-1 rounded-md text-xs font-semibold flex-shrink-0"
              style={{ background: C.brass, color: "#17181c", border: "none", cursor: "pointer" }}>
              Export draft
            </button>
          </div>
        )}

        {/* ---- top bar ---- */}
        <div className="flex items-center justify-between px-4 py-3 flex-wrap gap-2" style={{ borderBottom: `1px solid ${C.border}`, background: C.panel }}>
          <div className="flex items-center gap-3">
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 17, letterSpacing: 0.5 }}>
              CV<span style={{ color: C.brass }}> Studio</span>
            </div>
            <div className="hidden sm:block" style={{ fontSize: 11, color: C.faint }}>
              {design.atsMode ? "ATS mode" : tpl?.name} · {pages} page{pages > 1 ? "s" : ""}
              {save.status === "saved" && <span> · <Check size={10} className="inline" style={{ color: C.green }} /> saved</span>}
              {save.status === "error" && <span style={{ color: C.red }}> · not saved</span>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {status && <span style={{ fontSize: 11, color: C.brass }}>{status}</span>}
            <button onClick={() => askReplace(
              "Load sample content?",
              "This replaces everything in the editor with the example CV. Your current draft cannot be recovered afterwards — export it as JSON first if you want to keep it.",
              "Load sample",
              () => { setData(sampleData()); setMatch(null); setAi({}); flash("Sample loaded"); },
            )} title="Load sample content"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm"
              style={{ background: "transparent", color: C.dim, border: `1px solid ${C.border}`, cursor: "pointer" }}>
              <Sparkles size={14} /><span className="hidden sm:inline">Sample</span>
            </button>
            <button onClick={() => askReplace(
              "Clear the whole CV?",
              "Every section, entry and personal detail is deleted. This cannot be undone — export a JSON draft first if you might want it back.",
              "Clear everything",
              () => { setData(emptyData()); setMatch(null); setAi({}); flash("Cleared"); },
            )} title="Clear everything"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm"
              style={{ background: "transparent", color: C.dim, border: `1px solid ${C.border}`, cursor: "pointer" }}>
              <Eraser size={14} /><span className="hidden sm:inline">Clear</span>
            </button>
            <div className="relative">
              <button onClick={() => setExportOpen((o) => !o)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-md text-sm font-semibold"
                style={{ background: C.brass, color: "#17181c", border: "none", cursor: "pointer" }}>
                <Download size={15} /> Export
              </button>
              {exportOpen && (
                <>
                  <div className="fixed inset-0" style={{ zIndex: 40 }} onClick={() => setExportOpen(false)} />
                  <div className="absolute right-0 mt-1 rounded-lg py-1" style={{ zIndex: 50, background: C.panel2, border: `1px solid ${C.border}`, width: 250, boxShadow: "0 10px 34px rgba(0,0,0,0.55)" }}>
                    <MenuItem icon={FileText} label="PDF" hint="via print dialog" onClick={exportPDF} />
                    <MenuItem icon={FileType} label="Word (.doc)" hint="safest for strict ATS" onClick={exportDoc} />
                    <MenuItem icon={FileDown} label="Plain text (.txt)" hint="parse check" onClick={exportTxt} />
                    <div style={{ height: 1, background: C.borderSoft, margin: "4px 0" }} />
                    <MenuItem icon={FileJson} label="Save draft (.json)" onClick={exportJSON} />
                    <MenuItem icon={Upload} label="Import draft (.json)" onClick={() => jsonRef.current && jsonRef.current.click()} />
                    <div style={{ fontSize: 10, color: C.faint, padding: "6px 12px 4px", lineHeight: 1.5 }}>
                      In the print dialog choose <span style={{ color: C.dim }}>Save as PDF</span>. Do not pick
                      “Microsoft Print to PDF” or a physical printer driver — those rasterise the page into an
                      image, leaving an ATS with no text to read at all.
                    </div>
                  </div>
                </>
              )}
            </div>
            <input ref={jsonRef} type="file" accept="application/json,.json" onChange={importJSON} style={{ display: "none" }} />
          </div>
        </div>

        {/* ---- tabs ---- */}
        <div className="flex gap-1 px-4 py-2 flex-wrap" style={{ borderBottom: `1px solid ${C.borderSoft}` }}>
          <TabBtn id="content" icon={<FileText size={14} />} label="Content" />
          <TabBtn id="design" icon={<Palette size={14} />} label="Design" />
          <TabBtn id="review" icon={<ClipboardCheck size={14} />} label="Review" badge={problemCount} />
          <TabBtn id="preview" icon={<Eye size={14} />} label="Preview" mobileOnly />
        </div>

        <div className="lg:grid" style={{ gridTemplateColumns: "440px 1fr" }}>
          {/* ============ LEFT: editor ============ */}
          <div className={`${tab === "preview" ? "hidden" : "block"} lg:block p-4 overflow-y-auto`}
            style={{ borderRight: `1px solid ${C.borderSoft}`, maxHeight: "calc(100vh - 106px)" }}>

            {/* -------- CONTENT -------- */}
            {tab === "content" && (
              <div>
                <div className="rounded-lg p-4 mb-3" style={{ background: C.panel, border: `1px solid ${C.borderSoft}` }}>
                  <div className="flex items-center gap-2 mb-3" style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 14 }}>
                    <User size={15} color={C.brass} /> Personal information
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div onClick={() => photoRef.current && photoRef.current.click()}
                      className="flex items-center justify-center rounded-full overflow-hidden flex-shrink-0"
                      style={{ width: 62, height: 62, background: C.panel2, border: `1.5px dashed ${C.border}`, cursor: "pointer" }}>
                      {data.profile.photo
                        ? <img src={data.profile.photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        : <Camera size={20} color={C.faint} />}
                    </div>
                    <div>
                      <button onClick={() => photoRef.current && photoRef.current.click()}
                        className="px-3 py-1.5 rounded-md text-xs font-medium"
                        style={{ background: C.panel2, color: C.text, border: `1px solid ${C.border}`, cursor: "pointer" }}>
                        Upload photo
                      </button>
                      {data.profile.photo && (
                        <button onClick={() => setProfile({ photo: null })} className="ml-2 px-2 py-1.5 rounded-md text-xs"
                          style={{ background: "transparent", color: C.dim, border: "none", cursor: "pointer" }}>
                          <X size={12} className="inline" /> Remove
                        </button>
                      )}
                      <div style={{ fontSize: 10.5, color: C.faint, marginTop: 5 }}>
                        {design.atsMode ? "Hidden while ATS mode is on" : "Optional — skip for US applications"}
                      </div>
                    </div>
                    <input ref={photoRef} type="file" accept="image/*" onChange={onPhoto} style={{ display: "none" }} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input half label="Full name" value={data.profile.name} onChange={(v) => setProfile({ name: v })} placeholder="Jakub Novák" />
                    <Input half label="Professional title" value={data.profile.title} onChange={(v) => setProfile({ title: v })} placeholder="Full-Stack Developer" />
                    <Input half label="Email" value={data.profile.email} onChange={(v) => setProfile({ email: v })} placeholder="you@email.com" />
                    <Input half label="Phone" value={data.profile.phone} onChange={(v) => setProfile({ phone: v })} placeholder="+421 900 123 456" />
                    <Input half label="Location" value={data.profile.location} onChange={(v) => setProfile({ location: v })} placeholder="Bratislava, Slovakia" />
                    <Input half label="Website" value={data.profile.website} onChange={(v) => setProfile({ website: v })} placeholder="yoursite.dev" />
                    <Input label="LinkedIn" value={data.profile.linkedin} onChange={(v) => setProfile({ linkedin: v })} placeholder="linkedin.com/in/you" />
                    <TArea label="Professional summary — 2–3 sentences tailored to the job" rows={4}
                      value={data.profile.summary} onChange={(v) => setProfile({ summary: v })}
                      placeholder="Full-stack developer with 5+ years of experience…" />
                  </div>
                </div>

                {data.sections.map((s) => (
                  <div key={s.id} className="rounded-lg mb-3"
                    onDragOver={(e) => { if (drag.current && drag.current.kind === "section") e.preventDefault(); }}
                    onDrop={() => dropSection(s.id)}
                    style={{ background: C.panel, border: `1px solid ${C.borderSoft}`, opacity: s.visible ? 1 : 0.55 }}>
                    <div className="flex items-center gap-1 px-3 py-2.5" style={{ borderBottom: open[s.id] === false ? "none" : `1px solid ${C.borderSoft}` }}>
                      <Grip onStart={() => { drag.current = { kind: "section", id: s.id }; }} onEnd={endDrag} />
                      <button onClick={() => setOpen((o) => ({ ...o, [s.id]: o[s.id] === false ? true : false }))}
                        style={{ background: "none", border: "none", color: C.dim, cursor: "pointer", padding: 2 }}>
                        {open[s.id] === false ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
                      </button>
                      <input value={design.atsMode ? effTitle(s, true) : s.title}
                        onChange={(e) => renameSection(s.id, e.target.value)}
                        disabled={design.atsMode && !!ATS_TITLES[s.type]}
                        title={design.atsMode && ATS_TITLES[s.type] ? "Title standardized by ATS mode" : "Rename section"}
                        style={{ background: "transparent", border: "none", outline: "none", color: C.text, fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 14, flex: 1, minWidth: 0 }} />
                      <IconBtn title="Move section up" onClick={() => moveSection(s.id, -1)}><ChevronUp size={15} /></IconBtn>
                      <IconBtn title="Move section down" onClick={() => moveSection(s.id, 1)}><ChevronDown size={15} /></IconBtn>
                      <IconBtn title={s.visible ? "Hide section" : "Show section"} onClick={() => toggleSection(s.id)}>
                        {s.visible ? <Eye size={15} /> : <EyeOff size={15} />}
                      </IconBtn>
                      {s.type === "custom" && <IconBtn danger title="Delete section" onClick={() => deleteSection(s.id)}><Trash2 size={14} /></IconBtn>}
                    </div>
                    {open[s.id] !== false && (
                      <div className="p-3">
                        {s.items.map((it) => (
                          <div key={it.id}
                            onDragOver={(e) => { const d = drag.current; if (d && d.kind === "item" && d.sid === s.id) e.preventDefault(); }}
                            onDrop={(e) => dropItem(e, s.id, it.id)}>
                            <ItemEditor type={s.type} item={it}
                              patch={(p) => patchItem(s.id, it.id, p)}
                              remove={() => removeItem(s.id, it.id)}
                              move={(dir) => moveItem(s.id, it.id, dir)}
                              onGrip={() => { drag.current = { kind: "item", sid: s.id, id: it.id }; }}
                              onGripEnd={endDrag} />
                          </div>
                        ))}
                        <button onClick={() => addItem(s.id, s.type)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium w-full justify-center"
                          style={{ background: "transparent", color: C.brass, border: `1px dashed ${C.brassDim}`, cursor: "pointer" }}>
                          <Plus size={13} /> Add entry
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                <button onClick={addCustomSection}
                  className="flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-medium w-full justify-center mb-6"
                  style={{ background: C.panel, color: C.text, border: `1px solid ${C.border}`, cursor: "pointer" }}>
                  <Plus size={15} color={C.brass} /> Add custom section (projects, awards…)
                </button>
              </div>
            )}

            {/* -------- DESIGN -------- */}
            {tab === "design" && (
              <div>
                {/* ATS mode */}
                <div className="flex items-center justify-between gap-3 rounded-lg px-4 py-3 mb-5"
                  style={{ background: design.atsMode ? hexToRgba(C.green, 0.08) : C.panel, border: `1px solid ${design.atsMode ? hexToRgba(C.green, 0.45) : C.borderSoft}` }}>
                  <div className="flex gap-2.5">
                    <ShieldCheck size={17} color={design.atsMode ? C.green : C.dim} style={{ flexShrink: 0, marginTop: 1 }} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>ATS mode</div>
                      <div style={{ fontSize: 10.5, color: C.faint, marginTop: 2, lineHeight: 1.5 }}>
                        Single column, no photo or graphics, standard section titles. Turn on when applying through job portals — parsers choke on columns, images and text boxes.
                      </div>
                    </div>
                  </div>
                  <Toggle on={design.atsMode} onClick={() => setDesign((d) => ({ ...d, atsMode: !d.atsMode }))} />
                </div>

                <div className="flex items-center justify-between mb-2">
                  <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 14 }}>Template</div>
                  {design.atsMode && <span style={{ fontSize: 10.5, color: C.green }}>Locked to Classic by ATS mode</span>}
                </div>
                <div className="grid grid-cols-2 gap-2 mb-5" style={{ opacity: design.atsMode ? 0.4 : 1, pointerEvents: design.atsMode ? "none" : "auto" }}>
                  {TEMPLATES.map((t) => (
                    <button key={t.id} onClick={() => setDesign((d) => ({ ...d, template: t.id }))}
                      className="rounded-lg p-3 text-left"
                      style={{ background: C.panel, cursor: "pointer", border: `1.5px solid ${design.template === t.id ? C.brass : C.borderSoft}` }}>
                      <div className="rounded overflow-hidden mb-2" style={{ height: 74, background: "#fff", position: "relative" }}>
                        {t.id === "classic" && (<div style={{ padding: 8 }}>
                          <div style={{ width: "55%", height: 7, background: "#222", borderRadius: 1 }} />
                          <div style={{ width: "80%", height: 3, background: "#bbb", marginTop: 4 }} />
                          <div style={{ width: "100%", height: 2, background: design.accent, marginTop: 8 }} />
                          <div style={{ width: "90%", height: 3, background: "#ddd", marginTop: 5 }} />
                          <div style={{ width: "85%", height: 3, background: "#ddd", marginTop: 3 }} />
                          <div style={{ width: "100%", height: 2, background: design.accent, marginTop: 8 }} />
                        </div>)}
                        {t.id === "executive" && (<><div style={{ height: 26, background: design.accent, padding: 7 }}>
                          <div style={{ width: "50%", height: 6, background: "rgba(255,255,255,0.9)", borderRadius: 1 }} /></div>
                          <div style={{ padding: 8 }}>
                            <div style={{ width: "35%", height: 4, background: design.accent, borderRadius: 1 }} />
                            <div style={{ width: "90%", height: 3, background: "#ddd", marginTop: 5 }} />
                            <div style={{ width: "80%", height: 3, background: "#ddd", marginTop: 3 }} /></div></>)}
                        {t.id === "sidebar" && (<div className="flex" style={{ height: "100%" }}>
                          <div style={{ width: "34%", background: design.accent, padding: 6 }}>
                            <div style={{ width: 18, height: 18, borderRadius: "50%", background: "rgba(255,255,255,0.55)", margin: "2px auto 8px" }} />
                            <div style={{ width: "90%", height: 3, background: "rgba(255,255,255,0.5)", margin: "0 auto 3px" }} />
                            <div style={{ width: "70%", height: 3, background: "rgba(255,255,255,0.5)", margin: "0 auto" }} /></div>
                          <div style={{ flex: 1, padding: 7 }}>
                            <div style={{ width: "60%", height: 6, background: "#222", borderRadius: 1 }} />
                            <div style={{ width: "90%", height: 3, background: "#ddd", marginTop: 6 }} />
                            <div style={{ width: "80%", height: 3, background: "#ddd", marginTop: 3 }} /></div></div>)}
                        {t.id === "minimal" && (<div style={{ padding: 9 }}>
                          <div style={{ width: "48%", height: 7, background: "#444", borderRadius: 1 }} />
                          <div style={{ width: "30%", height: 3, background: design.accent, marginTop: 4 }} />
                          <div style={{ width: "100%", height: 1, background: "#e5e5e5", marginTop: 9 }} />
                          <div style={{ width: "85%", height: 3, background: "#e0e0e0", marginTop: 7 }} />
                          <div style={{ width: "75%", height: 3, background: "#e0e0e0", marginTop: 3 }} /></div>)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span style={{ fontSize: 12.5, fontWeight: 600 }}>{t.name}</span>
                        <span className="flex items-center gap-1" title={`ATS compatibility: ${t.ats}`}>
                          <span className="rounded-full" style={{ width: 7, height: 7, background: ATS_DOT[t.ats] }} />
                          <span style={{ fontSize: 9, color: C.faint, textTransform: "uppercase", letterSpacing: 0.5 }}>ATS {t.ats}</span>
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {t.badges.map((b) => (
                          <span key={b} className="rounded" style={{ fontSize: 8.5, padding: "1.5px 6px", background: C.panel2, color: C.dim, border: `1px solid ${C.borderSoft}`, letterSpacing: 0.3 }}>{b}</span>
                        ))}
                      </div>
                      <div style={{ fontSize: 10.5, color: C.faint, marginTop: 4, lineHeight: 1.45 }}>{t.desc}</div>
                    </button>
                  ))}
                </div>
                {!design.atsMode && tpl && tpl.ats === "low" && (
                  <div className="rounded-lg px-3 py-2.5 mb-5 flex gap-2" style={{ background: hexToRgba(C.amber, 0.08), border: `1px solid ${hexToRgba(C.amber, 0.35)}` }}>
                    <AlertTriangle size={14} color={C.amber} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span style={{ fontSize: 11, color: C.dim, lineHeight: 1.5 }}>
                      {tpl.name} is for a human reader — columns, photo and skill bars confuse ATS parsers. For job-portal applications, switch on ATS mode or use Classic.
                    </span>
                  </div>
                )}

                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 14, marginBottom: 10 }}>Accent color</div>
                <div className="flex gap-2 flex-wrap mb-5">
                  {ACCENTS.map((a) => (
                    <button key={a.id} onClick={() => setDesign((d) => ({ ...d, accent: a.color }))} title={a.name}
                      className="rounded-full"
                      style={{ width: 34, height: 34, background: a.color, cursor: "pointer", border: design.accent === a.color ? `2.5px solid ${C.brass}` : "2.5px solid transparent", outline: `1px solid ${C.border}` }} />
                  ))}
                </div>

                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 14, marginBottom: 10 }}>Typeface</div>
                <div className="grid grid-cols-3 gap-2 mb-5">
                  {FONTS.map((f) => (
                    <button key={f.id} onClick={() => setDesign((d) => ({ ...d, font: f.id }))}
                      className="rounded-lg p-3 text-center"
                      style={{ background: C.panel, cursor: "pointer", border: `1.5px solid ${design.font === f.id ? C.brass : C.borderSoft}` }}>
                      <div style={{ fontFamily: f.stack, fontSize: 17, color: C.text }}>Aa</div>
                      <div style={{ fontSize: 10.5, color: C.dim, marginTop: 3 }}>{f.name}</div>
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between rounded-lg px-4 py-3 mb-5"
                  style={{ background: C.panel, border: `1px solid ${C.borderSoft}`, opacity: design.atsMode ? 0.5 : 1 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>Show photo</div>
                    <div style={{ fontSize: 10.5, color: C.faint, marginTop: 2 }}>
                      {design.atsMode ? "Disabled by ATS mode" : "Common in EU · usually omitted in US/UK"}
                    </div>
                  </div>
                  <Toggle on={design.showPhoto && !design.atsMode} onClick={() => !design.atsMode && setDesign((d) => ({ ...d, showPhoto: !d.showPhoto }))} />
                </div>

                <div className="rounded-lg px-4 py-3 flex gap-2.5 mb-6" style={{ background: hexToRgba(C.brass, 0.07), border: `1px solid ${hexToRgba(C.brass, 0.25)}` }}>
                  <Info size={15} color={C.brass} style={{ flexShrink: 0, marginTop: 1 }} />
                  <div style={{ fontSize: 11.5, color: C.dim, lineHeight: 1.55 }}>
                    <span style={{ color: C.text, fontWeight: 600 }}>Maximizing acceptance:</span> most large companies screen CVs
                    with software before a human sees them. Use <span style={{ color: C.text }}>ATS mode</span> for portal applications,
                    keep it to 1–2 pages, mirror keywords from the posting (see the Review tab), and lead bullets with action verbs
                    and measurable results. Decorative templates are for when a human reads first.
                  </div>
                </div>
              </div>
            )}

            {/* -------- REVIEW -------- */}
            {tab === "review" && (
              <div>
                {/* lint results */}
                <div className="flex items-center gap-2 mb-3" style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 14 }}>
                  <ClipboardCheck size={15} color={C.brass} /> Content check
                </div>
                {issues.length === 0 ? (
                  <div className="rounded-lg px-4 py-3 mb-5 flex items-center gap-2.5" style={{ background: hexToRgba(C.green, 0.08), border: `1px solid ${hexToRgba(C.green, 0.4)}` }}>
                    <Check size={16} color={C.green} />
                    <span style={{ fontSize: 12.5, color: C.text }}>All clear — no issues found.</span>
                  </div>
                ) : (
                  ["error", "warn", "tip"].map((sev) => {
                    const list = issues.filter((i) => i.severity === sev);
                    if (!list.length) return null;
                    const M = sevMeta[sev]; const Ic = M.icon;
                    return (
                      <div key={sev} className="rounded-lg mb-3 px-3 py-2" style={{ background: C.panel, border: `1px solid ${C.borderSoft}` }}>
                        <div className="flex items-center gap-1.5 py-1" style={{ fontSize: 11, fontWeight: 700, color: M.color, textTransform: "uppercase", letterSpacing: 1 }}>
                          <Ic size={13} /> {M.label} ({list.length})
                        </div>
                        {list.map((i, idx) => (
                          <div key={i.id} className="flex gap-2 py-1.5" style={{ borderTop: idx > 0 ? `1px solid ${C.borderSoft}` : "none", fontSize: 12, lineHeight: 1.45 }}>
                            <div>
                              <span style={{ color: C.faint }}>{i.where} — </span>
                              <span style={{ color: C.text }}>{i.message}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })
                )}

                {/* JD tailoring */}
                <div className="flex items-center gap-2 mb-2 mt-6" style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 14 }}>
                  <Wand2 size={15} color={C.brass} /> Tailor to a job posting
                </div>
                <div style={{ fontSize: 11, color: C.faint, marginBottom: 8, lineHeight: 1.5 }}>
                  Paste the job description. Keyword match runs locally in your browser
                  {AI_ENABLED ? "; AI suggestions rewrite your weakest bullets for this specific role." : "."}
                </div>
                <textarea style={{ ...inputStyle, resize: "vertical" }} rows={6} value={jd}
                  placeholder="Paste the full job description here…" onChange={(e) => setJd(e.target.value)} />
                <div className="flex gap-2 mt-2 mb-3">
                  <button onClick={analyzeJD} disabled={!jd.trim()}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium"
                    style={{ background: C.panel2, color: jd.trim() ? C.text : C.faint, border: `1px solid ${C.border}`, cursor: jd.trim() ? "pointer" : "default" }}>
                    Keyword match
                  </button>
                  {AI_ENABLED && (
                    <button onClick={runAI} disabled={!jd.trim() || ai.loading}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium"
                      style={{ background: hexToRgba(C.brass, 0.15), color: jd.trim() ? C.brass : C.faint, border: `1px solid ${C.brassDim}`, cursor: jd.trim() && !ai.loading ? "pointer" : "default" }}>
                      {ai.loading ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />} AI suggestions
                    </button>
                  )}
                </div>

                {!AI_ENABLED && (
                  <div className="rounded-lg px-3 py-2.5 mb-3 flex gap-2" style={{ background: C.panel, border: `1px solid ${C.borderSoft}` }}>
                    <Wand2 size={14} color={C.faint} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span style={{ fontSize: 11, color: C.faint, lineHeight: 1.55 }}>
                      <span style={{ color: C.dim }}>AI bullet rewriting is off in this demo.</span> It calls the
                      Anthropic API with a key that anyone visiting a public build could read, so the hosted
                      version ships without one. Clone the repo and add your own key to try it — the keyword
                      match above, and everything else on this page, runs locally and needs no key.
                    </span>
                  </div>
                )}

                {match && (
                  <div className="rounded-lg p-3 mb-3" style={{ background: C.panel, border: `1px solid ${C.borderSoft}` }}>
                    <div style={{ fontSize: 11, color: C.dim, marginBottom: 6 }}>Found in your CV ({match.matched.length})</div>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {match.matched.length ? match.matched.map((k) => (
                        <span key={k} className="rounded-full" style={{ fontSize: 11, padding: "3px 10px", background: hexToRgba(C.green, 0.12), color: C.green, border: `1px solid ${hexToRgba(C.green, 0.35)}` }}>{k}</span>
                      )) : <span style={{ fontSize: 11, color: C.faint }}>none yet</span>}
                    </div>
                    <div style={{ fontSize: 11, color: C.dim, marginBottom: 6 }}>Missing ({match.missing.length}) — tap to add to Skills, or weave into bullets</div>
                    <div className="flex flex-wrap gap-1.5">
                      {match.missing.length ? match.missing.map((k) => (
                        <button key={k} onClick={() => { addSkill(k); flash(`“${k}” added to Skills`); }}
                          className="rounded-full flex items-center gap-1"
                          style={{ fontSize: 11, padding: "3px 10px", background: hexToRgba(C.amber, 0.1), color: C.amber, border: `1px solid ${hexToRgba(C.amber, 0.35)}`, cursor: "pointer" }}>
                          {k} <Plus size={10} />
                        </button>
                      )) : <span style={{ fontSize: 11, color: C.faint }}>nothing missing — nice</span>}
                    </div>
                    <div style={{ fontSize: 10, color: C.faint, marginTop: 8, lineHeight: 1.5 }}>
                      Keywords matter in context — a bullet proving the skill beats a bare term in a list.
                    </div>
                  </div>
                )}

                {ai.error && (
                  <div className="rounded-lg px-3 py-2.5 mb-3" style={{ background: hexToRgba(C.red, 0.08), border: `1px solid ${hexToRgba(C.red, 0.35)}`, fontSize: 12, color: C.red }}>
                    {ai.error}
                  </div>
                )}
                {ai.result && (
                  <div className="rounded-lg p-3 mb-3" style={{ background: C.panel, border: `1px solid ${C.brassDim}` }}>
                    {ai.result.note && <div style={{ fontSize: 12, color: C.dim, fontStyle: "italic", marginBottom: 10, lineHeight: 1.5 }}>{ai.result.note}</div>}
                    {ai.result.summary && (
                      <div className="mb-3">
                        <div style={{ fontSize: 11, color: C.brass, fontWeight: 600, marginBottom: 4 }}>Suggested summary</div>
                        <div style={{ fontSize: 12, color: C.text, lineHeight: 1.55 }}>{ai.result.summary}</div>
                        <button onClick={() => { setProfile({ summary: ai.result.summary }); flash("Summary applied"); }}
                          className="mt-2 px-3 py-1 rounded-md text-xs font-semibold"
                          style={{ background: C.brass, color: "#17181c", border: "none", cursor: "pointer" }}>
                          Apply
                        </button>
                      </div>
                    )}
                    {(ai.result.bullets || []).map((b, i) => (
                      <div key={i} className="mb-2.5 pb-2.5" style={{ borderBottom: `1px solid ${C.borderSoft}`, fontSize: 12, lineHeight: 1.5 }}>
                        <div style={{ color: C.faint, textDecoration: "line-through" }}>{b.original}</div>
                        <div style={{ color: C.text, marginTop: 3 }}>{b.improved}</div>
                      </div>
                    ))}
                    {(ai.result.add_keywords || []).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {ai.result.add_keywords.map((k) => (
                          <button key={k} onClick={() => { addSkill(k); flash(`“${k}” added to Skills`); }}
                            className="rounded-full flex items-center gap-1"
                            style={{ fontSize: 11, padding: "3px 10px", background: hexToRgba(C.brass, 0.1), color: C.brass, border: `1px solid ${C.brassDim}`, cursor: "pointer" }}>
                            {k} <Plus size={10} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* plain-text preview */}
                <div className="flex items-center gap-2 mb-2 mt-6" style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 14 }}>
                  <FileDown size={15} color={C.brass} /> Plain-text parse check
                </div>
                <div style={{ fontSize: 11, color: C.faint, marginBottom: 8, lineHeight: 1.5 }}>
                  This is roughly what an ATS extracts from your CV. If the reading order looks wrong or something is missing here, fix it before applying.
                </div>
                <button onClick={() => setPtOpen((o) => !o)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium mb-2"
                  style={{ background: C.panel2, color: C.text, border: `1px solid ${C.border}`, cursor: "pointer" }}>
                  {ptOpen ? "Hide preview" : "Show preview"}
                </button>
                {ptOpen && (
                  <div className="mb-6">
                    <pre style={{ whiteSpace: "pre-wrap", fontSize: 11, fontFamily: "ui-monospace,Menlo,Consolas,monospace", background: C.panel2, color: C.text, padding: 12, borderRadius: 8, border: `1px solid ${C.borderSoft}`, maxHeight: 320, overflow: "auto", lineHeight: 1.55 }}>
                      {toPlainText(data, design.atsMode)}
                    </pre>
                    <div className="flex gap-2 mt-2">
                      <button onClick={copyPT} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs"
                        style={{ background: "transparent", color: C.dim, border: `1px solid ${C.border}`, cursor: "pointer" }}>
                        <Copy size={12} /> Copy
                      </button>
                      <button onClick={exportTxt} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs"
                        style={{ background: "transparent", color: C.dim, border: `1px solid ${C.border}`, cursor: "pointer" }}>
                        <FileDown size={12} /> Download .txt
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ============ RIGHT: preview ============ */}
          <div ref={wrapRef}
            className={`${tab === "preview" ? "block" : "hidden"} lg:block p-4 overflow-y-auto`}
            style={{ background: "#0e0f12", maxHeight: "calc(100vh - 106px)" }}>
            {design.atsMode && (
              <div className="flex items-center gap-1.5 mb-2" style={{ fontSize: 11, color: C.green }}>
                <ShieldCheck size={13} /> ATS mode — single column, no photo, standardized titles
              </div>
            )}
            <div style={{ height: contentH * scale + 24, position: "relative" }}>
              <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: A4_W, position: "relative" }}>
                <div ref={innerRef} style={{ boxShadow: "0 8px 40px rgba(0,0,0,0.5)" }}>
                  <CVDocument data={data} design={design} />
                </div>
                {Array.from({ length: pages - 1 }).map((_, i) => (
                  <div key={i} style={{ position: "absolute", left: 0, right: 0, top: (i + 1) * A4_H, borderTop: "2px dashed rgba(201,168,106,0.5)", pointerEvents: "none" }}>
                    <span style={{ position: "absolute", right: 8, top: 4, fontSize: 18, color: C.brass, background: "rgba(14,15,18,0.85)", padding: "2px 10px", borderRadius: 4 }}>Page {i + 2}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-center pb-4" style={{ fontSize: 11, color: C.faint, lineHeight: 1.6 }}>
              A4 · {pages} page{pages > 1 ? "s" : ""} · autosaves as you type<br />
              Export offers PDF, Word and plain text — check which format the posting prefers.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
