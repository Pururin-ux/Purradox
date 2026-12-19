import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { plural } from "@/lib/format";
import { LessonProp } from "./LessonArt";
import { PhysicsArrow } from "./PhysicsArrow";
import { Observation } from "./Observation";

const decimal = new Intl.NumberFormat("ru", { maximumFractionDigits: 2 });
const tau = 2 * Math.PI;

function plottedPath(from, to, height, samples = 100) {
  return Array.from({ length: samples + 1 }, (_, i) => {
    const x = from + (to - from) * i / samples;
    return `${i ? "L" : "M"}${x.toFixed(2)} ${height(x).toFixed(2)}`;
  }).join(" ");
}

function Rope({ path }) {
  return <>
    <path className="wave-rope" d={path} />
    <path className="wave-rope-light" d={path} />
  </>;
}

const ribbonX = 180;
const pulseFrames = [
  { center: 101, label: "Горб слева" },
  { center: ribbonX, label: "Горб у ленты" },
  { center: 259, label: "Горб справа" },
].map(({ center, label }) => {
  const ropeY = x => 40 - 25 * Math.exp(-(((x - center) / 24) ** 2));
  return { label, y: ropeY(ribbonX), path: plottedPath(26, 335, ropeY, 104) };
});

export function WavePulse() {
  return <div className="wave-study wave-pulse">
    <p className="wave-direction-label"><span>Горб движется вправо</span><span aria-hidden="true">→</span></p>
    <ol className="wave-pulse-frames" aria-label="Три момента прохождения горба">
      {pulseFrames.map(({ label, y, path }) => <li key={label}>
        <p>{label}</p>
        <svg viewBox="0 0 360 72" className="wave-study-drawing" aria-hidden="true">
          <path className="wave-guide" d={`M${ribbonX} 4V68`} />
          <LessonProp name="wave-string-support" x={20} y={11} width={13.6} height={58} />
          <Rope path={path} />
          <LessonProp name="wave-ribbon" x={ribbonX - 7.7} y={y - 6} width={15.7} height={36} />
          <circle className="wave-ribbon-tie" cx={ribbonX} cy={y} r="3" />
        </svg>
      </li>)}
    </ol>
  </div>;
}

const firstCrest = 32, crestSpacing = 74, crestLevel = 37;
const crestXs = Array.from({ length: 5 }, (_, i) => firstCrest + i * crestSpacing);
const crestPath = plottedPath(10, 350, x => crestLevel + 24 - 24 * Math.cos(tau * (x - firstCrest) / crestSpacing));

export function CrestIntervals({ distance, solved = false }) {
  const showIntervals = distance === undefined || solved;
  const units = distance === undefined ? "" : `${decimal.format(distance)} м`;
  return <div className="wave-study wave-crest">
    {units && <p className="wave-crest-total"><strong>{units}</strong></p>}
    <svg viewBox="0 0 360 104" className="wave-study-drawing" role="img"
      aria-label={units ? `Пять гребней. От первого до пятого ${units}.` : "Пять гребней и четыре равных промежутка."}>
      <path className="wave-guide" d="M10 61H350" />
      <path className="wave-measure" d={`M${firstCrest} 10v8H${crestXs[4]}v-8`} />
      <Rope path={crestPath} />
      {crestXs.map(x => <g key={x}>
        <path className="wave-guide" d={`M${x} 19V${crestLevel}`} />
        <circle className="wave-node" cx={x} cy={crestLevel} r="3.2" />
      </g>)}
    </svg>
    {showIntervals && <div className="wave-crest-intervals" aria-hidden="true">
      {crestXs.slice(1).map(x => <span key={x}>λ</span>)}
    </div>}
    {solved && units && <p className="wave-reading">Между соседними гребнями <strong>{decimal.format(distance / 4)} м</strong></p>}
  </div>;
}

const stringLeft = 34, stringRight = 326, stringCenter = 51;
const halfWaveCount = mode => `${mode} ${plural(mode, "полуволна", "полуволны", "полуволн")}`;

