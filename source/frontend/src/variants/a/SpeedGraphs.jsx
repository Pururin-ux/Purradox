import { memo, useState } from "react";
import { Axes, Figure, Label, linear, palette, stroke } from "@/lessons/kit";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useStudyValue } from "@/lib/useStudyValue";
import { Observation } from "./Observation";

const decimal = new Intl.NumberFormat("ru", { maximumFractionDigits: 4 }).format;
const ticks = (values, axis) => values.map(label => ({ at: axis(label), label }));

export function StopTimeline({ figure }) {
  const { distance, movingSeconds, waitingSeconds } = figure.study;
  const [interval, choose] = useState("moving");
  const whole = movingSeconds + waitingSeconds;
  const duration = interval === "whole" ? whole : movingSeconds;
  const avg = distance / duration;
  const rounded = Math.round(avg * 10) / 10;
  const x = linear(0, whole, 50, 259);
  const mark = x(useStudyValue(duration, 270));
  const stop = x(movingSeconds);
  return <div className="lesson-stop-study" data-nodrag>
    <Figure sheet="wide" tone="sand" title="Путь до светофора"
      desc={`За ${movingSeconds} секунд пройдено ${distance} метров. Следующие ${waitingSeconds} секунд путь постоянен.`}>
      <Axes origin={[50,121]} xEnd={310} yEnd={10} xLabel="$t$, с" yLabel="$s$, м"
        xTicks={ticks([0,movingSeconds,whole],x)} yTicks={[{at:47,label:distance}]} grid />
      <path d={`M50 121L${stop} 47`} className={stroke.bold} stroke={palette.accent} />
      <path d={`M${stop} 47H${x(whole)}`} className={stroke.bold} stroke={palette.force} />
      <Label x={104} y={64} text="Едет" anchor="middle" size="small" color={palette.accent} halo={false} />
      <Label x={(stop+x(whole))/2} y={35} text="Ждёт" size="small" color={palette.force} anchor="middle" halo={false} />
      <path d={`M50 156v10m0 -5H${mark}m0 -5v10`} className={stroke.line} stroke={palette.ink} />
      <circle cx={mark} cy={47} r="5" fill={palette.ink} stroke={palette.paper} className={stroke.solid} />
    </Figure>
    <ToggleGroup type="single" value={interval} onValueChange={value => value && choose(value)}
      aria-label="Интервал для средней скорости" className="lesson-experiment-options lesson-stop-options">
      <ToggleGroupItem value="moving">Едет</ToggleGroupItem>
      <ToggleGroupItem value="whole">Едет и ждёт</ToggleGroupItem>
    </ToggleGroup>
    <p className="lesson-stop-result" role="status">
      <span>{distance} м за {duration} с</span>
      <strong>{rounded === avg ? "" : "≈ "}{decimal(rounded)} м/с</strong>
    </p>
  </div>;
}

const timeX = linear(0,300,52,263);
const positionY = linear(0,600,86,33);
const pathY = linear(0,1200,181,125);
const tripTimes = [0,120,180,300];
const TripLines = memo(function TripLines() {
  const x = timeX, p = positionY, s = pathY;
  return <>
    <Axes origin={[x(0),p(0)]} xEnd={310} yEnd={9} yLabel="$x$, м"
      yTicks={ticks([0,600],p)} />
    <Axes origin={[x(0),s(0)]} xEnd={310} yEnd={104} yLabel="$s$, м" xLabel="$t$, с"
      yTicks={ticks([0,600,1200],s)} xTicks={ticks(tripTimes,x)} />
    {tripTimes.slice(1).map(t => <path key={t} d={`M${x(t)} 33V181`}
      className={stroke.hair + " " + stroke.dash} stroke={palette.grid} />)}
    <path d={`M52 33H${x(120)}M52 ${s(600)}H${x(120)}M52 125H${x(300)}`}
      className={stroke.hair} stroke={palette.grid} />
    <path d={`M52 86L${x(120)} 33H${x(180)}L${x(300)} 86`} className={stroke.bold} stroke={palette.accent} />
    <path d={`M52 181L${x(120)} ${s(600)}H${x(180)}L${x(300)} 125`} className={stroke.bold} stroke={palette.velocity} />
  </>;
});

function tripAt(t) {
  const there = Math.min(t,120) * 5;
  const back = Math.max(0,t-180) * 5;
  return { position: there - back, path: there + back };
}

