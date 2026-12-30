import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Temporary base styles. Phase 2 moves the colours into src/theme.css.
const style = document.createElement("style");
style.textContent = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root { --bg: #FFF7F7; --text: #B30F15; }
  @media (prefers-color-scheme: dark) { :root { --bg: #10070A; --text: #FFFFFF; } }
  body { background: var(--bg); color: var(--text); font-family: system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
`;
document.head.appendChild(style);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Register service worker — checks for updates on every revisit
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const reg = await navigator.serviceWorker.register("/service-worker.js");
      reg.update().catch(() => {});
    } catch (err) {
      console.log("Service Worker registration failed:", err);
    }
  });
}
