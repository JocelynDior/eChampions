import { useState } from "react";
import { useAdmin } from "../context/AdminContext";

export default function AdminCodeForm({ onDone }) {
  const { loginAdmin } = useAdmin();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  function submit(e) {
    e.preventDefault();
    if (loginAdmin(code)) onDone?.();
    else setError("Invalid code");
  }

  return (
    <form onSubmit={submit} className="stack">
      <input className="row" type="password" inputMode="numeric" autoFocus placeholder="Enter admin code"
        value={code} onChange={e => { setCode(e.target.value); setError(""); }} />
      {error && <div role="alert" style={{ color: "var(--loss)", textAlign: "center" }}>{error}</div>}
      <button type="submit" className="row primary">Verify</button>
    </form>
  );
}
