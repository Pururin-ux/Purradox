import { useId, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { fmt } from "@/lib/format";
import { LessonProp } from "./LessonArt";
import { MassReadings } from "./PhaseStudies";
import { PhysicsArrow } from "./PhysicsArrow";
import "./humidity-studies.css";

const vaporDots = [[101,74],[142,90],[220,67],[249,114],[83,116],[198,100],[118,120],[243,88],
  [154,70],[213,124],[172,118],[178,80],[255,68],[133,104],[228,107],[191,64]];
const condensationDrops = [[75,112],[284,83],[279,122],[75,81],[261,135],[88,132]];

export function CoolingJar({ figure }) {
  const { samples, volumeLitres, totalMg } = figure;
  const [temperature, setTemperature] = useState(samples.at(-1)[0]);
  const temperatureId = useId();
  const saturation = samples.find(([t]) => t === temperature)[1] * volumeLitres;
  const vapor = Math.min(totalMg, saturation);
  const liquid = totalMg - vapor;
  const percent = Math.round(vapor / saturation * 100);
  const phase = liquid > 0 ? "Появились капли" : totalMg === saturation ? "Пар достиг насыщения" : "Пар ещё ненасыщенный";
  const drops = liquid > 0 ? Math.max(1, Math.round(liquid / totalMg * condensationDrops.length * 2)) : 0;
  return <div className="lesson-figure-experiment humidity-jar" data-nodrag>
    <svg viewBox="0 0 360 182" role="img" className="humidity-jar-art"
      aria-label={`Закрытая банка объёмом ${volumeLitres} л. Пар ${fmt(vapor)} мг, капли ${fmt(liquid)} мг.`}>
      <LessonProp name="glass-jar" x={49} y={10} width={262} height={161} fit="none" />
      {vaporDots.slice(0, Math.round(vapor / totalMg * vaporDots.length)).map(([x, y]) =>
        <circle key={x} cx={x} cy={y} r="2.4" className="humidity-vapor-dot" />)}
      {condensationDrops.slice(0, drops).map(([x, y]) =>
        <path key={y} className="humidity-condensation" transform={`translate(${x} ${y})`} d="M0 -8C3 -3 5 0 5 3a5 5 0 0 1 -10 0C-5 0 -3 -3 0 -8Z" />)}
    </svg>
    <div className="lesson-reflection-control humidity-jar-control">
      <span id={temperatureId}>Температура в банке</span><output>{temperature} °C</output>
      <Slider value={[temperature]} min={samples[0][0]} max={samples.at(-1)[0]} step={samples[1][0] - samples[0][0]}
        onValueChange={([value]) => setTemperature(value)} className="lesson-reflection-slider"
        thumbProps={{ "aria-labelledby": temperatureId, "aria-valuetext": `${temperature} °C, влажность ${percent} %, пар ${fmt(vapor)} мг, капли ${fmt(liquid)} мг` }} />
    </div>
    <div className="humidity-reading" role="status">
      <p className="humidity-percent">Влажность <strong>{percent} %</strong></p>
      <MassReadings unit="мг" rows={[{ parts: [
        { label: "Пар", value: vapor, phase: "vapor" },
        { label: "Капли", value: liquid, phase: "water" },
      ] }]} />
      <p>{phase}</p>
    </div>
  </div>;
}

export function DewPoint() {
  return <div className="dew-point-plot" role="img"
    aria-label="График давления от температуры. При охлаждении давление водяного пара почти постоянно до встречи с кривой насыщения. Эта точка — точка росы.">
    <span aria-hidden="true">Давление</span>
    <div className="dew-plot-area" aria-hidden="true">
      <svg viewBox="0 0 318 149" preserveAspectRatio="none">
        <PhysicsArrow from={[3, 143]} to={[3, 3]} color="var(--dew-axis)" />
        <PhysicsArrow from={[3, 143]} to={[315, 143]} color="var(--dew-axis)" />
        <path className="dew-saturation" d="M5 134Q70 126 136 88Q197 48 225 13" />
        <path className="dew-guide" d="M136 88V143" />
        <PhysicsArrow from={[299, 88]} to={[147, 88]} color="var(--dew-cooling)" dashed />
      </svg>
      <span className="dew-marker" />
    </div>
    <div className="dew-temperature-axis" aria-hidden="true"><span>Точка росы</span><span>Температура</span></div>
    <ul className="dew-key" aria-hidden="true">
      <li>Давление насыщения</li><li>Охлаждение</li>
    </ul>
  </div>;
}
