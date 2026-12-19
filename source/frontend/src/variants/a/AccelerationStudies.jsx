import { Axes, Figure, Label, Prop, palette, stroke } from "@/lessons/kit";
import { motionState } from "@/lib/studyModels";
import { Observation } from "./Observation";

// Only round the displayed numbers. The drawings and the readouts share the same instant.
const live = new Intl.NumberFormat("ru", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format;
const paused = new Intl.NumberFormat("ru", { maximumFractionDigits: 4 }).format;

// 100 px on the 2172 × 724 sheet represent a metre. The seam between the doors
// is at x = 1086. Only the carriage and its reflected light pass the fixed marks.
const metre = 27;
const imageScale = metre / 100;
const onPlatform = x => 38.5 + x * metre;
const doorAt = seconds => motionState(0, 0.5, seconds).x;
const exposures = [0, 2, 4, 6];

function readDoor(t, playing) {
  const decimal = playing ? live : paused;
  return `${decimal(t)} с · от старта ${decimal(doorAt(t))} м`;
}

export function PlatformDeparture() {
  return <Observation name="Время с отправления" initial={0} duration={6000} max={6}
    step={0.2} stops={exposures} reading={readDoor}>
    {time => {
      const door = onPlatform(doorAt(time));
      return <Figure sheet="standard" className="observation-landscape" title="Электричка трогается"
        desc="За первые две секунды стык дверей смещается на метр, за следующие две ещё на три, затем ещё на пять. Отсчёты на платформе даны в метрах.">
        <image href="/art/lesson-plates/platform-doors-v1.webp" x={door - 1086 * imageScale} y={0}
          width={2172 * imageScale} height={724 * imageScale} />
        <path fill={palette.ink} d="M0 165H320V216H0Z" />
        {exposures.map(t => {
          const x = doorAt(t);
          return <g key={t} transform={`translate(${onPlatform(x)} 0)`}>
            <path d="M0 144v16" stroke={palette.warm} className={stroke.bold} />
            <Label x={0} y={194} anchor="middle" text={t === 6 ? "9 м" : String(x)}
              color={time >= t ? palette.warm : palette.paper} halo={false} />
          </g>;
        })}
        <path d={`M${onPlatform(0)} 165H${door}`} stroke={palette.warm} className={stroke.line} />
        <g transform={`translate(${door} 0)`}>
          <path d="M0 124V165" stroke={palette.paper} className={stroke.line + " " + stroke.dash} />
          <circle cy={165} r={5} style={{fill:palette.warm}} stroke={palette.ink} className={stroke.line} />
        </g>
      </Figure>;
    }}
  </Observation>;
}

export function TrainDistance() {
  return <Figure sheet="standard" tone="cream" title="Путь электрички за время разгона"
    desc="За десять секунд скорость растёт от нуля до пяти метров в секунду. Под графиком ровно половина прямоугольника. Это 25 метров.">
    <path d="M37 176H257V36Z" fill={palette.warm} />
    <Axes origin={[37,176]} xEnd={310} yEnd={10} yLabel="$v$, м/с" xLabel="$t$, с"
      xTicks={[0,5,10].map(label => ({ at:37 + 22 * label, label }))} yTicks={[{ at:36, label:5 }]} />
    <path d="M37 36H257V176" className={stroke.hair + " " + stroke.dash} stroke={palette.guide} />
    <path d="M37 176L257 36" className={stroke.bold} stroke={palette.velocity} />
    <Label x={188} y={143} text="25 м" anchor="middle" halo={false} />
  </Figure>;
}

// The scooter starts at 2 m/s and gains 1 m/s every second.
const xAt = t => 37 + 44 * t;
const yAt = v => 176 - 20 * v;
const speedAt = t => 2 + t;
function readAreas(t, playing) {
  const decimal = playing ? live : paused;
  const base = 2 * t, extra = t * t / 2;
  // At slider marks the two areas have exact finite readouts. Between them
  // show the corresponding speed instead of adding independently rounded lengths.
  const detail = !playing && Number.isInteger(t * 10)
    ? `${decimal(base)} м + ${decimal(extra)} м`
    : `Скорость ${decimal(speedAt(t))} м/с`;
  return `${decimal(t)} с · путь ${decimal(base + extra)} м\n${detail}`;
}

export function AccelerationArea() {
  return <Observation name="Время разгона самоката" initial={5} duration={5000} max={5}
    step={0.1} stops={[1,2,3,4,5]} reading={readAreas}>
    {t => <Figure sheet="standard" tone="cream" title="Путь самоката за пять секунд"
      desc="Скорость растёт с 2 до 7 м/с. Прямоугольник под графиком даёт 10 м пути, а треугольник над ним ещё 12,5 м.">
      <path d={`M37 176V136H${xAt(t)}V176Z`} fill={palette.accentSoft} />
      <path d={`M37 136H${xAt(t)}V${yAt(speedAt(t))}Z`} fill={palette.warm} />
      <Axes origin={[37,176]} xEnd={310} yEnd={10} yLabel="$v$, м/с" xLabel="$t$, с"
        yTicks={[2,7].map(label => ({ at:yAt(label), label }))} xTicks={[0,1,2,3,4,5].map(label => ({ at:xAt(label), label }))} />
      <path d="M37 36H257V176M37 136H257" className={stroke.hair + " " + stroke.dash} fill="none" stroke={palette.guide} />
      <path d="M37 136L257 36" className={stroke.bold} stroke={palette.velocity} />
      <path d={`M${xAt(t)} 176V${yAt(speedAt(t))}`} stroke={palette.velocity} className={stroke.line} />
      <circle cx={xAt(t)} cy={yAt(speedAt(t))} r={4.5} style={{fill:palette.paper}} stroke={palette.velocity} className={stroke.bold} />
      {t === 5 && <>
        <Label x={152} y={162} text="10 м" anchor="middle" halo={false} />
        <Label x={196} y={112} text="12,5 м" anchor="middle" halo={false} />
      </>}
    </Figure>}
  </Observation>;
}

// The same car at 15 m/s on two surfaces. Distances are measured at its centre.
// The painted road centrelines fall at 27.5% and 72% of the height.
const surfaces = [
  { title:"Асфальт", y:59, deceleration:6, ink:palette.paper },
  { title:"Лёд", y:155, deceleration:1.5, ink:palette.ink },
];
const stopAt = (t, a) => motionState(15, -a, Math.min(t, 15 / a)).x;
const roadX = distance => 27 + distance * (266 / 75);

function readCars(t, playing) {
  const decimal = playing ? live : paused;
  return `${decimal(t)} с торможения\n` + surfaces.map(({title,deceleration}) =>
    `${title} ${decimal(stopAt(t,deceleration))} м`).join("\n");
}

export function BrakingDistances() {
  return <div className="lesson-braking-distances">
    <Observation name="Время торможения" initial={10} duration={10000} max={10}
      step={0.1} stops={[1,2.5,5,7.5,10]} reading={readCars}>
      {time => <Figure sheet="standard" className="observation-landscape" title="Одинаковая скорость в начале торможения"
        desc="Вверху сухой асфальт, внизу ледяная дорога. До полной остановки на асфальте проходит 2,5 секунды, на льду 10 секунд.">
        <image href="/art/lesson-plates/season-road-v1.webp" width="320" height="216" preserveAspectRatio="xMidYMid slice" />
        {surfaces.map(({title,y,deceleration,ink}) => {
          const x = roadX(stopAt(time,deceleration));
          return <g key={title}>
            <path d={`M27 ${y+14}H${x}`} stroke={ink} className={stroke.line} />
            {[0,1,2,3,4].map(i => <path key={i} d={`M${roadX(i*18.75)} ${y+10}v7`} stroke={ink} className={stroke.line} />)}
            <ellipse cx={x-1} cy={y+2} rx="22" ry="10" fill={palette.ink} opacity=".35" />
            <Prop name="hatchback" x={x} y={y-2} width={43} />
            <circle cx={x} cy={y+14} r={3.5} className={stroke.line} stroke={ink} style={{fill:palette.warm}} />
          </g>;
        })}
      </Figure>}
    </Observation>
  </div>;
}
