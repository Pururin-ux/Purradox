import { useId, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import "./scattering-bench.css";

// Coordinates measured on the cropped overhead illustration.
const foil = { x:700, y:596, width:1292, height:1188, sourceX:212, screenRadius:477 };
const screen = { width:104, height:145, facingEdge:.0077 };
const closeView = { x:620, y:535, width:115, height:78 };
const art = "/art/quantum/study/";

function crossing(lower, upper, passed) {
  for (let step = 0; step < 24; step++) {
    const t = (lower + upper) / 2;
    if (passed(t)) upper = t;
    else lower = t;
  }
  return (lower + upper) / 2;
}

function tracePath(point, from, to, segments = 96) {
  const positions = Array.from({ length:segments + 1 }, (_, index) => point(from + (to - from) * index / segments));
  return "M" + positions.map(p => p.map(value => value.toFixed(1)).join(" ")).join("L");
}

function trajectory(deflection) {
  const halfOpening = (180 - deflection) * Math.PI / 360;
  const turn = halfOpening - Math.PI;
  const semiMajor = 10;
  const semiMinor = semiMajor * Math.tan(halfOpening);
  const focalDistance = Math.hypot(semiMajor, semiMinor);
  const cos = Math.cos(turn), sin = Math.sin(turn);
  // A repulsive orbit has the nucleus at the far focus. Rotate its incoming
  // asymptote to point right from the slit. Both nuclei lie along the foil strip.
  const point = t => {
    const x = focalDistance + semiMajor * Math.cosh(t);
    const y = semiMinor * Math.sinh(t);
    return [foil.x + x * cos - y * sin, foil.y + semiMinor + x * sin + y * cos];
  };
  const from = crossing(-8, 0, t => point(t)[0] >= foil.sourceX);
  const to = crossing(0, 8, t => {
    const [x, y] = point(t);
    return Math.hypot(x - foil.x, y - foil.y) >= foil.screenRadius;
  });
  const [x, y] = point(to);
  const rotation = Math.atan2(y - foil.y, x - foil.x) * 180 / Math.PI;
  const closeUp = deflection > 90 ? {
    path:tracePath(point, -2.2, 2.45),
    entry:tracePath(point, -2.2, -1.8, 8),
    nucleusX:foil.x,
    nucleusY:foil.y + semiMinor,
  } : null;
  return { path:tracePath(point, from, to), x, y, rotation, closeUp };
}

const sightings = [
  {
    id:"forward", label:"За фольгой", ray:trajectory(7), color:"#2c6b69",
    report:"Здесь видно много вспышек. Большинство частиц проходит фольгу почти прямо.",
    diagram:"Частица летит слева и попадает в экран за фольгой. Её направление меняется мало.",
  },
  {
    id:"backward", label:"Со стороны источника", ray:trajectory(132), color:"#8e4223",
    report:"Вспышки редки. Сюда попадают частицы, отклонившиеся больше чем на 90°.",
    diagram:"Частица летит слева, резко отклоняется у фольги и попадает в экран со стороны источника.",
  },
];

function ScatteringCloseUp({ detail, color, markerId }) {
  const { nucleusX, nucleusY } = detail;
  return <div className="scattering-close-up">
    <p className="scattering-close-title">Фольга вблизи</p>
    <svg viewBox={`${closeView.x} ${closeView.y} ${closeView.width} ${closeView.height}`}
      role="img" aria-label="Увеличенный участок фольги. Частица летит слева, огибает положительное ядро на расстоянии и уходит налево вверх."
      style={{ "--scatter-ink":color }}>
      <defs>
        <marker id={markerId} viewBox="0 0 8 8" markerWidth="8" markerHeight="8"
          markerUnits="userSpaceOnUse" refX="6.5" refY="4" orient="auto">
          <path className="scattering-close-path" d="M1 1L6.5 4 1 7" />
        </marker>
      </defs>
      <path className="scattering-close-path" d={detail.path} markerEnd={`url(#${markerId})`} />
      <path className="scattering-close-path" d={detail.entry} markerEnd={`url(#${markerId})`} />
      <g className="scattering-nucleus" transform={`translate(${nucleusX} ${nucleusY})`}>
        <circle r="5" />
        <path d="M-2.1 0H2.1 M0 -2.1V2.1" />
      </g>
    </svg>
    <p>Положительное ядро отталкивает частицу.</p>
  </div>;
}

export default function ScatteringBench() {
  const id = useId();
  const [position, setPosition] = useState(sightings[0].id);
  const selected = sightings.find(item => item.id === position);
  const { path, x, y, rotation, closeUp } = selected.ray;
  return <div className="scattering-bench" data-nodrag>
    <div className="scattering-controls">
      <p>Положение экрана</p>
      <ToggleGroup type="single" value={position} onValueChange={value => { if (value) setPosition(value); }}
        aria-label="Положение экрана" className="lesson-experiment-options">
        {sightings.map(({ id: value, label }) => <ToggleGroupItem key={value} value={value}>{label}</ToggleGroupItem>)}
      </ToggleGroup>
    </div>
    <div className="scattering-stage">
      <svg viewBox="0 0 1292 1188" role="img" aria-label={selected.diagram} style={{ "--scatter-ink":selected.color }}>
        <defs>
          <marker id={id} viewBox="0 0 36 34" markerWidth="36" markerHeight="34" markerUnits="userSpaceOnUse"
            refX="33" refY="17" orient="auto">
            <path className="scattering-trace" d="M4 5L33 17 4 29" />
          </marker>
        </defs>
        <image href={art + "scattering-rail.webp"} width={foil.width} height={foil.height} aria-hidden="true" />
        <g className="scattering-screen" style={{ transform:`rotate(${rotation}deg)`, transformOrigin:`${foil.x}px ${foil.y}px` }}>
          <image href={art + "scattering-screen.webp"} x={foil.x + foil.screenRadius - screen.width * screen.facingEdge}
            y={foil.y - screen.height / 2} width={screen.width} height={screen.height} aria-hidden="true" />
        </g>
        <g className="scattering-sighting" key={position}>
          {closeUp && <rect className="scattering-zoom-area" {...closeView} />}
          <path d={path} className="scattering-trace" markerEnd={`url(#${id})`} />
          <circle className="scattering-flash-ring" cx={x} cy={y} r="21" />
          <circle className="scattering-flash-core" cx={x} cy={y} r="10" />
        </g>
      </svg>
      <p className="scattering-layout-key">Источник слева, фольга в центре</p>
    </div>
    <div className="scattering-readout">
      <p className="scattering-result" role="status">{selected.report}</p>
      {closeUp && <ScatteringCloseUp detail={closeUp} color={selected.color} markerId={id + "-close"} />}
    </div>
  </div>;
}
