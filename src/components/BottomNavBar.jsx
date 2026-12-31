import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";
import Modal from "./Modal";
import CreatePostModal from "../modals/CreatePostModal";
import CreateCaptionModal from "../modals/CreateCaptionModal";

function HomeIcon({ active }) {
  const c = "currentColor";
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3.5 11.9L14 3.5L24.5 11.9V24.5H18.667V17.111H9.333V24.5H3.5V11.9Z"
        stroke={c} strokeWidth="2" strokeLinejoin="round" fill={active ? "var(--line)" : "none"} />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="15" y1="5" x2="15" y2="25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <line x1="5" y1="15" x2="25" y2="15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function SettingsIcon({ active }) {
  const c = "currentColor";
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="14" cy="14" r="10.5" stroke={c} strokeWidth="2" />
      {[0,60,120,180,240,300].map(deg => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 14 + 9 * Math.cos(rad);
        const y1 = 14 + 9 * Math.sin(rad);
        const x2 = 14 + 12.5 * Math.cos(rad);
        const y2 = 14 + 12.5 * Math.sin(rad);
        return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth="2.5" strokeLinecap="round" />;
      })}
      <circle cx="14" cy="14" r="3.5" stroke={c} strokeWidth="2" fill={active ? "var(--line)" : "none"} />
    </svg>
  );
}

export default function BottomNavBar() {
  const navigate = useNavigate();
  const { isAdmin, manager } = useAdmin();
  const canPost = isAdmin || !!manager;
  const [picker, setPicker] = useState(false);
  const [modal, setModal] = useState(null);
  const open = type => { setPicker(false); setModal(type); };
  const close = () => setModal(null);

  return (
    <>
      {picker && (
        <div className="overlay dim" onClick={() => setPicker(false)}>
          <div className="stack" style={{ marginBottom: 80 }}>
            <button className="row" onClick={() => open("post")}>Create Post</button>
            <button className="row" onClick={() => open("caption")}>Create Caption</button>
          </div>
        </div>
      )}
      <Modal active={modal === "post"} onClose={close}><CreatePostModal onClose={close} /></Modal>
      <Modal active={modal === "caption"} onClose={close}><CreateCaptionModal onClose={close} /></Modal>
      <div className="bottom">
        <button onClick={() => navigate("/settings")}><SettingsIcon />Settings</button>
        <button className="plus" disabled={!canPost} style={{ opacity: canPost ? 1 : 0.5 }} onClick={() => setPicker(p => !p)} aria-label="Create"><PlusIcon /></button>
        <button onClick={() => navigate("/")}><HomeIcon />Home</button>
      </div>
    </>
  );
}