function StringDrawing({ mode, showOtherMoment = false }) {
  const span = stringRight - stringLeft;
  const shape = x => 29 * Math.sin((x - stringLeft) * mode * Math.PI / span);
  const string = plottedPath(stringLeft, stringRight, x => stringCenter - shape(x));
  const reverse = showOtherMoment && plottedPath(stringLeft, stringRight, x => stringCenter + shape(x));
  return <svg viewBox="0 0 360 101" className="wave-study-drawing" role="img"
    aria-label={`${halfWaveCount(mode)}. Неподвижных точек вместе с концами ${mode + 1}.`}>
    <path className="wave-guide" d={`M${stringLeft} ${stringCenter}H${stringRight}`} />
    <LessonProp name="wave-string-support" x={24.5} y={11} width={19} height={81} />
    <LessonProp name="wave-string-support" x={316.5} y={11} width={19} height={81} />
    {reverse && <path className="wave-string-ghost" d={reverse} />}
    <Rope path={string} />
    {Array.from({ length: mode + 1 }, (_, i) => <circle key={i} data-string-node="" className="wave-node"
      cx={stringLeft + span * i / mode} cy={stringCenter} r="4.2" />)}
  </svg>;
}

const stringReadings = ["Между концами нет узлов.", "Между концами один узел.", "Между концами два узла."];
const stringChoices = [1, 2, 3];

export function StandingString() {
  const [mode, setMode] = useState(2);
  return <section className="wave-study wave-string-study" aria-label="Струна с закреплёнными концами" data-nodrag>
    <StringDrawing mode={mode} showOtherMoment />
    <div className="wave-string-controls">
      <p>Полуволн на струне</p>
      <RadioGroup className="wave-options" aria-label="Число полуволн на струне" value={String(mode)}
        onValueChange={value => setMode(Number(value))}>
        {stringChoices.map(count => <RadioGroupItem key={count} value={String(count)} aria-label={halfWaveCount(count)}>{count}</RadioGroupItem>)}
      </RadioGroup>
    </div>
    <p className="wave-reading" role="status">{stringReadings[mode - 1]}</p>
  </section>;
}

export function StringHarmonics({ frequencies }) {
  const step = frequencies[1] - frequencies[0];
  return <div className="wave-study wave-spectrum">
    {frequencies.map((frequency, i) => {
      const mode = Math.round(frequency / step);
      return <div key={frequency}>
        <p><strong>{frequency} Гц</strong><span>{halfWaveCount(mode)}</span></p>
        <StringDrawing mode={mode} />
        {i === 0 && <hr />}
      </div>;
    })}
  </div>;
}

const airColumns = Array.from({ length: 24 }, (_, i) => 86 + 11 * i);
const trackedAt = airColumns[11];
const airRows = [41, 55, 69];
const airPosition = (at, phase) => at + 7.4 * Math.cos(tau * (at - trackedAt) / 82 - phase);

export function SoundDensity() {
  const [half, setHalf] = useState("start");
  const second = half === "half";
  return <section className="wave-study wave-air" aria-label="Сжатие и разрежение воздуха" data-nodrag>
    <p className="wave-direction-label"><span>Звук вправо</span><span aria-hidden="true">→</span></p>
    <svg viewBox="0 0 360 101" className="wave-study-drawing" aria-hidden="true">
      <LessonProp name="brass-speaker" x={8} y={24} width={68} height={60} />
      <path className="wave-guide" d={`M${trackedAt} 31v48`} />
      {airRows.map((y, row) => airColumns.map((at, col) => {
        const selected = row === 1 && at === trackedAt;
        const even = at + (row - 1) * 3;
        return <circle key={`${row}-${col}`} className={selected ? "wave-air-tracked" : "wave-air-dot"}
          data-air-tracked={selected || undefined} cx={airPosition(even, second ? Math.PI : 0)} cy={y} r={selected ? 5.5 : 2.1} />;
      }))}
    </svg>
    <RadioGroup className="wave-options wave-air-options" aria-label="Момент наблюдения звука" value={half} onValueChange={setHalf}>
      <RadioGroupItem value="start">В начале</RadioGroupItem>
      <RadioGroupItem value="half" aria-label="Через полпериода">Через ½T</RadioGroupItem>
    </RadioGroup>
    <p className="wave-reading" role="status">Выделенная точка {second ? "левее" : "правее"} исходной метки.</p>
  </section>;
}

function StoneWall({ face, right = false }) {
  const width = 36;
  return <LessonProp name="wave-stone-wall" x={face - width} y={6} width={width} height={88}
    transform={right ? `translate(${2 * face} 0) scale(-1 1)` : undefined} />;
}

const travelColor = "var(--wave-blue)";
const returnColor = "var(--wave-amber)";