function tripReading(t) {
  const seconds = Math.round(t * 10) / 10;
  const { position, path } = tripAt(seconds);
  return `${decimal(seconds)} с · координата ${decimal(position)} м\nПройдено ${decimal(path)} м`;
}

function TripMarkers({ time }) {
  const { position, path } = tripAt(time);
  const at = timeX(time);
  return <Figure sheet="standard" tone="cream" title="Обратная дорога от светофора"
    desc="На обратном пути от 180 до 300 с координата падает с 600 м до нуля, а пройденный путь возрастает с 600 до 1200 м.">
    <TripLines />
    <path className={stroke.line + " " + stroke.dot} stroke={palette.ink} d={`M${at} 26V181`} />
    <circle cx={at} cy={positionY(position)} r="5" fill={palette.accent} stroke={palette.paper} className={stroke.solid} />
    <circle cx={at} cy={pathY(path)} r="5" fill={palette.velocity} stroke={palette.paper} className={stroke.solid} />
  </Figure>;
}

export function ReturnRide() {
  return <Observation name="Время поездки" initial={300} max={300} step={15} duration={10000}
    stops={[60,120,180,240,300]} reading={tripReading}>
    {time => <TripMarkers time={time} />}
  </Observation>;
}

const x = linear(0,3,33,258), y = linear(0,9,142,24);
const first = x(1);
const SlopeGrid = memo(function SlopeGrid() {
  // Квадратичная кривая Безье точно воспроизводит параболу, включая касание в начале.
  return <>
    <Axes origin={[x(0),y(0)]} xEnd={307} yEnd={11} yLabel="$x$, м" xLabel="$t$, с"
      xTicks={ticks([0,1,2,3], x)} yTicks={ticks([1,4,9], y)} grid />
    <path d={`M${x(0)} ${y(0)}Q${x(1.5)} ${y(0)} ${x(3)} ${y(9)}`} stroke={palette.ink} className={stroke.line} />
    <path d={`M${x(0.5)} ${y(0)}L${x(3)} ${y(5)}`} stroke={palette.velocity} className={stroke.bold} />
    <path d="M12 194H32" className={stroke.bold} stroke={palette.velocity} />
    <Label x={39} y={199} size="small" text="Касательная" halo={false} />
    <path d="M171 194H191" className={stroke.bold + " " + stroke.dash} stroke={palette.force} />
    <Label x={198} y={199} size="small" text="Секущая" halo={false} />
  </>;
});

function SlopeGraph({ span }) {
  const moving = useStudyValue(span, 330);
  const end = 1 + moving;
  return <Figure sheet="standard" title="Секущая на графике координаты"
    desc={`Первая точка при 1 с, вторая при ${decimal(1+span)} с. Пунктир постепенно поворачивается к касательной.`}>
    <SlopeGrid />
    <path d={`M${x(end)} ${y(end*end)}V142`} stroke={palette.force} className={stroke.line + " " + stroke.dot} />
    <path d={`M${first} ${y(1)}L${x(3)} ${y(1+(2+moving)*2)}`}
      stroke={palette.force} className={stroke.bold + " " + stroke.dash} />
    <circle cx={first} cy={y(1)} r="5" fill={palette.velocity} stroke={palette.paper} className={stroke.solid} />
    <circle cx={x(end)} cy={y(end*end)} r="5" fill={palette.force} stroke={palette.paper} className={stroke.solid} />
  </Figure>;
}

export function PositionSlope() {
  const [span,setSpan] = useState(2);
  const end = 1 + span, distance = end ** 2 - 1;
  return <div className="lesson-figure-experiment lesson-position-slope" data-nodrag>
    <SlopeGraph span={span} />
    <p className="lesson-slope-interval">От 1 до {decimal(end)} с · Δt = {decimal(span)} с</p>
    <RadioGroup value={String(span)} onValueChange={value => setSpan(Number(value))}
      aria-label="Интервал для секущей" className="lesson-experiment-options lesson-readout-options">
      {[2,1,.5,.25].map(value => <RadioGroupItem key={value} value={String(value)}>{decimal(value)} с</RadioGroupItem>)}
    </RadioGroup>
    <dl className="lesson-contour-readings" aria-live="polite">
      <div><dt>По секущей</dt><dd>{decimal(distance / span)} м/с</dd></div>
      <div><dt>В момент 1 с</dt><dd>2 м/с</dd></div>
    </dl>
    <p className="lesson-slope-sample">От 1 до {decimal(end**2)} м. Делим {decimal(distance)} м на {decimal(span)} с.</p>
  </div>;
}
