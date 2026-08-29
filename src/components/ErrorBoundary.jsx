import { Component } from "react";
import { C, STORE_KEY } from "../constants.js";

const btn = {
  padding: "8px 14px", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer",
};

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("CV Studio crashed:", error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "'Inter','Segoe UI',sans-serif", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div className="rounded-lg p-5" style={{ background: C.panel, border: `1px solid ${C.border}`, maxWidth: 460 }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>Something broke</div>
          <div style={{ fontSize: 12.5, color: C.dim, lineHeight: 1.6, marginBottom: 14 }}>
            The editor hit an unexpected error. Reloading usually recovers it — your last
            autosaved draft is still in this browser. If the crash repeats immediately, the
            saved draft itself is likely damaged; discarding it starts you from a clean slate.
          </div>
          <pre style={{ fontSize: 11, fontFamily: "ui-monospace,Menlo,Consolas,monospace", color: C.faint, background: C.panel2, padding: 10, borderRadius: 6, marginBottom: 14, whiteSpace: "pre-wrap", maxHeight: 140, overflow: "auto" }}>
            {String(this.state.error)}
          </pre>
          <div className="flex gap-2">
            <button onClick={() => window.location.reload()}
              style={{ ...btn, background: C.brass, color: "#17181c", border: "none" }}>
              Reload
            </button>
            <button onClick={() => { try { localStorage.removeItem(STORE_KEY); } catch (_) {} window.location.reload(); }}
              style={{ ...btn, background: "transparent", color: C.red, border: `1px solid ${C.border}` }}>
              Discard saved draft and reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
