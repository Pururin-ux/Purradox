import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { fmt, plural } from "@/lib/format";
import { Axes, Figure, Label, linear, palette, stroke, tokens } from "@/lessons/kit";
import "./circuit-graphs.css";

// Контур из темы 35. В расчётах секунды, генри, фарады, омы.
const L = 0.01, C = 4e-6, U0 = 100;
const period = capacity => 2 * Math.PI * Math.sqrt(L * capacity);
const f0 = 1 / period(C);
const ms = seconds => fmt(seconds * 1000, 2);
const left = 54, right = 292, bottom = 158;
const voltage = linear(-U0, U0, 149, 43);
const ampere = linear(0, 1, bottom, 43);
const series = [palette.accent, palette.velocity];

function trace(samples, x, y) {
  return Array.from({ length: samples + 1 }, (_, i) => {
    const t = i / samples;
    return `${x(t).toFixed(2)},${y(t).toFixed(2)}`;
  }).join(" ");
}

function Chart({ title, description, xTicks, xLabel, current = false, children }) {
  return <Figure sheet="standard" title={title} desc={description}>
    <Axes origin={[left, bottom]} xEnd={313} yEnd={10} xTicks={xTicks}
      yLabel={current ? "$I_m$, А" : "$u$, В"}
      yTicks={current
        ? [0, 0.5, 1].map(i => ({ at: ampere(i), label: fmt(i) }))
        : [-U0, 0, U0].map(u => ({ at: voltage(u), label: u < 0 ? "−100" : u }))} />
    {!current && <path d={`M${left} ${voltage(0)}H${right}`} stroke={palette.guide} className={stroke.hair} />}
    <Label x={right} y={206} anchor="end" text={xLabel} size="small" />
    {children}
  </Figure>;
}

function Comparison({ title, label, options, selected, onSelect }) {
  return <div className="lc-comparison">
    <p>{title}</p>
    <RadioGroup className="lc-traces" aria-label={label} value={String(selected)}
      onValueChange={value => onSelect(Number(value))}>
      {options.map(([name, value], i) => <RadioGroupItem key={name} value={String(i)}
        style={{ "--lc-color": i ? tokens.velocity : tokens.accent }}>
        <span>{name}</span><strong>{value}</strong>
      </RadioGroupItem>)}
    </RadioGroup>
  </div>;
}

function Traces({ curves, selected, mark }) {
  return <>
    {curves.map((points, i) => <polyline key={i} points={points} stroke={series[i]}
      className={`lc-trace ${stroke.bold} ${i ? stroke.dash : ""}`} opacity={i === selected ? 1 : 0.58} />)}
    <circle cx={mark[0]} cy={mark[1]} r={4} fill={series[selected]} stroke={palette.paper} className={stroke.solid} />
  </>;
}

const periods = [period(C), period(4 * C)];
const time = linear(0, periods[1], left, right);
const waves = periods.map(T => trace(160, linear(0, 1, left, right),
  t => voltage(U0 * Math.cos(2 * Math.PI * t * periods[1] / T))));

export function LcPeriods() {
  const [selected, setSelected] = useState(0);
  const end = time(periods[selected]);
  return <div className="lc-plot" data-nodrag="">
    <Chart title="Напряжение на двух конденсаторах" xLabel="$t$, мс"
      description="За 2,51 мс в контуре с ёмкостью 4 мкФ проходят два колебания, а с ёмкостью 16 мкФ одно. Выделен первый период выбранной кривой."
      xTicks={[0, ...periods].map(t => ({ at: time(t), label: ms(t) }))}>
      <rect x={left} y={voltage(U0)} width={end - left} height={voltage(-U0) - voltage(U0)}
        fill={series[selected]} opacity=".09" className="lc-span" />
      <path d={`M${end} ${voltage(U0)}V${bottom}`} stroke={series[selected]} className={`${stroke.hair} ${stroke.dot}`} />
      <Traces curves={waves} selected={selected} mark={[end, voltage(U0)]} />
    </Chart>
    <Comparison title="Один период при 0,01 Гн" label="Выбери ёмкость конденсатора"
      options={periods.map((T, i) => [i ? "16 мкФ" : "4 мкФ", `${ms(T)} мс`])}
      selected={selected} onSelect={setSelected} />
  </div>;
}

