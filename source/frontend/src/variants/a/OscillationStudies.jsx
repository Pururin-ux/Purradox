import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { drivenSwingAmplitude, stringPendulumPeriod } from "@/lib/studyModels";
import { PhysicsArrow } from "./PhysicsArrow";
import { useStudyValue } from "@/lib/useStudyValue";

const decimal = new Intl.NumberFormat("ru", { maximumFractionDigits: 1 });
const pendulums = [
  { name: "Короткий", pivot: 100, length: 0.25, lengthLabel: "25 см", symbolicLength: "l", symbolicPeriod: "T" },
  { name: "Длинный", pivot: 257, length: 1, lengthLabel: "100 см", symbolicLength: "4l", symbolicPeriod: "2T" },
];

function TimberEdge({ x, y, width, height }) {
  return <svg className="oscillation-timber" x={x} y={y} width={width} height={height}
    viewBox="85 2 710 26" preserveAspectRatio="none" aria-hidden="true">
    <image href="/art/lesson-plates/wood-lever.webp" width="879" height="97" />
  </svg>;
}

const railCenter = 202;
const railAmplitude = 75;
const coilCount = 9;
const springHeight = 78;

function horizontalCoil(end) {
  const start = 60;
  const turnsEnd = end - 7;
  const pitch = (turnsEnd - start) / coilCount;
  let path = `M53 ${springHeight}H${start}`;
  for (let turn = 0; turn < coilCount; turn += 1) {
    const x = start + turn * pitch;
    path += ` C${x + pitch * .2} 68 ${x + pitch * .3} 68 ${x + pitch * .5} ${springHeight}`;
    path += ` S${x + pitch * .8} 88 ${x + pitch} ${springHeight}`;
  }
  return path + `H${end}`;
}

export function SpringStand({ positionFraction, velocityFraction }) {
  const center = railCenter + railAmplitude * positionFraction;
  const left = center - 31;
  const arrowEnd = center + 50 * velocityFraction;
  const coil = horizontalCoil(left + 2);
  return <div className="harmonic-track" aria-hidden="true">
    <svg className="harmonic-track-picture" viewBox="0 0 360 105">
      <TimberEdge x={22} y={91} width={316} height={11} />
      <g transform="translate(53 32) rotate(90)">
        <TimberEdge x={0} y={0} width={59} height={13} />
      </g>
      <path className="harmonic-bench-outline" d="M22 91H338V102H22Z M40 91V32H53V91" />
      <path className="harmonic-coil-shadow" d={coil} />
      <path className="harmonic-coil-wire" d={coil} />
      <circle className="harmonic-hook" cx="53" cy={springHeight} r="2.6" />
      <svg className="harmonic-weight" x={left} y="70" width="62" height="21" viewBox="136 49 272 72" preserveAspectRatio="none">
        <image href="/art/lesson-hooks/pruzhinnyj-gruz-v1.webp" width="544" height="181" />
      </svg>
      <circle className="harmonic-hook" cx={left + 3.5} cy={springHeight} r="2" />
      {Boolean(velocityFraction) && <g className="harmonic-arrow">
        {Math.abs(arrowEnd - center) < 11
          ? <line x1={center} y1="47" x2={arrowEnd} y2="47" stroke="#653b75" strokeWidth="2.6" strokeLinecap="round" />
          : <PhysicsArrow from={[center, 47]} to={[arrowEnd, 47]} color="#653b75" />}
      </g>}
    </svg>
    <div className="harmonic-track-ticks"><span>−A</span><span>0</span><span>+A</span></div>
  </div>;
}

