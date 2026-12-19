import { memo, useId, useState } from "react";
import { Observation } from "./Observation";
import { Axes, Figure, Label, Prop, linear, palette, stroke, tokens } from "@/lessons/kit";
import { useStudyValue } from "@/lib/useStudyValue";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { motionState } from "@/lib/studyModels";

const art = "/art/lesson-hooks/";
const number = (value) => (value < 0 ? "−" : "") + Math.abs(value).toLocaleString("ru", { maximumFractionDigits: 1 });
const metres = (value) => number(value) + " м";
const seconds = (value) => number(value) + " с";
const horizontal = (value) => value + "%";
const railwayMarks = [-8, -4, 0, 4, 8, 12, 16, 20];
const railwayX = value => 100 * (value + 8) / 28;
const platformLamp = 12;
const trainSpeed = 4;

const runnerRaces = {
  meeting: { speeds: [2, -1], gap: 18, duration: 8, maxPosition: 18, timeTicks: [0, 2, 4, 6, 8], positionTicks: [0, 6, 12, 18] },
  pursuit: { speeds: [6, 4], gap: 300, duration: 180, maxPosition: 1200, timeTicks: [0, 50, 100, 150], positionTicks: [0, 300, 600, 900, 1200] },
};

const RunnerLines = memo(function RunnerLines({ race, x, y }) {
  const { speeds, gap, duration, timeTicks, positionTicks } = race;
  return <>
    <Axes origin={[x(0), y(0)]} xEnd={310} yEnd={10} xLabel="$t$, с" yLabel="$x$, м" grid
      xTicks={timeTicks.map(t => ({ at: x(t), label: t }))}
      yTicks={positionTicks.map(value => ({ at: y(value) }))} />
    {positionTicks.map(value => <Label key={value} x={x(0)-15} y={y(value)+5} size="small"
      anchor="end" text={String(value)} color={palette.muted} />)}
    {speeds.map((speed,i) => {
      const start = i === 0 ? 0 : gap;
      return <path key={i} className={i === 0 ? stroke.bold : `${stroke.bold} ${stroke.dash}`}
        stroke={i === 0 ? palette.accent : palette.velocity}
        d={`M${x(0)} ${y(start)}L${x(duration)} ${y(start+speed*duration)}`} />;
    })}
  </>;
});

const meetingX = linear(0, runnerRaces.meeting.duration, 48, 263);
const pursuitX = linear(0, runnerRaces.pursuit.duration, 69, 270);
const meetingY = linear(0, runnerRaces.meeting.maxPosition, 150, 41);
const pursuitY = linear(0, runnerRaces.pursuit.maxPosition, 150, 41);

export function RunnerPositionGraph({ pursuit = false }) {
  const [selectedTime, setSelectedTime] = useState(3);
  const labelId = useId();
  const race = pursuit ? runnerRaces.pursuit : runnerRaces.meeting;
  const { speeds, gap, duration } = race;
  const time = pursuit ? gap / (speeds[0] - speeds[1]) : selectedTime;
  const moving = useStudyValue(time, 145);
  const x = pursuit ? pursuitX : meetingX, y = pursuit ? pursuitY : meetingY;
  const first = speeds[0] * time, second = gap + speeds[1] * time;
  const together = first === second;
  const positionX = x(moving);
  const firstY = y(speeds[0] * moving), secondY = y(gap + speeds[1] * moving);
  return <div className="runner-graph" data-nodrag>
    <div className="runner-graph-key">
      {speeds.map((speed,i) => <span key={speed}><i aria-hidden="true" style={{ color: i === 0 ? tokens.accent : tokens.velocity }} />
        {i === 0 ? "Первый" : "Второй"} · {speed < 0 ? "−" : "+"}{Math.abs(speed)} м/с</span>)}
    </div>
    <Figure tone="cream" title={pursuit ? "График погони" : "Координаты бегунов на дорожке"}
      desc={`Время ${seconds(time)}. Первый бегун на отметке ${metres(first)}, второй на отметке ${metres(second)}.`}>
      <RunnerLines race={race} x={x} y={y} />
      <path className={`${stroke.hair} ${stroke.dot}`} stroke={palette.ink}
        d={`M${positionX} 34V${y(0)}`} />
      {together && moving === time && <path className={`${stroke.hair} ${stroke.dot}`} stroke={palette.ink}
        d={`M${x(0)} ${firstY}H${positionX}`} />}
      <g transform={`translate(${positionX} ${secondY})`}>
        <rect x={-5} y={-5} width="10" height="10" transform="rotate(45)"
          fill={palette.paper} stroke={palette.velocity} vectorEffect="non-scaling-stroke" strokeWidth="1.5" />
      </g>
      <circle cx={positionX} cy={firstY} r={Math.min(4.8, 3.6 + Math.abs(firstY - secondY))}
        fill={palette.accent} stroke={palette.paper} />
    </Figure>
    {pursuit ? <p className="runner-meeting-result"><span>Встреча</span><strong>{seconds(time)} · {metres(first)}</strong></p>
      : <>
        <div className="runner-clock">
          <label id={labelId}>{together ? "Момент встречи" : "Время на графике"}</label><output>{seconds(time)}</output>
          <Slider min={0} max={duration} step={1} value={[time]} onValueChange={([value]) => setSelectedTime(value)}
            className="lesson-reflection-slider" thumbProps={{ "aria-labelledby": labelId, "aria-valuetext": seconds(time) }} />
        </div>
        <div className="runner-readings" role="status">
          <span>Первый <strong>{metres(first)}</strong></span>
          <span>Второй <strong>{metres(second)}</strong></span>
          {together && <span className="sr-only">Встреча</span>}
        </div>
      </>}
  </div>;
}

