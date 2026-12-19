import { useId, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useStudyValue } from "@/lib/useStudyValue";
import { Arrow, Axes, Figure, Label, Prop, linear, palette, stroke } from "@/lessons/kit";
import { Observation } from "./Observation";
import { LessonArtwork } from "./LessonArt";

const timeMarks = Array.from({ length: 11 }, (_, i) => 10 * i);
const volume = t => Math.min(t, 60) / 5;
const x = linear(0, 100, 103, 252);
const y = linear(0, 12, 147, 42);
const decimal = n => n.toLocaleString("ru", { maximumFractionDigits: 1 });
const tenths = new Intl.NumberFormat("ru", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format;
const glassReading = t => {
  const moment = Math.round(t);
  const measured = moment % 10 === 0;
  return `${moment} с · ${decimal(volume(moment))} мл\n${measured ? "Отсчёт на шкале" : "Оценка по графику"}`;
};

// Масштаб на полу — 45 единиц на метр. Диагональ соединяет те же две
// точки, но не продолжает маршрут и не прибавляет коту ещё пять метров.
export function CatDisplacement({ figure }) {
  const [direct, setDirect] = useState(false);
  const part = useStudyValue(direct ? 1 : 0, 620);
  const start = [236, 238], turn = [101, 238], end = [101, 58];
  const tip = start.map((v, i) => v + (end[i] - v) * part);
  const paper = palette.paper;
  const room = <image href="/art/lesson-hooks/put-k-dveri-v1.webp" width="320" height="320" />;
  if (figure?.stage === "first") {
    return <div className="observation">
      <Figure sheet="strip" className="observation-landscape" title="Первый участок пути"
        desc="От точки рядом со столом к месту поворота три метра влево.">
        <g transform="translate(0 -184)">
          {room}
          <Arrow from={start} to={turn} color={paper} />
          <circle cx={start[0]} cy={start[1]} r="3" fill={palette.warm} />
          <Label x={168.5} y={226} text="3 м" color={paper} anchor="middle" halo={false} />
        </g>
      </Figure>
    </div>;
  }
  return <div className="observation" data-nodrag>
    <Figure sheet="square" className="observation-landscape" title="От стола к двери"
      desc={direct ? "Прямая от стола до кота равна пяти метрам." : "Кот прошёл три метра влево, затем четыре метра к двери."}>
      {room}
      <g opacity={1 - .34 * part}>
        <path className="fig-hair" stroke={paper} d="M101 220h18v18" />
        <Arrow from={start} to={turn} color={paper} />
        <Arrow from={turn} to={end} color={paper} />
        <Label x={168.5} y={259} text="3 м" color={paper} anchor="middle" halo={false} />
        <Label x={86} y={150} text="4 м" color={paper} anchor="end" halo={false} />
      </g>
      <Arrow from={start} to={tip} kind="ray" color={palette.warm} />
      <circle cx={start[0]} cy={start[1]} r="3" fill={palette.warm} />
      <g opacity={Math.max(0, 4 * part - 3)}>
        <Label x={184} y={142} text="5 м" color={palette.warm} weight={700} halo={false} />
      </g>
    </Figure>
    <ToggleGroup type="single" className="lesson-experiment-options" aria-label="Что измеряем"
      value={direct ? "direct" : "route"} onValueChange={v => v && setDirect(v === "direct")}>
      <ToggleGroupItem value="route">Путь</ToggleGroupItem>
      <ToggleGroupItem value="direct">Перемещение</ToggleGroupItem>
    </ToggleGroup>
    <div className="observation-reading" role="status">{direct ? "По прямой до кота 5 м" : "С поворотом 3 + 4 = 7 м"}</div>
  </div>;
}

export function WaterReadings() {
  const uid = useId().replace(/:/g, "");
  const water = "water-column-" + uid;
  return <Observation name="Время наблюдения" duration={6500} stops={timeMarks} initial={30} reading={glassReading}>
    {t => {
      const top = y(volume(t));
      const part = `M103 147L${x(Math.min(t, 60))} ${top}H${x(t)}`;
      return <Figure title="Как наполняется мерный цилиндр" tone="cream"
        desc="За первую минуту показания растут от 0 до 12 мл. С 60 до 100 секунд каждый отсчёт даёт 12 мл. Эти точки на графике лежат на одной высоте.">
        <defs>
          <linearGradient id={water}>
            <stop stopColor={palette.velocity} /><stop offset=".35" stopColor="#92dfef" />
            <stop offset=".77" stopColor="#61b2ca" /><stop offset="1" stopColor={palette.cold} />
          </linearGradient>
        </defs>
        <ellipse cx="46" cy="169" rx="33" ry="3" fill={palette.ink} opacity=".08" />
        {t > 0 && <g>
          <path d={`M32.8 ${top}V147Q46 151 59.2 147V${top}Z`} fill={`url(#${water})`} />
          <ellipse cx="46" cy={top} rx="13.2" ry="2" fill="#bef1f3" stroke={palette.velocity} />
        </g>}
        <Prop name="graduated-glass" x={46} y={9} width={60} anchor="top" />
        <path className={stroke.hair} stroke={palette.ink}
          d={Array.from({ length: 7 }, (_, i) => `M${i % 3 ? 55 : 50} ${y(i * 2)}H61`).join("")} />
        <path className={`${stroke.hair} ${stroke.dash}`} stroke={palette.accent} d={`M62 ${top}H${x(t)}V147`} />
        <Axes origin={[103, 147]} xEnd={311} yEnd={14} xLabel="$t$, с" yLabel="$V$, мл" grid
          xTicks={[0, 30, 60, 100].map(v => ({ at: x(v), label: v }))}
          yTicks={[6, 12].map(v => ({ at: y(v), label: v }))} />
        <path className={stroke.line} stroke={palette.guide} d={`M103 147L${x(60)} 42H${x(100)}`} />
        <path className={stroke.bold} stroke={palette.velocity} d={part} />
        {timeMarks.map(mark => <circle key={mark} cx={x(mark)} cy={y(volume(mark))} r="2.6"
          fill={mark <= t ? palette.velocity : palette.guide} />)}
        <circle cx={x(t)} cy={top} r="5.2" fill={palette.accent} stroke={palette.paper} strokeWidth="2" />
      </Figure>;
    }}
  </Observation>;
}

// A quarter turn and a free flight at the same speed. Arc length rθ is
// continuous with the length of the straight track at the release point.
const radius = 60;
const arc = radius * Math.PI / 2;
const release = 34;
const stage = p => p < release ? "На ободе" : p === release ? "Момент отрыва" : "По касательной";
export function TangentRelease() {
  const light = "ember-" + useId().replace(/:/g, "");
  return <Observation name="Положение искры" duration={3700} initial={release} stops={[0, 17, release, 67, 100]} reading={stage}>
    {p => {
      const turn = Math.PI / 2 * p / release;
      const angle = Math.min(turn, Math.PI / 2);
      const distance = Math.max(0, radius * turn - arc);
      const px = 81 - radius * Math.cos(angle) + distance;
      const py = 99 - radius * Math.sin(angle);
      return <Figure title="Как искра сходит с круга" className="observation-ember"
        desc="До отрыва метка движется по ободу. В верхней точке радиус вертикален, а скорость направлена вправо.">
        <defs><radialGradient id={light}>
          <stop stopColor="#fff5c3" /><stop offset=".27" stopColor="#ffae49" stopOpacity=".84" />
          <stop offset="1" stopColor="#ff6c11" stopOpacity="0" />
        </radialGradient></defs>
        <Prop name="abrasive-wheel" x={81} y={99} width={120} rotate={turn * 180 / Math.PI} />
        <path className={`${stroke.line} ${stroke.dash}`} stroke={palette.paper} opacity=".8"
          d={`M81 99L${px - distance} ${py}`} />
        <path className={stroke.hair} stroke={palette.warm} d="M81 39H295" opacity=".65" />
        {p >= release && <path className={stroke.hair} stroke={palette.paper} d="M81 51H93V39" />}
        <Label x={296} y={75} text="Касательная" size="small" anchor="end" color={palette.paper} halo={false} />
        <Arrow from={[px, py]} to={[px + 39 * Math.sin(angle), py - 39 * Math.cos(angle)]} color={palette.warm} />
        <circle cx={px} cy={py} r="16" fill={`url(#${light})`} />
        <circle cx={px} cy={py} r="3.1" fill="#fffde1" />
      </Figure>;
    }}
  </Observation>;
}

// The marker follows the signal front. Individual 100 MHz oscillations cannot
// be resolved at this distance. Both anchors are in the uncropped painting.
const broadcast = { tower: 192, antenna: 1475, height: 233 };
const signalReading = p => `${Math.round(p)} мкс · ${tenths(Math.round(p) * .3)} км`;

export function RadioDelay() {
  const { tower, antenna, height } = broadcast;
  return <Observation name="Время после отправки сигнала" duration={4600}
    stops={[0, 25, 50, 75, 100]} initial={0} reading={signalReading}>
    {p => {
      const front = tower + (antenna - tower) * p / 100;
      return <svg className="observation-landscape" viewBox="0 0 1774 887" role="img"
        aria-label="Передний край сигнала проходит 30 км от мачты до приёмника за 100 микросекунд.">
        <image width="1774" height="887" href="/art/lesson-plates/valley-broadcast.webp" />
        <path d={`M${tower} ${height}H${antenna}`} stroke="#fff1ce" strokeOpacity=".6" strokeWidth="5" strokeDasharray="12 24" />
        <path d={`M${tower} ${height}H${front}`} stroke="#ffce91" strokeWidth="7" strokeLinecap="round" />
        <circle cx={front} cy={height} r="41" fill="#ffb053" opacity=".23" />
        <circle cx={front} cy={height} r="17" fill="#fffceb" />
        {p === 100 && <circle cx={antenna} cy={height} r="59" stroke="#ffe8b6" strokeWidth="6" fill="none" />}
      </svg>;
    }}
  </Observation>;
}

export function TrainSpeeds({ figure }) {
  const [frame, setFrame] = useState("train");
  return <div className="observation" data-nodrag>
    <LessonArtwork art={figure.art} className="observation-landscape" sizes="(max-width:560px) 94vw, 500px" />
    <ToggleGroup type="single" className="lesson-experiment-options" aria-label="Где находится наблюдатель"
      value={frame} onValueChange={v => v && setFrame(v)}>
      <ToggleGroupItem value="train">В вагоне</ToggleGroupItem>
      <ToggleGroupItem value="station">На перроне</ToggleGroupItem>
    </ToggleGroup>
    <dl className="observation-speeds" aria-live="polite" aria-atomic="true">
      <div><dt>Мяч</dt><dd>{frame === "train" ? 5 : 25} м/с</dd></div>
      <div><dt>Свет в вакууме</dt><dd>≈ 300 000 км/с</dd></div>
    </dl>
  </div>;
}

// Compare mean paths, not a particular particle's random decay time.
const beta = .998;
const restTime = 2.2; // microseconds
const meanTime = restTime / Math.sqrt(1 - beta ** 2);
const meanPath = microseconds => microseconds * beta * .3; // km, c ≈ 300 m/µs

export function MuonPath() {
  const [dilated, setDilated] = useState(false);
  const time = dilated ? meanTime : restTime;
  const fraction = useStudyValue(time / meanTime, 740);
  const end = 130 + fraction * 798;
  const reading = dilated ? `≈ ${decimal(meanTime)} мкс · ${decimal(meanPath(meanTime))} км` : "2,2 мкс · ≈ 660 м";
  return <div className="observation" data-nodrag>
    <div className="muon-horizon">
      <svg className="observation-landscape" role="img" viewBox="0 0 1536 1024"
        aria-label={"Средний путь мюона со скоростью 0,998 скорости света. " + reading}>
        <image width="1536" height="1024" href="/art/lesson-plates/muon-sky.webp" />
        <path d="M336 130V928" stroke="#c3dfff" strokeWidth="5" strokeDasharray="10 19" />
        <path d={`M336 130V${end}`} stroke="#ffde9e" strokeWidth="9" strokeLinecap="round" />
        <circle cx="336" cy={end} r="39" fill="#ffde9e" opacity=".23" />
        <circle cx="336" cy={end} r="16" fill="#fffcf5" />
      </svg>
      <div className="muon-reading" role="status">Средний путь<strong>{reading}</strong></div>
    </div>
    <ToggleGroup type="single" className="lesson-experiment-options" aria-label="Учёт замедления времени"
      value={dilated ? "earth" : "estimate"} onValueChange={v => v && setDilated(v === "earth")}>
      <ToggleGroupItem value="estimate">Без поправки</ToggleGroupItem>
      <ToggleGroupItem value="earth">С поправкой</ToggleGroupItem>
    </ToggleGroup>
  </div>;
}
