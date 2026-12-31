import { useEffect, useRef } from "react";

export default function TabBar({ tabs, activeTab, onTabChange }) {
  const bar = useRef(null);
  // Keep the chosen tab in view without moving the page.
  useEffect(() => {
    const el = bar.current?.querySelector('[data-active="true"]');
    if (el) bar.current.scrollTo({ left: el.offsetLeft - (bar.current.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  }, [activeTab]);

  return (
    <div ref={bar} style={{
      position: "relative",
      display: "flex",
      justifyContent: "stretch",
      margin: "0 0 24px",
      background: "var(--card)",
      backdropFilter: "blur(12px)",
      WebkitBackdropFilter: "blur(12px)",
      border: "1px solid var(--line)",
      borderRadius: "50px",
      padding: "8px",
      gap: "4px",
      overflowX: "auto",
    }}>
      {tabs.map(tab => (
        <button
          key={tab.id}
          data-active={activeTab === tab.id}
          onClick={() => onTabChange(tab.id)}
          style={{
            flex: "1 0 auto",
            background: activeTab === tab.id ? "var(--accent)" : "transparent",
            border: "none",
            color: activeTab === tab.id ? "var(--on-accent)" : "var(--text)",
            padding: "10px 12px",
            borderRadius: "30px",
            fontWeight: 700,
            fontSize: "0.85rem",
            cursor: "pointer",
            letterSpacing: "0.4px",
            transition: "all 0.25s",
            fontFamily: "inherit",
            whiteSpace: "nowrap",
            textAlign: "center",
          }}
          onMouseOver={e => { if (activeTab !== tab.id) e.currentTarget.style.background = "var(--text)"; }}
          onMouseOut={e => { if (activeTab !== tab.id) e.currentTarget.style.background = "transparent"; }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