export function TrainFrameScene() {
  const title = useId(), timeId = useId();
  const [frame, setFrame] = useState("platform");
  const [time, setTime] = useState(0);
  const { x: car } = motionState(trainSpeed, 0, time);
  const inTrain = frame === "train";
  const cat = inTrain ? 0 : car;
  const lamp = inTrain ? platformLamp - car : platformLamp;
  const gap = Math.abs(cat - lamp);
  const travel = useStudyValue(car, 145);
  const origin = useStudyValue(inTrain ? 1 : 0, 360) * travel;
  const catMark = railwayX(travel - origin);
  const lampMark = railwayX(platformLamp - origin);
  const description = `${seconds(time)}. Кот: ${metres(cat)}. Фонарь: ${metres(lamp)}. Расстояние вдоль оси ${metres(gap)}.`;

  return <section className="rail-frame" aria-labelledby={title} data-nodrag>
    <h3 id={title}>Где у шкалы ноль?</h3>
    <p className="rail-frame-task">Выбери время и переключи шкалу. Обе оси направлены вправо.</p>
    <div className="rail-frame-head">
      <ToggleGroup type="single" className="rail-frame-options" value={frame} onValueChange={value => value && setFrame(value)}
        aria-label="Система отсчёта">
        <ToggleGroupItem value="platform">Платформа</ToggleGroupItem>
        <ToggleGroupItem value="train">Вагон</ToggleGroupItem>
      </ToggleGroup>
    </div>
    <div className="rail-frame-stage" aria-hidden="true">
      <img className="rail-frame-bank" src="/art/lesson-plates/platform-twilight.webp" alt="" draggable="false"
        style={{ transform: `translateX(${-origin * 0.6}%)` }} />
      <span className="rail-frame-unit">м</span>
      <span className="rail-frame-platform" />
      <div className="rail-frame-axis" />
      <div className="rail-frame-coordinates">
        <span className="rail-frame-track" style={{ transform: `translateX(${railwayX(0) - railwayX(origin)}%)` }} />
        <span className="rail-frame-glow" style={{ left: horizontal(lampMark) }} />
        <div className="rail-frame-object rail-frame-lamp" style={{ left: horizontal(lampMark) }}>
          <img src={art + "fonar-otschet-v1.webp"} alt="" draggable="false" decoding="async" />
        </div>
        <div className="rail-frame-object rail-frame-train" style={{ left: horizontal(catMark) }}>
          <img src={art + "vagon-otschet-v1.webp"} alt="" draggable="false" decoding="async" />
        </div>
        <i className="rail-frame-pin" style={{ left: horizontal(lampMark) }} />
        <i className="rail-frame-pin is-cat" style={{ left: horizontal(catMark) }} />
        <span className="rail-chain" style={{
          left: horizontal(Math.min(catMark, lampMark)),
          width: horizontal(Math.abs(catMark - lampMark)),
        }} />
        <div className="rail-frame-scale">
          {railwayMarks.map(value => <span key={value} data-zero={value === 0 || undefined}
            style={{ left: horizontal(railwayX(value)) }}>{number(value)}</span>)}
        </div>
      </div>
    </div>
    <div className="rail-frame-measurements">
      <dl>
        <div><dt>Кот</dt><dd>{metres(cat)}</dd></div>
        <div><dt>Фонарь</dt><dd>{metres(lamp)}</dd></div>
        <div><dt>Расстояние по оси</dt><dd>{metres(gap)}</dd></div>
      </dl>
      <p>{gap === 0 ? "Окно с котом как раз напротив фонаря."
        : inTrain ? "Ноль едет вместе с котом." : "Ноль остался там, где кот был в начале."}</p>
      <div className="rail-frame-time"><span id={timeId}>Время</span><b>{seconds(time)}</b></div>
      <Slider className="frame-time-slider" min={0} max={5} step={0.5} value={[time]} onValueChange={([value]) => setTime(value)}
        thumbProps={{ "aria-labelledby":timeId, "aria-valuetext":description }} />
    </div>
  </section>;
}

