import "./viewport"; // measures the real screen first, so the first paint is already the right size
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./theme.css";
import "./shell.css";

const savedTheme = localStorage.getItem("echampionsTheme");
if (savedTheme && savedTheme !== "system") document.documentElement.dataset.theme = savedTheme;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Register service worker — checks for updates on every revisit
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const reg = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}service-worker.js`);
      reg.update().catch(() => {});
    } catch (err) {
      console.log("Service Worker registration failed:", err);
    }
  });
}