export function PendulumLengths({ compared = false, symbolic = false, phase = compared ? 1 : 0 }) {
  const top = 16;
  const angle = Math.PI / 15;
  const bobRadius = 9;
  return <div className="pendulum-instrument">
    <svg viewBox="0 0 360 221" className="pendulum-drawing" role="img" aria-label={compared
      ? "Короткий маятник вернулся вправо, длинный дошёл до левого края. Длины измерены от подвеса до центра шарика."
      : "Оба маятника отклонены вправо. Длины измерены от подвеса до центра шарика."}>
      <TimberEdge x={28} y={3} width={304} height={13} />
      {pendulums.map(({ pivot, length }) => {
        const string = length * 174;
        const travel = string * Math.sin(angle);
        const edge = top + string * Math.cos(angle);
        // Малые углы. За один период короткой нити фаза длинной меняется на π.
        const theta = angle * Math.cos(2 * Math.PI * phase * Math.sqrt(pendulums[0].length / length));
        const bob = pivot + string * Math.sin(theta);
        const bobY = top + string * Math.cos(theta);
        const center = top + string;
        const ruler = pivot - 53;
        return <g key={pivot}>
          <path className="pendulum-guide" d={`M${pivot} ${top + 4}V${center + 5}`} />
          <path className="pendulum-arc" d={`M${pivot - travel} ${edge} A${string} ${string} 0 0 0 ${pivot + travel} ${edge}`} />
          <path className="pendulum-measure" d={`M${ruler} ${top}V${center} M${ruler - 4} ${top}h8 M${ruler - 4} ${center}h8`} />
          <path className="pendulum-guide" d={`M${ruler + 5} ${top}H${pivot - 4} M${ruler + 5} ${center}H${pivot - 4}`} />
          <line className="pendulum-thread" x1={pivot} y1={top} x2={bob} y2={bobY} />
          <circle className="pendulum-pin" cx={pivot} cy={top} r="3" />
          <image className="pendulum-bob" href="/art/mechanics/study/brass-pendulum-bob-v1.webp"
            x={bob - bobRadius} y={bobY - bobRadius} width={bobRadius * 2} height={bobRadius * 2} />
          <circle className="pendulum-center" cx={bob} cy={bobY} r="1.35" />
        </g>;
      })}
    </svg>
    <dl className="pendulum-readings">
      {pendulums.map(({ name, length, lengthLabel, symbolicLength, symbolicPeriod }, index) => <div key={name}>
        <dt>Длина <strong>{symbolic ? symbolicLength : lengthLabel}</strong></dt>
        <dd>Период{!symbolic && (index === 0 ? " T₁" : " T₂")} <strong>{symbolic
          ? symbolicPeriod : `≈ ${decimal.format(stringPendulumPeriod(length))} с`}</strong></dd>
      </div>)}
    </dl>
  </div>;
}

export function PendulumStudy() {
  const [moment, setMoment] = useState("start");
  const compared = moment === "compared";
  const phase = useStudyValue(compared ? 1 : 0, compared ? 1000 * stringPendulumPeriod(pendulums[0].length) : 0, "linear");
  return <section className="pendulum-study" data-nodrag aria-label="Две нити, два периода">
    <PendulumLengths compared={phase === 1} phase={phase} />
    <RadioGroup className="pendulum-moments oscillation-options" aria-label="Момент наблюдения" value={moment} onValueChange={setMoment}>
      <RadioGroupItem value="start">В начале</RadioGroupItem>
      <RadioGroupItem value="compared" aria-label="Через период короткого">Через T₁</RadioGroupItem>
    </RadioGroup>
    <p className="oscillation-observation" role="status">{phase === 1
      ? "Короткий вернулся вправо. Длинный дошёл только до левого края."
      : "Отпускаем оба шарика с одного угла."}</p>
  </section>;
}

const plot = { left: 30, right: 344, top: 13, bottom: 131, minimum: 0.2, maximum: 0.8 };
const plotX = frequency => plot.left + (frequency - plot.minimum) / (plot.maximum - plot.minimum) * (plot.right - plot.left);
const plotY = amplitude => plot.bottom - amplitude / 12 * (plot.bottom - plot.top);
const driveCurve = Array.from({ length: 81 }, (_, index) => {
  const frequency = plot.minimum + (plot.maximum - plot.minimum) * index / 80;
  return `${plotX(frequency).toFixed(2)},${plotY(drivenSwingAmplitude(frequency)).toFixed(2)}`;
}).join(" ");
const frequencies = [0.3, 0.5, 0.7];

export function SwingResponse() {
  const [frequency, setFrequency] = useState(0.3);
  const amplitude = drivenSwingAmplitude(frequency);
  const selectedX = plotX(frequency);
  const selectedY = plotY(amplitude);
  return <section className="swing-response" aria-label="Отклик качелей" data-nodrag>
    <div className="swing-response-chart">
      <p>Амплитуда угла, °</p>
      <div className="swing-scale" aria-hidden="true">
        <div className="swing-level-ticks"><span>12</span><span>6</span><span>0</span></div>
        <div className="swing-plot-frame">
          <svg viewBox="30 13 314 118" className="swing-response-plot">
            <path className="swing-axes" d="M30 13V131H344" />
            {[6, 12].map(value => <path key={value} className="swing-grid" d={`M30 ${plotY(value)}H344`} />)}
            <polyline className="swing-curve" points={driveCurve} />
            {frequencies.map(value => <path key={value} className="swing-grid" d={`M${plotX(value)} ${plot.bottom}v5`} />)}
            <path className="swing-marker-line" d={`M${selectedX} ${plot.bottom}V${selectedY}H${plot.left}`} />
            <circle className="swing-marker" cx={selectedX} cy={selectedY} r="4.5" />
          </svg>
        </div>
        <div className="swing-frequency-ticks">
          {frequencies.map(value => <span key={value}
            style={{ left: `${(plotX(value) - plot.left) / (plot.right - plot.left) * 100}%` }}>{decimal.format(value)}</span>)}
        </div>
      </div>
      <p className="swing-x-label">Частота воздействия, Гц</p>
    </div>
    <RadioGroup className="swing-frequencies oscillation-options" aria-label="Частота воздействия" value={String(frequency)}
      onValueChange={value => setFrequency(Number(value))}>
      {frequencies.map(value => <RadioGroupItem key={value} value={String(value)}
        aria-label={`${decimal.format(value)} Гц`}>{decimal.format(value)}</RadioGroupItem>)}
    </RadioGroup>
    <p className="oscillation-observation" role="status">При {decimal.format(frequency)} Гц отклонение от середины доходит до <strong>{decimal.format(amplitude)}°</strong>.</p>
  </section>;
}

