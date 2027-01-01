import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { SUPER_CUPS } from "../utils/superCupConfig";

const league = (id, name, path) => ({ id, name, path, img: `/images/leagues/${id}.png` });
const cupFace = id => ({ id, name: SUPER_CUPS[id].name, path: SUPER_CUPS[id].path, img: SUPER_CUPS[id].gridIcon });

// Compass order: North (top), East (right), South (bottom), West (left).
const SLOTS = [
  { pos: { left: 108, top: 0 }, faces: [league("north", "North Conference", "/north-conference"), league("worldcup", "World Cup", "/world-cup")] },
  { pos: { left: 216, top: 138 }, faces: [league("east", "East Conference", "/east-conference"), cupFace("uefasupercup")] },
  { pos: { left: 108, top: 276 }, faces: [league("south", "South Conference", "/south-conference"), league("champions", "Champions League", "/champions-league")] },
  { pos: { left: 0, top: 138 }, faces: [league("west", "West Conference", "/west-conference"), cupFace("finalissima")] },
];

// The name shows until you add the icon file.
const Face = ({ face, back }) => (
  <span className={back ? "face back" : "face"}>
    {face.name}
    <img src={face.img} alt="" onError={e => { e.currentTarget.style.display = "none"; }} />
  </span>
);

export default function LeagueGrid({ onClose }) {
  const [flipped, setFlipped] = useState(false);
  const navigate = useNavigate();

  function open(path) {
    onClose();
    navigate(path);
  }

  return (
    <div className="overlay" style={{ display: "flex" }} onClick={onClose}>
      <div className="grid" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        {SLOTS.map(({ pos, faces }) => {
          const current = faces[flipped ? 1 : 0];
          return (
            <button key={faces[0].id} className="slot" style={pos} aria-label={current.name}
              onClick={e => { e.stopPropagation(); open(current.path); }}>
              <span className={flipped ? "card flipped" : "card"}>
                <Face face={faces[0]} />
                <Face face={faces[1]} back />
              </span>
            </button>
          );
        })}
        <button className="switch" onClick={e => { e.stopPropagation(); setFlipped(f => !f); }}>SWITCH</button>
      </div>
    </div>
  );
}