const gapAtStart = 12, closingSpeed = 2;
const rideX = linear(0, 36, 34, 286);
const marks = [0, 9, 18, 27, 36];

const CycleRoads = memo(function CycleRoads() {
  return <>
    {marks.map(m => <g key={m}>
      <path d={`M${rideX(m)} 26V185`} className={stroke.hair + " " + stroke.dash} stroke={palette.grid} />
      <Label x={rideX(m)} y={206} anchor="middle" size="small" text={String(m)} color={palette.muted} />
    </g>)}
    <path d="M10 80H310" className={stroke.line} stroke={palette.accent} />
    <path d="M10 158H310" className={stroke.line} stroke={palette.force} />
  </>;
});

function Cyclists({ speed, time }) {
  const girl = time * speed, friend = gapAtStart + time * (speed - closingSpeed);
  const x = rideX(girl), ahead = rideX(friend);
  return <Figure sheet="standard" tone="cream" title="По одной набережной"
    desc={`Девушка на отметке ${metres(girl)}, её друг на отметке ${metres(friend)}. Отрезок под колёсами показывает расстояние между ними вдоль дороги.`}>
    <CycleRoads />
    <Prop name="cycle-plum" x={x} y={80} height={57} anchor="bottom" />
    <Prop name="cycle-yellow" x={ahead} y={158} height={57} anchor="bottom" />
    <Label x={x} y={19} text={metres(girl)} anchor="middle" weight={650} />
    <Label x={ahead} y={98} text={metres(friend)} anchor="middle" weight={650} />
    <path className={stroke.bold} stroke={palette.ink} d={`M${x} 171v10m0 -5H${ahead}m0 -5v10`} />
  </Figure>;
}

export function BicycleGapScene() {
  const [tempo, setTempo] = useState("usual");
  const speed = tempo === "slower" ? 5 : 6;
  function reading(t) {
    const time = Math.round(t * 10) / 10;
    return `${seconds(time)} · ${t === 6 ? "Поравнялись" : "Между ними " + metres(gapAtStart - t * closingSpeed)}\nСкорость сближения ${closingSpeed} м/с`;
  }
  return <>
    <ToggleGroup type="single" className="lesson-experiment-options lesson-stop-options" data-nodrag
      aria-label="Скорости девушки и её друга" value={tempo} onValueChange={value => value && setTempo(value)}>
      <ToggleGroupItem value="usual">6 и 4 м/с</ToggleGroupItem>
      <ToggleGroupItem value="slower">5 и 3 м/с</ToggleGroupItem>
    </ToggleGroup>
    <Observation name="Время от начала отсчёта" duration={6000} max={6} step={1} initial={0} stops={[1,2,3,4,5,6]} reading={reading}>
      {time => <Cyclists speed={speed} time={time} />}
    </Observation>
  </>;
}
