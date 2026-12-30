import { useEffect } from "react";

export default function Modal({ active, onClose, children, wide = false }) {
  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [active]);

  if (!active) return null;

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
      backdropFilter: "blur(8px)", display: "flex", alignItems: "center",
      justifyContent: "center", zIndex: 1000, padding: 16, animation: "fadeIn 0.2s ease",
    }}>
      <div className="modal-inner" onClick={e => e.stopPropagation()} style={{
        background: "var(--card)", color: "var(--text)",
        border: "1px solid var(--line)", borderRadius: 20,
        padding: "48px 18px 18px", width: "100%", maxWidth: wide ? 720 : 460,
        maxHeight: "90dvh", overflowY: "auto", position: "relative",
        animation: "scaleIn 0.25s ease",
      }}>
        <button onClick={onClose} aria-label="Close" style={{
          position: "absolute", top: 6, right: 8, width: 40, height: 40,
          background: "transparent", border: "none", color: "var(--text)",
          fontSize: "1.3rem", cursor: "pointer",
        }}>✕</button>
        {children}
      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .modal-inner input, .modal-inner select, .modal-inner textarea { font-size: 16px; }
      `}</style>
    </div>
  );
}