// Начальный ток равен нулю. Через n полных периодов энергия снова сосредоточена в конденсаторе.
const resistance = 1;
const alpha = resistance / (2 * L);
const omega = Math.sqrt(1 / (L * C) - alpha ** 2);
const dampedPeriod = 2 * Math.PI / omega;
const peak = t => U0 * Math.exp(-alpha * t);
const envelope = t => peak(t) * Math.hypot(1, alpha / omega);
const atTime = linear(0, 0.014, left, right);
const dampedTrace = fn => trace(528, t => atTime(t * 0.014), t => voltage(fn(t * 0.014)));
const damped = dampedTrace(t => peak(t) * (Math.cos(omega * t) + alpha / omega * Math.sin(omega * t)));
const bounds = [dampedTrace(envelope), dampedTrace(t => -envelope(t))];

export function LcDamping() {
  const [cycles, setCycles] = useState(11);
  const t = cycles * dampedPeriod, u = peak(t);
  const energy = C * u ** 2 / 2 * 1000;
  const count = `${cycles} ${plural(cycles, "период", "периода", "периодов")}`;
  const reading = `${count}, ${ms(t)} мс, ${Math.round(u)} В, ${fmt(energy)} мДж`;
  return <div className="lc-plot" data-nodrag="">
    <Chart title="Затухание колебаний при сопротивлении 1 Ом" xLabel="$t$, мс"
      description="Пунктир ограничивает размах колебаний напряжения. Метка движется по вершинам через каждый полный период."
      xTicks={[0, 5, 10, 14].map(ms => ({ at: atTime(ms / 1000), label: ms }))}>
      {bounds.map((points, i) => <polyline key={i} points={points} stroke={palette.velocity}
        className={`${stroke.line} ${stroke.dash}`} />)}
      <polyline points={damped} stroke={palette.accent} className={stroke.line} />
      <g transform={`translate(${atTime(t)} ${voltage(u)})`}>
        <circle r={7} fill={palette.accent} opacity=".18" />
        <circle r={4} fill={palette.accent} stroke={palette.paper} className={stroke.solid} />
      </g>
    </Chart>
    <div className="lc-time"><span>{count}</span><strong>{ms(t)} мс</strong></div>
    <Slider className="lc-slider" min={0} max={11} step={1} value={[cycles]} onValueChange={([n]) => setCycles(n)}
      thumbProps={{ "aria-label": "Число полных колебаний", "aria-valuetext": reading }} />
    <div className="lc-peaks">
      <span>Амплитуда <strong>{Math.round(u)} В</strong></span>
      <span>Энергия <strong>{fmt(energy)} мДж</strong></span>
    </div>
  </div>;
}

// Масштаб вблизи пика: на участке 400–1600 Гц его ширина на телефоне была бы всего 2–3 px.
const peakBand = 50;
const frequency = linear(f0 - peakBand, f0 + peakBand, left, right);
const current = (f, r) => {
  const w = 2 * Math.PI * f;
  return 1 / Math.hypot(r, w * L - 1 / (w * C));
};
const resistances = [1, 2];
const resonance = resistances.map(r => trace(200, linear(0, 1, left, right),
  t => ampere(current(f0 + (2 * t - 1) * peakBand, r))));

export function LcResonance() {
  const [selected, setSelected] = useState(0);
  return <div className="lc-plot" data-nodrag="">
    <Chart title="Зависимость амплитуды тока от частоты вблизи резонанса" xLabel="$f$, Гц" current
      description="При сопротивлении 1 Ом максимальная амплитуда тока равна 1 А. При 2 Ом она равна 0,5 А. Вершины обеих кривых приходятся на одну частоту."
      xTicks={[750, f0, 840].map(f => ({ at: frequency(f), label: Math.round(f) }))}>
      <path d={`M${frequency(f0)} ${ampere(1)}V${bottom}`} className={`${stroke.hair} ${stroke.dot}`} stroke={palette.guide} />
      <Traces curves={resonance} selected={selected} mark={[frequency(f0), ampere(current(f0, resistances[selected]))]} />
    </Chart>
    <Comparison title={`Пик тока при ${Math.round(f0)} Гц`} label="Выбери сопротивление контура"
      options={resistances.map(r => [`${r} Ом`, `${fmt(current(f0, r))} А`])}
      selected={selected} onSelect={setSelected} />
  </div>;
}
