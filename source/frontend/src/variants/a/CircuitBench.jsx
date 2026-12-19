import { useId, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import "./circuit-bench.css";

const artwork = "/art/electricity/study/";
const blade = artwork + "copper-arm.webp";
const painted = {
  width: 1774,
  height: 887,
  pivot: [665, 470],
  saddle: [830, 470],
  arm: { x: 650, y: 408, width: 186, height: 120 },
};
const seriesPainting = {
  width: 1774,
  height: 887,
  pivot: [795, 308],
  saddle: [979, 308],
  arm: { x: 778.27, y: 238.86, width: 207.42, height: 133.82 },
  filaments: [[478, 231], [1310, 231]],
};

const paintedMeters = { source: [9.1, 66], total: [20.7, 34.7], first: [75.5, 30.5], second: [78.5, 65] };
const diagramMeters = { source: [15, 54], total: [18.6, 14.5], first: [75.5, 41], second: [76.5, 79.4] };
const seriesMeters = { source: [15, 54], total: [19, 19], first: [41.5, 52], second: [70, 52] };

function Readings({ values, voltage, points, lamps, parallel = true }) {
  const rows = [
    ["total", "I", parallel ? "Общий ток до разветвления" : "Ток в цепи", values[0]],
    ["first", "I₁", lamps ? "Ток через верхнюю лампу" : "Ток через первый резистор", values[1]],
    ["second", "I₂", lamps ? "Ток через нижнюю лампу" : "Ток через второй резистор", values[2]],
  ];
  return <>
    <span className="circuit-voltage" style={place(points.source)}>{voltage} В</span>
    <dl className="circuit-meter-layer" aria-label="Показания" aria-live="polite" aria-atomic="true">
      {rows.map(([id, symbol, label, value]) => <div className="circuit-meter" key={id} data-meter={id}
        style={{ "--meter-x": points[id][0] + "%", "--meter-y": points[id][1] + "%" }}>
        <dt><span aria-hidden="true">{symbol}</span><span className="sr-only">{label}</span></dt>
        <dd>{value} А</dd>
      </div>)}
    </dl>
  </>;
}

function place([x, y]) {
  return { left: x + "%", top: y + "%" };
}

function KnifeTarget({ switchId, hint, onUse }) {
  return <label htmlFor={switchId} className="circuit-knife-target" aria-hidden="true"
    data-hint={Boolean(hint)} onClick={onUse} data-nodrag>
    {hint && <span className="circuit-knife-hint">{hint}</span>}
  </label>;
}

export function CircuitViews({ view, onChange }) {
  return <ToggleGroup type="single" className="circuit-view-select" value={view} aria-label="Вид цепи"
    onValueChange={value => { if (value) onChange(value); }} data-nodrag>
    <ToggleGroupItem value="bench">Стенд</ToggleGroupItem>
    <ToggleGroupItem value="diagram">Схема</ToggleGroupItem>
  </ToggleGroup>;
}

export function CircuitBranchSwitch({ id, closed, onChange, label = "Вторая ветвь" }) {
  return <div className="circuit-control" data-nodrag>
    <label htmlFor={id} id={id + "-label"}>{label}</label>
    <Switch id={id} aria-labelledby={id + "-label"} checked={closed} onCheckedChange={onChange} />
  </div>;
}

function Flow({ closed }) {
  return <g className="circuit-flow">
    <path d="m338 346 18 12-18 12 M760 201l18 12-18 12 M848 752l-18 12 18 12" />
    <path className="circuit-flow-second" data-live={closed} d="m940 491 18 12-18 12" />
  </g>;
}

function PaintedCircuit({ closed, voltage, r1, r2, values, description, switchId, lamps, series, hint, onKnifeUse }) {
  const cap = useId().replaceAll(":", "");
  const contactLight = cap + "-contact";
  const filamentLight = cap + "-filament";
  const board = artwork + (series ? "series-lamps-board" : lamps ? "lamps-board" : "evening-board");
  const { width, height, pivot, saddle, arm } = series ? seriesPainting : painted;
  const capSize = series ? 48 : 44;
  return <figure className="circuit-stage circuit-stage-painted" data-view="bench" data-series={series} aria-label={description}>
    <img src={board + ".webp"} width={width} height={height} alt="" decoding="async" draggable="false"
      srcSet={board + "-mobile.webp 720w, " + board + ".webp 1500w"}
      sizes="(max-width: 660px) 88vw, 820px" />
    <svg className="circuit-painted-parts" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <clipPath id={cap}>
          <ellipse cx={pivot[0]} cy={pivot[1] - 1} rx={series ? 20 : 18} ry={series ? 19 : 17} />
        </clipPath>
        <radialGradient id={contactLight}>
          <stop stopColor="#fff2b1" stopOpacity=".9" />
          <stop offset=".36" stopColor="#ffcb79" stopOpacity=".65" />
          <stop offset="1" stopColor="#ff9a5e" stopOpacity="0" />
        </radialGradient>
        {lamps && <radialGradient id={filamentLight}>
          <stop stopColor="#fffaaf" stopOpacity=".97" />
          <stop offset=".3" stopColor="#ffd879" stopOpacity=".9" />
          <stop offset=".46" stopColor="#ffae57" stopOpacity=".57" />
          <stop offset="1" stopColor="#ff914f" stopOpacity="0" />
        </radialGradient>}
      </defs>
      {lamps && !series && <g className="circuit-lamp-trace" data-live={!closed}>
        <path d="M224 507C265 493 253 443 273 409S329 348 421 359 M476 332C507 306 501 216 599 212C706 206 821 210 941 212 M1166 212C1254 205 1363 207 1413 221S1485 289 1500 328" />
        <path className="circuit-lamp-return" d="M1521 401C1517 485 1524 570 1511 643S1449 763 1337 763H449C352 761 285 693 240 663" />
      </g>}
      {!series && <Flow closed={closed} />}
      {lamps && !series && <>
        <ellipse className="circuit-bulb-light" data-lamp="1" data-live="true" cx="1056" cy="144" rx="139" ry="121"
          fill={"url(#" + filamentLight + ")"} />
        <ellipse className="circuit-bulb-light" data-lamp="2" data-live={closed} cx="1162" cy="426" rx="139" ry="121"
          fill={"url(#" + filamentLight + ")"} />
      </>}
      {series && <g className="circuit-series-power" data-live={closed}>
        <path className="circuit-flow" d="M301 320l15 8-15 8 M657 323l15 8-15 8 M1103 324l15 8-15 8 M1106 672l-15 8 15 8" />
        {seriesPainting.filaments.map(([x, y], index) => <ellipse key={x} cx={x} cy={y} rx="145" ry="128"
          data-lamp={index + 1} fill={"url(#" + filamentLight + ")"} />)}
      </g>}
      <ellipse className="circuit-contact-light" data-live={closed} cx={saddle[0]} cy={saddle[1]} rx="66" ry="44"
        fill={"url(#" + contactLight + ")"} />
      <g className="circuit-arm" data-closed={closed}
        style={{ transformOrigin: pivot[0] + "px " + pivot[1] + "px" }}>
        <image className="circuit-arm-image" href={blade} preserveAspectRatio="none" {...arm} />
      </g>
      <image href={artwork + "copper-pivot.webp"} x={pivot[0] - capSize / 2} y={pivot[1] - capSize / 2 - 1} width={capSize} height={capSize}
        clipPath={"url(#" + cap + ")"} />
    </svg>
    {!lamps && <>
      <span className="circuit-painted-resistor" style={place([59.1, 15.2])}>R₁ · {r1} Ом</span>
      <span className="circuit-painted-resistor" style={place([66.8, 44.8])}>R₂ · {r2} Ом</span>
    </>}
    {series ? <span className="circuit-voltage" style={place([9, 65])}>{voltage} В</span>
      : <Readings values={values} voltage={voltage} points={paintedMeters} lamps={lamps} />}
    <KnifeTarget switchId={switchId} hint={hint} onUse={onKnifeUse} />
  </figure>;
}

const scheme = {
  left: 54,
  right: 574,
  split: 154,
  upper: 69,
  lower: 169,
  bottom: 225,
  knife: [210, 262],
};

function CircuitLoad({ from, to, y, name, resistance, lamp, lit }) {
  const center = (from + to) / 2;
  if (lamp) return <g className="circuit-lamp-symbol" data-lit={lit}>
    <path className="circuit-path" d={`M${from} ${y}H${center - 17} M${center + 17} ${y}H${to}`} />
    <circle className="circuit-symbol" cx={center} cy={y} r="17" />
    <path className="circuit-symbol" d={`M${center - 9} ${y - 9}l18 18 m0 -18 -18 18`} />
  </g>;
  return <g>
    <rect className="circuit-symbol" x={from} y={y - 12} width={to - from} height="24" rx="2" />
    <text className="circuit-symbol-text" x={center} y={y + 41} textAnchor="middle">
      {name} · {resistance} Ом
    </text>
  </g>;
}

function CircuitDiagram({ parallel, closed, voltage, r1, r2, values, description, switchId, lamps }) {
  const { left, right, split, upper, lower, bottom, knife: [pivot, saddle] } = scheme;
  const first = parallel ? [320, 418] : [210, 318];
  const second = parallel ? first : [398, 506];
  const readingsAt = Object.fromEntries(Object.entries(parallel ? diagramMeters : seriesMeters)
    .map(([name, [x, y]]) => [name, [x, 10 + y * .775]]));
  return <figure className="circuit-stage circuit-stage-diagram" data-view="diagram" aria-label={description}>
    <svg viewBox="0 0 640 320" aria-hidden="true"><g transform="translate(0 32)">
      <path className="circuit-path" d={`M${left} 106V${upper}H${first[0]} M${left} 134V${bottom}H${right}V${upper}H${second[1]}`} />
      <path className="circuit-symbol" d={`M${left - 17} 106h34 M${left - 10} 134h20`} />
      <text className="circuit-symbol-text" x={left - 27} y="100">+</text>
      <CircuitLoad from={first[0]} to={first[1]} y={upper} name="R₁" resistance={r1} lamp={lamps} lit />
      <CircuitLoad from={second[0]} to={second[1]} y={parallel ? lower : upper} name="R₂" resistance={r2} lamp={lamps} lit={closed} />
      {parallel ? <>
        <path className="circuit-path" data-live={closed}
          d={`M${split} ${upper}V${lower}H${pivot} M${saddle} ${lower}H${second[0]} M${second[1]} ${lower}H${right}`} />
        <path className="circuit-symbol circuit-scheme-knife" data-live={closed}
          d={`M${pivot} ${lower}L${saddle} ${closed ? lower : lower - 32}`} />
        <circle className="circuit-node" cx={split} cy={upper} r="4.8" />
        <circle className="circuit-node" cx={right} cy={lower} r="4.8" />
        <circle className="circuit-scheme-contact" cx={pivot} cy={lower} r="4.8" />
        <circle className="circuit-scheme-contact" cx={saddle} cy={lower} r="4.8" />
        <g className="circuit-scheme-flow">
          <path d="M120 64l8 5-8 5 M279 64l8 5-8 5 M343 220l-8 5 8 5" />
          <path className="circuit-flow-second" data-live={closed} d="M290 164l8 5-8 5" />
        </g>
      </> : <path className="circuit-path" d={`M${first[1]} ${upper}H${second[0]}`} />}
    </g></svg>
    <Readings values={values} voltage={voltage} points={readingsAt} parallel={parallel} lamps={lamps} />
    {parallel && <KnifeTarget switchId={switchId} />}
  </figure>;
}

function SeriesLampDiagram({ closed, voltage, description, switchId }) {
  return <figure className="circuit-stage circuit-stage-diagram" data-view="diagram" data-series="true" aria-label={description}>
    <svg viewBox="0 0 640 320" aria-hidden="true">
      <path className="circuit-path" d="M54 153V120H145 M225 120H268 M352 120H415 M495 120H574V231H54V182" />
      <path className="circuit-symbol" d="M37 153h34 M44 182h20" />
      <text className="circuit-symbol-text" x="30" y="146">+</text>
      <CircuitLoad from={145} to={225} y={120} lamp lit={closed} />
      <CircuitLoad from={415} to={495} y={120} lamp lit={closed} />
      <path className="circuit-symbol circuit-scheme-knife" d={closed ? "M268 120H352" : "M268 120L332 67"} />
      <circle className="circuit-scheme-contact" cx="268" cy="120" r="5" />
      <circle className="circuit-scheme-contact" cx="352" cy="120" r="5" />
      <path className="circuit-scheme-flow circuit-series-power" data-live={closed}
        d="M115 115l8 5-8 5 M390 115l8 5-8 5 M348 226l-8 5 8 5" />
    </svg>
    <span className="circuit-voltage" style={place([15, 55])}>{voltage} В</span>
    <KnifeTarget switchId={switchId} />
  </figure>;
}

export function CircuitBench({ parallel, closed, voltage, r1, r2, switchId, values, view, lamps = false }) {
  const [usedKnife, setUsedKnife] = useState(false);
  const series = lamps && !parallel;
  const description = lamps
    ? (closed ? "Обе лампы горят." : series ? "Цепь разомкнута. Обе лампы погасли." : "Верхняя лампа горит. Нижняя погасла.")
    : parallel
    ? "Параллельное соединение. Вторая ветвь " + (closed ? "замкнута." : "разомкнута.")
    : "Два последовательно соединённых резистора.";
  const Scene = (parallel || series) && view === "bench" ? PaintedCircuit : series ? SeriesLampDiagram : CircuitDiagram;
  return <Scene parallel={parallel} closed={closed} voltage={voltage} r1={r1} r2={r2}
    values={values} switchId={switchId} description={description} lamps={lamps} series={series}
    hint={usedKnife ? null : closed ? "Разомкнуть" : "Замкнуть"} onKnifeUse={() => setUsedKnife(true)} />;
}
