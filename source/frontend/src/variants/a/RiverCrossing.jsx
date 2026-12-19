import { memo, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Arrow, Figure, Label, Prop, palette, stroke } from "@/lessons/kit";
import { Observation } from "./Observation";

const width = 40, engine = 5, flow = 3;
// В оригинале 1536 × 1024 (веб-копия 1380 × 920) ось причалов проходит на 30,7% ширины.
// Отсчёт ведём по центру лодки, оставляя место у каждого причала для половины корпуса.
const dock = 98.5, start = 149, finish = 67;
const scale = (start - finish) / width;
const decimal = new Intl.NumberFormat("ru", { maximumFractionDigits: 1 }).format;

function courseToDock(aim) {
  const against = aim ? flow : 0;
  const across = Math.sqrt(engine ** 2 - against ** 2);
  return { across, drift: flow - against, angle: -Math.atan2(against, across) * 180 / Math.PI, duration: width / across };
}

const River = memo(function River() {
  return <>
    <image href="/art/lesson-plates/autumn-crossing-v1.webp" width="320" height="216" preserveAspectRatio="xMidYMid slice" />
    <path d={`M${dock} 49V165`} className={stroke.line + " " + stroke.dash} stroke={palette.warm} />
    {[start,finish].map(y => <path key={y} d={`M56 ${y}H110`} className={stroke.hair} stroke={palette.paper} opacity=".82" />)}
    <Arrow from={[56,start]} to={[56,finish]} kind="dimension" color={palette.paper} />
    <Label x={47} y={113} text={width + " м"} anchor="end" size="small" color={palette.paper} halo={false} />
    <Arrow from={[200,109]} to={[278,109]} kind="velocity" color={palette.paper} />
    <Label x={239} y={97} text={flow + " м/с"} anchor="middle" color={palette.paper} halo={false} />
  </>;
});

// Рябь и оставленная лодкой пена уходят с водой, линия пути остаётся привязана к берегу.
const glints = [[-18,79],[24,131],[62,84],[129,118],[148,79],[176,137],[194,63],[228,150],[251,119],[289,88]];
function Voyage({ course, time }) {
  const { across, drift, angle } = course;
  const x = dock + drift * time * scale;
  const y = start - across * time * scale;
  const wake = Math.min(20, time * engine * scale);
  return <Figure sheet="standard" tone="cream" className="observation-landscape"
    title={drift ? "Лодка держит курс поперёк течения" : "Лодка идёт к причалу напротив"}
    desc={drift ? "Нос смотрит вверх. Относительно берега лодка уходит по диагонали вправо."
      : "Нос повёрнут влево против течения. Центр лодки движется по линии между причалами."}>
    <River />
    <g transform={`translate(${time * flow * scale} 0)`}>
      {glints.map(([cx,cy],i) => <path key={`${cx},${cy}`} d={`M${cx} ${cy}l${4+i%4*2} -.35`}
        className={stroke.hair} stroke={palette.paper} opacity={0.29 + 0.18 * Math.sin(time * 2.4 + i * 5)} />)}
    </g>
    <path d={`M${dock} ${start}L${x} ${y}`} className={stroke.bold} stroke={palette.paper} />
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      {[-1,1].map(side => <g key={side} transform={`scale(${side} 1)`} opacity={Math.min(1,time * 2)}>
        <path d={`M4 -6Q6 1 ${7+wake*.4} ${wake+7}Q6 ${wake+2} 4 -6`} fill={palette.paper} opacity=".42" />
        <path d={`M2 12q2 ${wake*.42} 6 ${wake}`} className={stroke.hair} stroke={palette.paper} opacity=".6" />
      </g>)}
      <Prop name="launch" x={0} y={0} height={34} />
    </g>
  </Figure>;
}

export function RiverCrossing() {
  const [mode, setMode] = useState("across");
  const course = courseToDock(mode === "landing");
  function reading(t) {
    const time = Math.round(t * 10) / 10;
    return `${decimal(time)} с · поперёк ${decimal(time * course.across)} м\nСнос по течению ${decimal(time * course.drift)} м`;
  }
  return <>
    <ToggleGroup type="single" value={mode} onValueChange={v => v && setMode(v)}
      aria-label="Курс лодки" className="lesson-experiment-options lesson-stop-options" data-nodrag>
      <ToggleGroupItem value="across">Нос поперёк</ToggleGroupItem>
      <ToggleGroupItem value="landing">К причалу</ToggleGroupItem>
    </ToggleGroup>
    <Observation key={mode} name="Время переправы" max={course.duration} duration={course.duration * 1000}
      stops={[2,4,6,8,10].filter(t => t <= course.duration)} step={0.5} initial={0} reading={reading}>
      {time => <Voyage course={course} time={time} />}
    </Observation>
  </>;
}