export function SpringEnergyLedger({ elastic, kinetic }) {
  const total = elastic + kinetic;
  const elasticShare = total > 0 ? 100 * elastic / total : 0;
  return <div className="spring-energy-ledger">
    <p>Весь запас <strong>{total.toLocaleString("ru")} Дж</strong></p>
    {total > 0 && <div className="spring-energy-band"
      style={{ gridTemplateColumns: `${elasticShare}fr ${100 - elasticShare}fr`, columnGap: elastic && kinetic ? undefined : 0 }} aria-hidden="true">
      <span /><span />
    </div>}
    <dl>
      <div><dt>В пружине</dt><dd>{elastic.toLocaleString("ru")} Дж</dd></div>
      <div><dt>В движении</dt><dd>{kinetic.toLocaleString("ru")} Дж</dd></div>
    </dl>
  </div>;
}

export function OscillationBudget({ figure }) {
  const { stiffness = 200, amplitudeCm = 5, displacementCm = 3 } = figure.study ?? {};
  const [offset, setOffset] = useState(displacementCm);
  const storedEnergy = cm => stiffness * (cm / 100) ** 2 / 2;
  const total = storedEnergy(amplitudeCm);
  const elastic = storedEnergy(offset), kinetic = total - elastic;
  return <div className="oscillation-budget-study" data-nodrag>
    <SpringStand positionFraction={offset / amplitudeCm} velocityFraction={-Math.sqrt(kinetic / total)} />
    <p>Смещение от равновесия</p>
    <RadioGroup className="moment-options" value={String(offset)} aria-label="Смещение груза"
      onValueChange={value => setOffset(Number(value))}>
      {[0, displacementCm, amplitudeCm].map(value =>
        <RadioGroupItem key={value} value={String(value)}>{value} см</RadioGroupItem>)}
    </RadioGroup>
    <div role="status"><SpringEnergyLedger elastic={elastic} kinetic={kinetic} /></div>
  </div>;
}

export function EnergyExchangePlot() {
  return <div className="energy-exchange">
    <svg className="energy-exchange-plot" viewBox="0 0 360 163" role="img"
      aria-label="У краёв пружина запасает всю энергию. В середине вся энергия приходится на движение. Сумма в любой точке одинакова.">
      <path className="energy-exchange-axis" d="M34 26V133H326 M180 26V133" />
      <path className="energy-exchange-total" d="M34 26H326" />
      <path className="energy-exchange-elastic" d="M34 26Q180 240 326 26" />
      <path className="energy-exchange-kinetic" d="M34 133Q180 -81 326 133" />
      <text x="25" y="30" textAnchor="end">E</text>
      <text x="34" y="155" textAnchor="middle">−A</text>
      <text x="180" y="155" textAnchor="middle">0</text>
      <text x="326" y="155" textAnchor="middle">+A</text>
    </svg>
    <div className="energy-exchange-key">
      <span>Энергия пружины</span><span>Кинетическая энергия</span>
    </div>
  </div>;
}

export function QuarterTurn() {
  return <div className="phase-turn">
    <svg className="phase-turn-drawing" viewBox="0 0 140 128" role="img" aria-label="Фазовый угол увеличился против часовой стрелки от 30 до 120 градусов.">
      <circle className="phase-turn-circle" cx="70" cy="64" r="45" />
      <path className="phase-turn-axis" d="M70 64H124 M70 64L108.97 41.5 M70 64L47.5 25.03" />
      <path className="phase-turn-quarter" d="M108.97 41.5A45 45 0 0 0 47.5 25.03" />
      <circle className="phase-turn-spot" cx="108.97" cy="41.5" r="3.5" />
      <circle className="phase-turn-arrival" cx="47.5" cy="25.03" r="4.5" />
    </svg>
    <dl>
      <div><dt>В начале</dt><dd>30°</dd></div>
      <div><dt>За 1 с</dt><dd>+90°</dd></div>
      <div><dt>Через 1 с</dt><dd>120°</dd></div>
    </dl>
  </div>;
}
