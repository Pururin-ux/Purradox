import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useStudyValue } from "@/lib/useStudyValue";
import { Arrow, Figure, Label, palette, stroke } from "@/lessons/kit";
import { Observation } from "./Observation";
import { Slider } from "@/components/ui/slider";
import { LessonProp } from "./LessonArt";
import "./circular-motion-study.css";

// Пластинка на 33⅓ оборота в минуту: один оборот за 1,8 с, как в тексте урока.
const angularSpeed = 10 * Math.PI / 9;
const maxRadius = 15;
const ru = (value, digits) => value.toLocaleString("ru", { minimumFractionDigits: digits, maximumFractionDigits: digits });

function directionWords([x, y]) {
  const horizontal = Math.abs(x) < 1e-8 ? "" : x > 0 ? "вправо" : "влево";
  const vertical = Math.abs(y) < 1e-8 ? "" : y > 0 ? "вниз" : "вверх";
  return [horizontal, vertical].filter(Boolean).join(" и ");
}

function Vector({ from, direction, length, kind }) {
  const [cos, sin] = direction;
  const x = from[0] + cos * length;
  const y = from[1] + sin * length;
  const head = Math.min(8, length * .55);
  const baseX = x - cos * head;
  const baseY = y - sin * head;
  const wing = head * .56;
  const strokes = <>
    <line x1={from[0]} y1={from[1]} x2={x} y2={y} />
    <path d={`M${baseX + sin * wing} ${baseY - cos * wing}L${x} ${y}L${baseX - sin * wing} ${baseY + cos * wing}`} />
  </>;
  return <g className={`rotation-vector rotation-${kind}`} data-vector={kind}>
    <g className="rotation-vector-shade">{strokes}</g>
    {strokes}
  </g>;
}

// На рисунке вид сверху. Отсчёт от 12 часов в направлении движения пластинки.
const edge = 7.1 * maxRadius;
const pointAt = (radius, turn) => [132 + radius * Math.sin(turn), 132 - radius * Math.cos(turn)];
const quarterTurn = Math.PI / 2;

function Groove({ r, turn, className }) {
  // Две полуокружности нужны и при совпадении начала и конца полного оборота.
  const path = `M132 ${132-r} A${r} ${r} 0 0 1 ${pointAt(r, turn / 2)} A${r} ${r} 0 0 1 ${pointAt(r, turn)}`;
  return <path className={className} d={path} fill="none" />;
}

function Disc({ description, children }) {
  return <svg className="rotation-disk" viewBox="0 0 264 264" role="img" aria-label={description}>
    {/* Блик от лампы остаётся на месте. Центр отверстия в рисунке совпадает с осью. */}
    <LessonProp name="vinyl-face-v1" x={11.3} y={10.6} width={244} height={244} />
    <circle className="rotation-system-rim" cx="132" cy="132" r="112" />
    <circle className="rotation-hub" cx="132" cy="132" r="3.4" />
    {children}
  </svg>;
}

