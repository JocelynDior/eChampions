import { useState, useEffect } from "react";

function useCountdown(target) {
  const [parts, setParts] = useState({ d: "00", h: "00", m: "00", s: "00" });

  useEffect(() => {
    function update() {
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setParts({
        d: String(d).padStart(2, "0"),
        h: String(h).padStart(2, "0"),
        m: String(m).padStart(2, "0"),
        s: String(s).padStart(2, "0")
      });
    }
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [target]);

  return parts;
}

function SingleCountdown({ countdown }) {
  const { d, h, m, s } = useCountdown(countdown.target);
  const units = [
    { label: "D", val: d },
    { label: "H", val: h },
    { label: "M", val: m },
    { label: "S", val: s }
  ];

  return (
    <div style={{ textAlign: "center", padding: "12px" }}>
      {/* Circles */}
      <div style={{
        display: "flex", justifyContent: "center",
        gap: "10px", marginBottom: "10px"
      }}>
        {units.map(({ label, val }) => (
          <div key={label} style={{
            display: "flex", flexDirection: "column",
            alignItems: "center", gap: "4px"
          }}>
            <div style={{
              width: "clamp(56px, 18vw, 88px)", height: "clamp(56px, 18vw, 88px)",
              borderRadius: "50%", background: "var(--accent)",
              boxShadow: "0 0 24px var(--line)",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <span style={{
                color: "var(--on-accent)", fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "clamp(1.4rem, 6vw, 2rem)",
                fontWeight: 900, lineHeight: 1
              }}>{val}</span>
            </div>
            <span style={{
              color: "var(--text)",
              fontSize: "0.75rem",
              fontWeight: 700, letterSpacing: "2px"
            }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Title below circles — 2x bigger */}
      <div style={{
        color: "var(--accent)", fontFamily: "'Bebas Neue', sans-serif",
        fontSize: "var(--fs-xl)", letterSpacing: "2px",
        textShadow: "0 0 20px var(--line)"
      }}>{countdown.name}</div>
    </div>
  );
}

export default function CountdownSlideshow({ countdowns }) {
  const [idx, setIdx] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (countdowns.length <= 1 || paused) return;
    const id = setInterval(() => {
      setFlipping(true);
      setTimeout(() => {
        setIdx(i => (i + 1) % countdowns.length);
        setFlipping(false);
      }, 400);
    }, 3000);
    return () => clearInterval(id);
  }, [countdowns, paused, idx]);

  if (!countdowns.length) return null;

  return (
    <div
      onMouseDown={() => setPaused(true)}
      onMouseUp={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      style={{ userSelect: "none" }}
    >
      <div style={{
        opacity: flipping ? 0 : 1,
        transform: flipping ? "rotateX(90deg) scale(0.95)" : "rotateX(0deg) scale(1)",
        transition: "all 0.4s ease"
      }}>
        <SingleCountdown countdown={countdowns[idx]} />
      </div>
      {/* Dots removed — navigation by auto-slide only */}
    </div>
  );
}