export function Echo() {
  const mouth = 101, wall = 313;
  const delay = p => (p / 200).toFixed(2).replace(".", ",") + " с · " + (p < 50 ? "К стене" : p === 50 ? "Отражение" : p < 100 ? "Обратно" : "Эхо");
  return <Observation name="Звук и эхо" initial={0} duration={2600} stops={[0, 24, 50, 76, 100]} reading={delay} step={2}>
  {p => <div className="wave-study echo-study">
    <svg viewBox="0 0 360 100" className="wave-study-drawing" role="img" aria-label="Звук идёт от источника до стены и обратно.">
      <LessonProp name="brass-speaker" x={21} y={19} width={77} height={68} />
      <StoneWall face={wall} right />
      <PhysicsArrow from={[mouth, 36]} to={[wall, 36]} color={travelColor} />
      <PhysicsArrow from={[wall, 64]} to={[mouth, 64]} color={returnColor} dashed />
      <path d="M-5 -11Q4 0 -5 11" fill="none" stroke={p <= 50 ? travelColor : returnColor} strokeLinecap="round" strokeWidth="5"
        transform={`translate(${mouth + (wall - mouth) * (1 - Math.abs(p - 50) / 50)} 50) scale(${p <= 50 ? 1 : -1} 1)`} />
    </svg>
    <div className="wave-echo-legend"><span>К стене</span><span>Обратно</span></div>
    <p className="wave-reading">От звука до эха <strong>0,5 с</strong></p>
  </div>}
  </Observation>;
}

export function EchoPair({ near = 68, far = 102, nearTime = 0.4, farTime = 0.6 }) {
  const left = 39, right = 321;
  const person = left + (right - left) * near / (near + far);
  const measure = (start, end) => `M${start} 96V103H${end}V96`;
  return <div className="wave-study echo-study">
    <svg viewBox="0 0 360 109" className="wave-study-drawing" role="img"
      aria-label={`Человек между стенами. До ближней стены ${near} метров, до дальней ${far}. Каждый сигнал вернулся к человеку.`}>
      <StoneWall face={left} /><StoneWall face={right} right />
      <path className="wave-guide" d={`M${person} 17V103`} />
      <PhysicsArrow from={[person, 34]} to={[left, 34]} color={returnColor} />
      <PhysicsArrow from={[person, 34]} to={[right, 34]} color={travelColor} />
      <PhysicsArrow from={[left, 66]} to={[person, 66]} color={returnColor} dashed />
      <PhysicsArrow from={[right, 66]} to={[person, 66]} color={travelColor} dashed />
      <circle className="wave-node" cx={person} cy="50" r="4.5" />
      <path className="wave-measure" d={measure(left, person) + " " + measure(person, right)} />
    </svg>
    <dl className="wave-echo-readings" style={{ gridTemplateColumns: `${near}fr ${far}fr` }}>
      <div><dt>Слева</dt><dd><strong>{near} м</strong><span>Эхо {decimal.format(nearTime)} с</span></dd></div>
      <div><dt>Справа</dt><dd><strong>{far} м</strong><span>Эхо {decimal.format(farTime)} с</span></dd></div>
    </dl>
  </div>;
}

export function WaveBoundary({ first, second }) {
  const boundary = 160, level = 60;
  const interval = length => 108 * length / Math.max(first, second);
  const profile = (from, to, length) => plottedPath(from, to, x => level - 21 * Math.sin(tau * (x - boundary) / interval(length)));
  const firstMark = boundary - interval(first), secondMark = boundary + interval(second);
  return <div className="wave-study boundary-study">
    <svg viewBox="0 0 360 110" className="wave-study-drawing" role="img"
      aria-label={`По одну сторону границы длина волны ${decimal.format(first)} метра, по другую ${decimal.format(second)} метра.`}>
      <rect className="wave-boundary-first" x="8" y="11" width={boundary - 8} height="78" rx="7" />
      <rect className="wave-boundary-second" x={boundary} y="11" width={352 - boundary} height="78" rx="7" />
      <path className="wave-guide" d={`M${boundary} 7v97 M8 ${level}H352`} />
      <Rope path={profile(8, boundary, first)} />
      <path className="wave-transmitted" d={profile(boundary, 352, second)} />
      <path className="wave-measure" d={`M${firstMark} 91v8H${boundary}v-8 M${boundary} 91v8H${secondMark}v-8`} />
    </svg>
    <dl className="wave-boundary-readings">
      <div><dt>Среда 1</dt><dd>λ₁ = <strong>{decimal.format(first)} м</strong></dd></div>
      <div><dt>Среда 2</dt><dd>λ₂ = <strong>{decimal.format(second)} м</strong></dd></div>
    </dl>
  </div>;
}