const steps = [0, 45, 90, 100, 135, 180];
const hundredths = new Intl.NumberFormat("ru", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format;
const tenths = new Intl.NumberFormat("ru", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format;
const clockReading = value => `${hundredths(Math.round(value) / 100)} с · ${2 * Math.round(value)}°`;

export function RecordPaths() {
  return <Observation name="Время с начала оборота" duration={1800} max={180}
    stops={steps} initial={0} pauseAt={Math.round} reading={clockReading}>
    {value => {
      const turn = angularSpeed * value / 100;
      const [x, y] = pointAt(edge, turn);
      const [cx, cy] = pointAt(edge / 3, turn);
      const measuredTurn = angularSpeed * Math.round(value) / 100;
      const outer = tenths(maxRadius * measuredTurn), inner = tenths(5 * measuredTurn);
      return <>
        <Disc description={`Две метки на одном радиусе. По внешней дорожке пройдено ${outer} см, по внутренней ${inner} см.`}>
          <path className="rotation-guide" d={`M132 132L${x} ${y}`} />
          <Groove r={edge} turn={turn} className="rotation-outer" />
          <Groove r={edge / 3} turn={turn} className="rotation-inner" />
          <path className="rotation-zero" d="M132 15v20 M132 87v19" />
          <rect className="rotation-mark" x={x-5} y={y-5} width="10" height="10" rx="1.5"
            transform={`rotate(${turn * 180 / Math.PI} ${x} ${y})`} />
          <circle className="rotation-label-dot" cx={cx} cy={cy} r="5" />
        </Disc>
        <dl className="rotation-readouts rotation-paths">
          <div><dt>Путь у края</dt><dd>{outer} см</dd></div>
          <div><dt>У этикетки</dt><dd>{inner} см</dd></div>
        </dl>
      </>;
    }}
  </Observation>;
}

const arcs = [
  { title: "1 рад", angle: 1, degrees: "57,3°" },
  { title: "Четверть", angle: quarterTurn, degrees: "90°" },
  { title: "Половина", angle: Math.PI, degrees: "180°" }
];

export function RotationArc() {
  const [choice, setChoice] = useState(arcs[0]);
  const turn = useStudyValue(choice.angle, 580);
  const [x, y] = pointAt(edge, turn);
  const length = tenths(maxRadius * turn);
  const chord = tenths(2 * maxRadius * Math.sin(turn / 2));
  return <div className="observation" data-nodrag>
    <Disc description={`Поворот на ${tenths(turn * 180 / Math.PI)}°. Золотая дуга ${length} см. Между её концами по прямой ${chord} см.`}>
      <path d={`M132 132 V25.5 A${edge} ${edge} 0 0 1 ${x} ${y}Z`} className="rotation-sector" />
      <path className="rotation-guide" d={`M132 25.5V132L${x} ${y}`} />
      <Groove r={edge} turn={turn} className="rotation-quarter-arc" />
      <path className="rotation-quarter-chord" d={`M132 25.5L${x} ${y}`} />
      <circle className="rotation-mark" cx="132" cy="25.5" r="4.7" />
      <circle className="rotation-mark" cx={x} cy={y} r="4.7" />
    </Disc>
    <ToggleGroup type="single" className="lesson-experiment-options" aria-label="Угол на пластинке"
      value={choice.title} onValueChange={name => name && setChoice(arcs.find(a => a.title === name))}>
      {arcs.map(a => <ToggleGroupItem key={a.title} value={a.title}>{a.title}</ToggleGroupItem>)}
    </ToggleGroup>
    <div className="observation-reading">{turn === choice.angle ? choice.degrees : tenths(turn * 180 / Math.PI)+"°"} · Радиус 15 см</div>
    <dl className="rotation-readouts rotation-lengths">
      <div><dt>Дуга</dt><dd>{length} см</dd></div>
      <div><dt>Хорда</dt><dd>{chord} см</dd></div>
    </dl>
  </div>;
}

export function CircularMotionStudy() {
  const [angle, setAngle] = useState(0);
  const [radius, setRadius] = useState(maxRadius);
  const radians = angle * Math.PI / 180;
  const tangent = [Math.cos(radians), Math.sin(radians)];
  const inward = [-tangent[1], tangent[0]];
  const trackRadius = radius * 7.1;
  const speed = angularSpeed * radius;
  const acceleration = angularSpeed * angularSpeed * radius;
  const nearAxis = radius > 0 && radius <= 3;
  const magnification = radius === 1 ? 4 : 2;
  const observation = radius > 0
    ? `Скорость ${directionWords(tangent)}, ускорение ${directionWords(inward)}.`
    : "Метка на оси остаётся на месте. Обе величины равны нулю.";

  // В увеличенном фрагменте масштабируем расстояния, сохраняя толщину штрихов.
  const markers = zoom => {
    const r = trackRadius * zoom;
    const point = pointAt(r, radians);
    return <>
      {radius > 0 && <>
        <circle className="rotation-track" cx="132" cy="132" r={r} />
        {(!nearAxis || zoom > 1) && <>
          <Vector from={point} direction={tangent} length={speed * 1.3 * zoom} kind="velocity" />
          <Vector from={point} direction={inward} length={acceleration * .4 * zoom} kind="acceleration" />
        </>}
      </>}
      <circle className="rotation-mark" cx={point[0]} cy={point[1]} r={radius ? Math.min(4.7, 2.2 + radius * .25) : 4.7} />
    </>;
  };
  return <div className="rotation-study" data-nodrag>
    <Disc description={`Пластинка сверху. Угол поворота ${angle}°, расстояние до оси ${radius} см. ${observation}`}>
      {markers(1)}
      {nearAxis && <g aria-hidden="true" transform="translate(-68 -68)">
        <circle className="rotation-loupe" cx="132" cy="132" r="57" />
        <circle className="rotation-hub" cx="132" cy="132" r="2.3" />
        {markers(magnification)}
      </g>}
    </Disc>
    <div className="rotation-controls">
      <p className="rotation-setting">По часовой стрелке <strong>{ru(angularSpeed, 2)} рад/с</strong></p>
      <div className="rotation-adjustment">
        <span>Угол поворота</span><output>{angle}°</output>
        <Slider value={[angle]} min={0} max={360} step={15} onValueChange={([value]) => setAngle(value)}
          className="lesson-reflection-slider" thumbProps={{ "aria-label": "Угол поворота", "aria-valuetext": `${angle}°` }} />
      </div>
      <div className="rotation-adjustment">
        <span>Расстояние до оси</span><output>{radius} см</output>
        <Slider value={[radius]} min={0} max={maxRadius} step={1} onValueChange={([value]) => setRadius(value)}
          className="lesson-reflection-slider" thumbProps={{ "aria-label": "Расстояние до оси", "aria-valuetext": `${radius} см` }} />
      </div>
      <div role="status" aria-atomic="true">
        <dl className="rotation-readouts">
          <div><dt>Скорость</dt><dd>{tenths(speed)} см/с</dd></div>
          <div><dt>Ускорение</dt><dd>{hundredths(acceleration / 100)} м/с²</dd></div>
        </dl>
        {nearAxis && <p className="rotation-at-axis">Стрелки в увеличении ×{magnification}. {observation}</p>}
        {radius === 0 && <p className="rotation-at-axis">Метка на оси остаётся на месте.</p>}
      </div>
    </div>
  </div>;
}

// На пластинке начинаем в положении «12 часов». Стрелку разности строим
// между концами скоростей. Светлая дуга нужна только для сравнения с хордой.
const turns = { "Старт": 0, "0,1 с": 20, "0,45 с": 90 };

export function VelocityTurn() {
  const [stop, setStop] = useState("0,45 с");
  const degrees = useStudyValue(turns[stop], 670);
  const angle = degrees * Math.PI / 180;
  const start = [112, 42], size = 145;
  const before = [start[0] + size, start[1]];
  const after = [start[0] + size * Math.cos(angle), start[1] + size * Math.sin(angle)];
  const difference = 2 * angularSpeed * maxRadius * Math.sin(angle / 2);
  const reading = degrees ? `Изменение скорости\n≈ ${hundredths(difference)} см/с` : "Исходная скорость\n52,4 см/с";
  return <div className="observation" data-nodrag>
    <Figure title="Как изменилась скорость" tone="cream" sheet="standard"
      desc={`В начале скорость направлена вправо. Поворот на ${Math.round(degrees)} градусов по часовой стрелке. ${reading}.`}>
      <path className={stroke.hair} stroke={palette.guide} opacity=".42"
        d={`M${before}A${size} ${size} 0 0 1 ${start[0]} ${start[1]+size}`} />
      {degrees > 0 && <>
        <path d={`M${start}h49A49 49 0 0 1 ${start[0]+49*Math.cos(angle)} ${start[1]+49*Math.sin(angle)}Z`}
          fill={palette.accentSoft} />
        <Arrow from={start} to={before} dashed color={palette.accent} />
        <Arrow from={before} to={after} color={palette.acceleration} />
      </>}
      <Label x={184} y={28} text="52,4 см/с" color={degrees ? palette.accent : palette.velocity} anchor="middle" />
      <Arrow from={start} to={after} color={palette.velocity} />
      <circle cx={start[0]} cy={start[1]} r="3" fill={palette.ink} />
      {degrees === turns[stop] && degrees > 0 && <>
        <Label x={degrees === 20 ? 206 : 144} y={degrees === 20 ? 65 : 75} text={degrees+"°"} anchor="middle" />
        <Label x={degrees === 20 ? 180 : 99} y={degrees === 20 ? 111 : 121}
          text="52,4 см/с" color={palette.velocity} anchor={degrees === 20 ? "middle" : "end"} />
      </>}
    </Figure>
    <ToggleGroup type="single" className="lesson-experiment-options" aria-label="Поворот скорости"
      value={stop} onValueChange={name => name && setStop(name)}>
      {Object.keys(turns).map(name => <ToggleGroupItem key={name} value={name}>{name}</ToggleGroupItem>)}
    </ToggleGroup>
    <div className="observation-reading">{reading}</div>
  </div>;
}
