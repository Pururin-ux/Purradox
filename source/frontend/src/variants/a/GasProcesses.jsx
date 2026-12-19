import { useId, useMemo, useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { fmt } from "@/lib/format";
import { gasState } from "@/lib/studyModels";
import { PhysicsArrow } from "./PhysicsArrow";
import "./gas-processes.css";

const cylinderCrop = { x: 60, y: 19, width: 1664, height: 853 };
const instrumentMarks = [
  { symbol: "p", x: 185, y: 127, label: "Давление", reading: "Отсчёт манометра от вакуума" },
  { symbol: "T", x: 784, y: 116, label: "Температура", reading: "Столбик термометра" },
  { symbol: "V", x: 770, y: 475, label: "Объём", reading: "Площадь сечения × расстояние до поршня" },
];
const gaugeAngles = [-225, -180, -135, -90, -45, 0, 45];
const gaugePoint = (angle, radius) => [435 + radius * Math.cos(angle), 186 + radius * Math.sin(angle)];

export function GasStateInstrument() {
  return <div className="gas-state-instrument">
    <div className="gas-state-art">
      <img src="/art/lesson-plates/gas-state-cylinder.webp" width="880" height="451" decoding="async"
        alt="Манометр и термометр входят в закрытый отсек слева от подвижного поршня." />
      <svg viewBox={`${cylinderCrop.x} ${cylinderCrop.y} ${cylinderCrop.width} ${cylinderCrop.height}`} aria-hidden="true">
        <g className="gas-state-ticks">
          {gaugeAngles.map(degrees => {
            const angle = degrees * Math.PI / 180;
            const [x1, y1] = gaugePoint(angle, 80), [x2, y2] = gaugePoint(angle, 92);
            return <line key={degrees} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
          {[83, 117, 151, 185, 219, 253, 287].map(y => <line key={y} x1="644" y1={y} x2="654" y2={y} />)}
        </g>
        <path d="M272 127H327 M656 116H700" className="gas-state-guides" />
        <path d="M313 570v38 M313 589H908 M908 570v38" className="gas-state-volume" />
      </svg>
      {instrumentMarks.map(({ symbol, x, y }) => <span key={symbol} aria-hidden="true" className="gas-state-symbol" data-symbol={symbol}
        style={{ left: `${(x - cylinderCrop.x) / cylinderCrop.width * 100}%`, top: `${(y - cylinderCrop.y) / cylinderCrop.height * 100}%` }}>{symbol}</span>)}
    </div>
    <dl className="gas-state-key">
      {instrumentMarks.map(({ symbol, label, reading }) => <div key={symbol}>
        <dt><i>{symbol}</i> {label}</dt><dd>{reading}</dd>
      </div>)}
    </dl>
  </div>;
}

export function GasStatePair({ states }) {
  const products = states.map(({ pressure, volume }) => pressure * volume);
  const maximum = Math.max(...products);
  return <div className="gas-state-pair" aria-label="Сравнение произведений давления и объёма">
    {states.map(({ label, pressure, volume }, index) => <div className="gas-state-pair-row" key={label}>
      <div><span>{label}</span><strong>{fmt(products[index])} кПа·л</strong></div>
      <div className="gas-state-pair-scale" aria-hidden="true"><span style={{ width: `${products[index] / maximum * 100}%` }} /></div>
      <p>{fmt(pressure)} кПа × {fmt(volume)} л</p>
    </div>)}
  </div>;
}

const graphPoint = (x, y) => [52 + 104 * x, 163 - 52 * y];
const segment = (from, to) => [graphPoint(...from), graphPoint(...to)].join(" ");
const graphTraces = {
  flat: { points: segment([.47, 1], [2.43, 1]), end: graphPoint(2.43, 1) },
  vertical: { points: segment([1, .31], [1, 2.35]), end: graphPoint(1, 2.35) },
  rising: { points: segment([.45, .45], [2.35, 2.35]), end: graphPoint(2.35, 2.35) },
  inverse: {
    points: Array.from({ length: 49 }, (_, index) => {
      const volume = .45 + index * (2.43 - .45) / 48;
      return graphPoint(volume, 1 / volume).map(value => value.toFixed(2)).join(",");
    }).join(" "),
    end: graphPoint(2.43, 1 / 2.43),
  },
};
const graphCoordinates = [
  { id: "pv", label: "p(V)", x: "V", y: "p", traces: ["flat", "vertical", "inverse"] },
  { id: "pt", label: "p(T)", x: "T", y: "p", traces: ["flat", "rising", "vertical"] },
  { id: "vt", label: "V(T)", x: "T", y: "V", traces: ["rising", "flat", "vertical"] },
];
const processes = [
  { name: "Изобара", constant: "p", color: "#935921", mark: "M-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z" },
  { name: "Изохора", constant: "V", color: "#356e70", mark: "M-5 -5h10v10h-10Z" },
  { name: "Изотерма", constant: "T", color: "#77519a", mark: "M0 -6L6 0 0 6 -6 0Z" },
];

export function GasCoordinates() {
  const [coordinateId, setCoordinateId] = useState("pv");
  const coordinates = graphCoordinates.find(item => item.id === coordinateId);
  return <div className="gas-coordinate-study" data-nodrag>
    <RadioGroup value={coordinateId} onValueChange={setCoordinateId} aria-label="Координаты графика" className="gas-coordinate-options">
      {graphCoordinates.map(({ id, label }) => <RadioGroupItem key={id} value={id}>{label}</RadioGroupItem>)}
    </RadioGroup>
    <svg viewBox="0 0 360 193" role="img" aria-label={`Три газовых процесса в координатах ${coordinates.label}.`}
      className="lesson-figure-svg gas-coordinate-plot" data-coordinates={coordinateId}>
      <g className="gas-coordinate-axes">
        <PhysicsArrow from={[52, 163]} to={[328, 163]} />
        <PhysicsArrow from={[52, 163]} to={[52, 23]} />
        <text x="42" y="21" textAnchor="middle">{coordinates.y}</text>
        <text x="328" y="186" textAnchor="end">{coordinates.x}</text>
        <text x="43" y="178" textAnchor="end">0</text>
      </g>
      {processes.map(({ name, constant, color, mark }, index) => {
        const type = coordinates.traces[index];
        const trace = graphTraces[type];
        return <g key={name} style={{ "--gas-curve": color }} data-process={constant}>
          {type === "rising" && <polyline className="gas-process-line gas-process-extension" points={segment([0, 0], [.45, .45])} />}
          <polyline className="gas-process-line" points={trace.points} />
          <path className="gas-process-mark" d={mark} transform={`translate(${trace.end.join(" ")})`} />
        </g>;
      })}
    </svg>
    <ul className="gas-process-key">
      {processes.map(({ name, constant, color, mark }) => <li key={name} style={{ "--gas-curve": color }}>
        <svg viewBox="-11 -8 22 16" aria-hidden="true">
          <path className="gas-process-line" d="M-10 0H10" />
          <path className="gas-process-mark" d={mark} />
        </svg>
        <span>{name}, {constant} постоянно</span>
      </li>)}
    </ul>
  </div>;
}

const plotWidth = 350, plotHeight = 188, maxPressure = 900, maxVolume = 30;
const volumeTicks = [10, 20, 30];
const pressureTicks = [900, 600, 300, 0];
const volumeX = (value, maximum = maxVolume) => value / maximum * plotWidth;
const pressureY = (value, maximum = maxPressure) => (1 - value / maximum) * plotHeight;
const isotherm = temperature => Array.from({ length: 51 }, (_, index) => {
  const volume = 5 + index / 2;
  return `${volumeX(volume).toFixed(2)},${pressureY(gasState(temperature, volume).pressureKpa).toFixed(2)}`;
}).join(" ");

function PressureVolumePlot({ label, description, maxP, maxV, pressures, volumes, deltaVolume, children }) {
  return <div className="gas-law-scale" role="img" aria-label={label} aria-description={description}>
    <span className="gas-law-pressure-label" aria-hidden="true">p, кПа</span>
    <div className="gas-law-pressure-ticks" aria-hidden="true">
      <span className="gas-law-tick-width">{Math.max(...pressures)}</span>
      {pressures.map(value => <span key={value} style={{ top: `${100 - value / maxP * 100}%` }}>{value}</span>)}
    </div>
    <svg viewBox={`0 0 ${plotWidth} ${plotHeight}`} preserveAspectRatio="none" className="gas-law-plot" aria-hidden="true">
      {volumes.map(value => <path className="gas-law-grid" key={value} d={`M${volumeX(value, maxV)} 0V${plotHeight}`} />)}
      {pressures.filter(value => value !== 0).map(value => <path className="gas-law-grid" key={value} d={`M0 ${pressureY(value, maxP)}H${plotWidth}`} />)}
      <path className="gas-law-axis" d={`M0 0V${plotHeight}H${plotWidth}`} />
      {children}
    </svg>
    <div className="gas-law-volume-ticks" aria-hidden="true">
      {volumes.map(value => <span key={value} style={{ left: `${value / maxV * 100}%` }}>{deltaVolume ? fmt(value) : value}</span>)}
    </div>
    <span className="gas-law-volume-label" aria-hidden="true">{deltaVolume ? "ΔV, л" : "V, л"}</span>
  </div>;
}

export function IsothermPlot({ temperature, volume, reference }) {
  const line = useMemo(() => isotherm(temperature), [temperature]);
  const baseline = useMemo(() => isotherm(reference.temperature), [reference.temperature]);
  const currentPressure = gasState(temperature, volume).pressureKpa;
  const referencePressure = gasState(reference.temperature, reference.from).pressureKpa;
  const changedTemperature = temperature !== reference.temperature;
  const x = volumeX(volume), y = pressureY(currentPressure);
  const baseX = volumeX(reference.from), baseY = pressureY(referencePressure);
  return <figure className="gas-law-chart">
    <figcaption>Давление при {temperature} К</figcaption>
    <PressureVolumePlot label={`Давление при ${temperature} К`}
      description={`Сейчас ${volume} л и ${fmt(currentPressure, 1)} кПа. В начале ${reference.from} л и ${fmt(referencePressure, 1)} кПа при ${reference.temperature} К.`}
      maxP={maxPressure} maxV={maxVolume} pressures={pressureTicks} volumes={volumeTicks}>
      {changedTemperature && <polyline className="gas-law-baseline" points={baseline} />}
      <polyline className="gas-law-curve" points={line} />
      <path className="gas-law-guide" d={`M0 ${y}H${x}V${plotHeight}`} />
      <circle className="gas-law-start" cx={baseX} cy={baseY} r="6.5" />
      <circle className="gas-law-current" cx={x} cy={y} r="3.7" />
    </PressureVolumePlot>
    <p className="gas-law-key">Кольцо отмечает начало при {reference.from} л и {reference.temperature} К. При смене температуры штрихи показывают исходную изотерму.</p>
  </figure>;
}

export const isPressureVolumeGraph = ({ xLabel, yLabel }) => xLabel === "V, л" && yLabel === "p, кПа";

export function GasWorkPlot({ points, showArea, description, scale, className = "", selected }) {
  const hatchId = useId();
  const volumes = scale?.volumes ?? [...new Set(points.map(([volume]) => volume))].sort((a, b) => a - b);
  const pressures = scale?.pressures ?? [...new Set([0, ...points.map(([, pressure]) => pressure)])].sort((a, b) => b - a);
  const maxV = scale?.maxV ?? Math.max(...volumes) * 1.17;
  const maxP = scale?.maxP ?? Math.max(...pressures) * 1.17;
  const positions = points.map(([v, p]) => [volumeX(v, maxV), pressureY(p, maxP)]);
  const [startX, startY] = positions[0];
  const [endX, endY] = positions.at(-1);
  const closed = startX === endX && startY === endY;
  const area = showArea && (closed || endX !== startX);
  const route = "M" + positions.map(([x, y]) => x + " " + y).join("L");
  const states = points.map(([v, p]) => `${v} л и ${p} кПа`).join(" → ");
  const ink = "var(--work-current, #8a4b76)";
  return <div className={`gas-work-chart ${className}`}>
    <PressureVolumePlot label={scale?.deltaVolume ? "Давление и изменение объёма" : "Давление от объёма"} description={description ?? `${states}.`}
      maxP={maxP} maxV={maxV} pressures={pressures} volumes={volumes} deltaVolume={scale?.deltaVolume}>
      {area && <>
        <defs><pattern id={hatchId} patternUnits="userSpaceOnUse" width="12" height="12">
          <path className="gas-work-hatch" d="M-3 3L3 -3 M0 12L12 0 M9 15L15 9" />
        </pattern></defs>
        <path className="gas-work-area" style={{ "--work-hatch": `url(#${hatchId})` }}
          d={route + (closed ? "Z" : `V${plotHeight}H${startX}Z`)} />
      </>}
      {closed && <path d={route + "Z"} className="gas-cycle-line" stroke={ink} />}
      {positions.slice(1).map((to, index) => {
        const from = positions[index];
        if (!closed) return <PhysicsArrow key={index} from={from} to={to} color={ink} />;
        const along = ratio => from.map((value, axis) => value + (to[axis] - value) * ratio);
        return <PhysicsArrow key={index} from={along(.32)} to={along(.63)} color={ink} />;
      })}
      <circle className="gas-work-start" cx={startX} cy={startY} r="4.7" />
      {selected > 0 && <circle className="gas-law-current" cx={positions[selected][0]} cy={positions[selected][1]} r="7" />}
    </PressureVolumePlot>
  </div>;
}

export function GasWorkRamp({ figure }) {
  return <GasWorkPlot points={figure.points} showArea className="gas-law-chart" />;
}

export function EngineHeatFlow({ figure }) {
  const outlet = figure.heat - figure.work;
  const thickness = 60;
  const workWidth = thickness * figure.work / figure.heat;
  const outletWidth = thickness - workWidth;
  const band = (start, centre, width) => {
    const end = centre - width / 2;
    return `M86 ${start}C140 ${start} 171 ${end} 237 ${end}v${width}C171 ${end + width} 140 ${start + width} 86 ${start + width}Z`;
  };
  return <div className="engine-heat-flow">
    <p className="engine-heat-source">От нагревателя <strong>{figure.heat} Дж</strong></p>
    <div className="engine-heat-branches">
      <svg viewBox="0 0 240 136" preserveAspectRatio="none" aria-hidden="true">
        <path className="engine-heat-in" d={`M3 38H86v${thickness}H3Z`} />
        <path className="engine-heat-work" d={band(38, 34, workWidth)} />
        <path className="engine-heat-out" d={band(38 + workWidth, 102, outletWidth)} />
      </svg>
      <div className="engine-heat-values">
        <p>В работу <strong>{figure.work} Дж</strong></p>
        <p>Отвод теплоты <strong>{outlet} Дж</strong></p>
      </div>
    </div>
  </div>;
}

const workScale = { maxP: 165, maxV: 5.25, pressures: [140, 100, 0], volumes: [2, 4] };
const workModes = [
  { id: "expansion", label: "Расширить", volumes: [2, 4], pressures: [100, 100] },
  { id: "compression", label: "Сжать", volumes: [4, 2], pressures: [100, 100] },
  { id: "heating", label: "Закрепить", volumes: [2, 2], pressures: [100, 140] },
];

export function GasWork() {
  const [modeId, setMode] = useState(workModes[0].id);
  const mode = workModes.find(option => option.id === modeId);
  const [v0, v1] = mode.volumes;
  const [p0, p1] = mode.pressures;
  const work = p0 * (v1 - v0);
  const workText = `${work > 0 ? "+" : ""}${fmt(work)} Дж`;
  const summary = v0 !== v1 ? `Объём ${v0} → ${v1} л при ${p0} кПа.` : `Давление ${p0} → ${p1} кПа при ${v0} л.`;
  return <div className="gas-work" data-mode={modeId} data-nodrag>
    <RadioGroup className="gas-work-options" value={modeId} onValueChange={setMode} aria-label="Процесс с газом">
      {workModes.map(({ id, label }) => <RadioGroupItem key={id} value={id}>{label}</RadioGroupItem>)}
    </RadioGroup>
    <p className="gas-work-result" role="status"><span>{summary}</span><strong>Работа газа <span>{workText}</span></strong></p>
    <GasWorkPlot points={[[v0, p0], [v1, p1]]} scale={workScale} showArea className="gas-law-chart"
      description={`${summary} Работа газа ${workText}.`} />
  </div>;
}
