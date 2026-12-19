import { useId, useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { fmt } from "@/lib/format";
import { PhysicsArrow } from "./PhysicsArrow";

const iceMass = 100;
const waterMass = 200;
const waterCapacity = 4.2; // Дж/(г·К)
const iceCapacity = 2.1;
const fusionHeat = 336; // Дж/г
const heatStep = iceMass * iceCapacity * 20 / 1000;
const firstMelt = 1;
const lastMelt = firstMelt + iceMass * fusionHeat / (1000 * heatStep);
const finalStep = 12;
const plotWidth = 280;
const plotHeight = 153;
const xFor = step => step / 13 * plotWidth;
const yFor = temperature => (36 - temperature) / 64 * plotHeight;
const plateauY = yFor(0);
const plateauX = xFor(firstMelt);
const plateauWidth = xFor(lastMelt) - plateauX;

// Масса пропорциональна объёму кубика, а не длине ребра.
function PhaseSample({ vessel, ice, water = 0 }) {
  const dish = vessel === "saucer";
  const edge = Math.cbrt(ice / iceMass);
  return <div className="phase-sample" data-vessel={vessel} aria-hidden="true">
    <img className="phase-vessel" src={"/art/lesson-plates/" + vessel + ".webp"} alt="" />
    {dish && <img className="phase-water" src="/art/lesson-plates/meltwater.webp" alt=""
      style={{ width: Math.sqrt(water / iceMass) * 74 + "%" }} />}
    <img className="phase-ice" src="/art/lesson-plates/ice.webp" alt=""
      style={{ width: edge * (dish ? 38 : 54) + "%", top: dish ? undefined : (24 - 21 * edge) + "%" }} />
  </div>;
}

export function HeatCapacity() {
  const [rise, setRise] = useState(1);
  return <div className="lesson-figure-experiment" data-nodrag>
    <div className="phase-pair">
      {[["Лёд", "saucer", iceCapacity], ["Вода", "calorimeter", waterCapacity]].map(([label, vessel, capacity]) =>
        <div key={vessel}>
          <PhaseSample vessel={vessel} ice={vessel === "saucer" ? iceMass : 0} />
          <span>{label}, {iceMass} г</span>
          <strong>{fmt(iceMass * rise * capacity)} Дж</strong>
          <span className="phase-energy-track" aria-hidden="true">
            <span data-phase={vessel === "saucer" ? "ice" : "water"}
              style={{ width: 100 * rise * capacity / (5 * waterCapacity) + "%" }} />
          </span>
        </div>)}
    </div>
    <RadioGroup className="lesson-experiment-options lesson-readout-options phase-options" aria-label="Нагрев без смены фазы"
      value={String(rise)} onValueChange={value => setRise(Number(value))}>
      {[1, 2, 5].map(k => <RadioGroupItem key={k} value={String(k)}>+{k} К</RadioGroupItem>)}
    </RadioGroup>
  </div>;
}

export function IceBalance() {
  const sliderId = useId();
  const [start, setStart] = useState(20);
  const available = waterMass * waterCapacity * start;
  const needed = iceMass * fusionHeat;
  const remaining = Math.max(0, iceMass - available / fusionHeat);
  const temperature = Math.max(0, available - needed) / ((waterMass + iceMass) * waterCapacity);
  const reading = fmt(start) + " °C";
  return <div className="lesson-melting lesson-figure-experiment" data-nodrag>
    <div className="phase-initial">{iceMass} г льда при 0 °C и {waterMass} г воды</div>
    <div className="phase-mixture">
      <PhaseSample vessel="calorimeter" ice={remaining} />
      <dl aria-live="polite">
        <dt>Осталось льда</dt><dd>{fmt(remaining)} г</dd>
        <dt>Смесь</dt><dd>{fmt(temperature)} °C</dd>
      </dl>
    </div>
    <div className="lesson-reflection-control melting-control">
      <span id={sliderId}>Вода до смешивания</span><output>{reading}</output>
      <Slider className="lesson-reflection-slider" min={10} max={60} step={5} value={[start]}
        onValueChange={([value]) => setStart(value)}
        thumbProps={{ "aria-labelledby": sliderId, "aria-valuetext": reading }} />
    </div>
  </div>;
}

function MeltingPlot({ x, y, reading }) {
  return <div className="melting-chart" role="img" aria-label="Температура от подведённой теплоты" aria-description={reading}>
    <span className="melting-temperature-label" aria-hidden="true">t, °C</span>
    <div className="melting-temperature-ticks" aria-hidden="true">
      {[30, 0, -20].map(temperature => <span key={temperature}
        style={{ top: yFor(temperature) / plotHeight * 100 + "%" }}>{fmt(temperature)}</span>)}
    </div>
    <div className="melting-plot" aria-hidden="true">
      <svg viewBox={"0 0 " + plotWidth + " " + plotHeight} preserveAspectRatio="none">
        <rect className="melting-plateau-field" x={plateauX} y={plateauY} width={plateauWidth} height={plotHeight - plateauY} />
        <path className="melting-guide" d={"M0 " + plateauY + "H" + plotWidth} />
        <PhysicsArrow from={[0, plotHeight]} to={[0, 0]} color="var(--melting-axis)" />
        <PhysicsArrow from={[0, plotHeight]} to={[plotWidth, plotHeight]} color="var(--melting-axis)" />
        <polyline className="melting-curve" points={[
          [xFor(0), yFor(-20)], [plateauX, plateauY], [xFor(lastMelt), plateauY], [xFor(finalStep), yFor(30)],
        ].map(point => point.join(",")).join(" ")} />
        <path className="melting-plateau-line" d={"M" + plateauX + " " + plateauY + "h" + plateauWidth} />
        <path className="melting-current-line" d={"M" + x + " " + y + "V" + plotHeight} />
      </svg>
      <span className="melting-plot-name" style={{ left: (plateauX + plateauWidth / 2) / plotWidth * 100 + "%",
        top: plateauY / plotHeight * 100 + "%" }}>Плавление</span>
      <span className="melting-current" style={{ left: x / plotWidth * 100 + "%", top: y / plotHeight * 100 + "%" }} />
    </div>
    <div className="melting-heat-ticks" aria-hidden="true">
      {[firstMelt, lastMelt].map(step => <span key={step}
        style={{ left: xFor(step) / plotWidth * 100 + "%" }}>{fmt(step * heatStep)}</span>)}
    </div>
    <span className="melting-heat-label" aria-hidden="true">Q, кДж</span>
  </div>;
}

export function Melting() {
  const heatId = useId();
  const [step, setStep] = useState(0);
  const heat = step * heatStep;
  const melted = iceMass * Math.min(1, Math.max(0, (step - firstMelt) / (lastMelt - firstMelt)));
  const ice = iceMass - melted;
  const temperature = step < firstMelt ? -20 : Math.max(0, (step - lastMelt) * 10);
  const tempLabel = fmt(temperature) + " °C";
  const heatLabel = fmt(heat) + " кДж";
  const reading = heatLabel + ", " + tempLabel + ", льда " + fmt(ice) + " г, воды " + fmt(melted) + " г";
  return <div className="lesson-melting lesson-figure-experiment" data-nodrag>
    <header className="melting-header">
      <PhaseSample vessel="saucer" ice={ice} water={melted} />
      <div className="melting-thermometer">
        <span>В начале 100 г льда при −20 °C</span>
        <strong><span className="sr-only">Сейчас </span>{tempLabel}</strong>
      </div>
    </header>
    <MeltingPlot x={xFor(step)} y={yFor(temperature)} reading={reading} />
    <MassReadings rows={[{ parts: [
      { label: "Лёд", value: ice, phase: "ice" },
      { label: "Вода", value: melted, phase: "water" },
    ] }]} />
    <div className="lesson-reflection-control melting-control">
      <span id={heatId}>Подведено тепла</span><output>{heatLabel}</output>
      <Slider className="lesson-reflection-slider" min={0} max={finalStep} step={1} value={[step]}
        onValueChange={([value]) => setStep(value)}
        thumbProps={{ "aria-labelledby": heatId, "aria-valuetext": reading }} />
    </div>
  </div>;
}

export function MassReadings({ rows, unit = "г" }) {
  return <div className="phase-mass-readings">
    {rows.map(({ title, parts }, index) => <div key={title ?? index}>
      {title && <p>{title}</p>}
      <div className="phase-mass-bar" aria-hidden="true">
        {parts.map(({ phase, value }) => <span key={phase} data-phase={phase} style={{ flexGrow: value }} />)}
      </div>
      <dl className="phase-mass-values">
        {parts.map(({ phase, value, label }) => <div key={phase} data-phase={phase}>
          <dt>{label}</dt><dd>{fmt(value)} {unit}</dd>
        </div>)}
      </dl>
    </div>)}
  </div>;
}

export function MassComparison({ figure }) {
  return <MassReadings rows={figure.rows} />;
}

export function HeatingStages({ figure }) {
  return <EnergyStageBars stages={figure.stages} />;
}

export function EnergyStageBars({ stages }) {
  const max = Math.max(...stages.map(stage => stage.energy));
  return <ol className="phase-energy-stages">
    {stages.map(({ label, energy, phase }) => <li key={label}>
      <span>{label}</span><strong>{fmt(energy)} кДж</strong>
      <span className="phase-energy-track" aria-hidden="true">
        <span data-phase={phase} style={{ width: energy / max * 100 + "%" }} />
      </span>
    </li>)}
  </ol>;
}
