import { memo, useCallback, useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { circularOrbitComparison, uniformLift } from "@/lib/studyModels";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useStudyValue } from "@/lib/useStudyValue";
import { Observation } from "./Observation";
import { LessonProp } from "./LessonArt";
import { updateTrialReading, useLessonTrial } from "./useLessonTrial";

const art = "/art/lesson-hooks/";
const amount = (number, precision = 0) => number.toLocaleString("ru", { maximumFractionDigits: precision });

const earthRadius = 6371;
const orbitHeight = 1600;
const orbitRadius = earthRadius + orbitHeight;
const earthMu = 398600;
const orbitScale = 100 / orbitRadius;
const earthSize = 2 * earthRadius * orbitScale;
const orbitOrigin = { x: 118, y: 137 };
const orbitStartY = orbitOrigin.y - orbitRadius * orbitScale;
const orbitView = { x: 12, y: -14, width: 279, height: 257 };
const orbitStartLabel = {
  left: ((orbitOrigin.x - orbitView.x) / orbitView.width) * 100 + "%",
  top: ((orbitStartY - 23 - orbitView.y) / orbitView.height) * 100 + "%",
};

const orbitTime = minutes => "После старта " + amount(minutes, 2) + " мин";
const orbitText = amount(orbitHeight) + " км";

function orbitReading(minutes) {
  const flight = circularOrbitComparison(earthMu, orbitRadius, minutes * 60);
  const tangentText = amount(flight.tangentRadius - earthRadius) + " км";
  const comparison = orbitTime(minutes) + ". Высота на орбите " + orbitText + ", без тяготения " + tangentText + ".";
  return { flight, tangentText, comparison };
}

export function OrbitComparison() {
  return <div className="orbit-comparison" data-nodrag>
    <Observation name="После старта" max={30} initial={0} duration={7000} stops={[0, 5, 10, 15, 20, 25, 30]}
      reading={orbitTime} describe={minutes => orbitReading(minutes).comparison}>
      {minutes => <FlightPaths minutes={minutes} />}
    </Observation>
  </div>;
}

function FlightPaths({ minutes }) {
  const heightId = useId();
  const { flight, tangentText, comparison } = orbitReading(minutes);
  const satellite = [orbitOrigin.x + flight.orbitX * orbitScale, orbitOrigin.y - flight.orbitY * orbitScale];
  const tangentX = orbitOrigin.x + flight.tangentX * orbitScale;

  return <>
    <div className="orbit-sky">
      <div className="orbit-diagram">
        <svg viewBox={`${orbitView.x} ${orbitView.y} ${orbitView.width} ${orbitView.height}`} role="img" aria-label={comparison}>
          <image href={art + "zemlya-orbita-v1.webp"} x={orbitOrigin.x - earthSize / 2} y={orbitOrigin.y - earthSize / 2}
            width={earthSize} height={earthSize} preserveAspectRatio="none" />
          <circle cx={orbitOrigin.x} cy={orbitOrigin.y} r="100" fill="none" stroke="#7e7baa" strokeWidth="1.1" strokeDasharray="3 4" />
          <path d={"M" + orbitOrigin.x + " " + orbitStartY + " H285"} stroke="#b8afce" strokeWidth="1.5" strokeDasharray="4 5" />
          {minutes > 0 && <path d={"M" + orbitOrigin.x + " " + orbitStartY + " A100 100 0 0 1 " + satellite.join(" ")}
            fill="none" stroke="#ffd295" strokeWidth="2.5" strokeLinecap="round" />}
          <circle cx={orbitOrigin.x} cy={orbitStartY} r="3.5" fill="#fff3e4" />
          <image href={art + "sputnik-orbita-v1.webp"} x="-21" y="-8.5"
            width="42" height="15" transform={"translate(" + satellite.join(" ") + ") rotate(45)"} />
          {minutes > 0 && <g fill="none">
            <circle cx={tangentX} cy={orbitStartY} r="6" stroke="#302441" strokeWidth="4" />
            <circle className="orbit-free" cx={tangentX} cy={orbitStartY} r="6" stroke="#fffaff" strokeWidth="2" />
          </g>}
          <circle cx={satellite[0]} cy={satellite[1]} r="2.5" fill="#ffcf83" stroke="#663849" />
        </svg>
        <span className="orbit-start" style={orbitStartLabel} aria-hidden="true">Старт</span>
      </div>
    </div>
    <p className="orbit-height-label" id={heightId}>Высота над поверхностью</p>
    <dl className="orbit-readings" aria-labelledby={heightId}>
      <div><dt><i />На орбите</dt><dd>{orbitText}</dd></div>
      <div><dt><i />Без тяготения</dt><dd>{tangentText}</dd></div>
    </dl>
  </>;
}

const liftingTimes = [2, 4];
const topLift = 2;
const weight = 50;
const liftStartTime = 2;
const liftStep = .5;
const liftSliderTime = time => Math.floor(time / liftStep) * liftStep;
const liftHeight = new Intl.NumberFormat("ru", { maximumFractionDigits: 2 }).format;
const liftNumber = new Intl.NumberFormat("ru", { maximumFractionDigits: 1 }).format;
// На ходу запятая остаётся на месте, после остановки лишние нули убираем.
const liftHundredths = new Intl.NumberFormat("ru", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format;
const liftTenths = new Intl.NumberFormat("ru", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format;
function liftAt(duration, time) {
  const load = uniformLift(weight, topLift, duration, time);
  return { ...load, power: time > 0 && time < duration ? load.averagePower : 0 };
}
const initialLoads = liftingTimes.map(duration => liftAt(duration, liftStartTime));
const liftMeasurements = [
  { key: "height", label: "Высота", unit: "м", format: liftHeight },
  { key: "work", label: "Работа", unit: "Дж", format: liftNumber },
  { key: "averagePower", label: "В среднем за подъём", unit: "Вт", format: amount },
  { key: "power", label: "Мощность сейчас", unit: "Вт", format: amount },
];

const LiftLane = memo(function LiftLane({ duration, railRef, finished }) {
  return <div className="lift-lane" data-finished={finished}>
    <h3>За {duration} с</h3>
    <div ref={railRef} className="lift-rail" aria-hidden="true">
      <img className="lift-mount" src="/art/lesson-plates/lift-mount.webp" alt="" draggable="false" width="336" height="252" />
      <img className="lift-drum" src="/art/lesson-plates/pulley-wheel.webp" alt="" draggable="false" width="320" height="320" />
      <span className="lift-rope" />
      <img className="lift-weight" src={art + "gruz-lebedki-v1.webp"} alt="" draggable="false" width="122" height="185" />
    </div>
  </div>;
});

export function PowerLifts() {
  const timeId = useId();
  const fastRail = useRef(null), slowRail = useRef(null);
  const readings = useRef(null), clock = useRef(null);
  const lastSample = useRef(liftStartTime);
  const [resumeFrom, setResumeFrom] = useState(0);
  const still = useReducedMotion();
  const drawFrame = useCallback((time, running) => {
    // Гири движутся непрерывно. Вся таблица считывается с одного такта часов.
    const sample = Math.floor(time * 10 + 1e-8) / 10;
    const rails = [fastRail.current, slowRail.current];
    liftingTimes.forEach((duration, index) => {
      rails[index].style.setProperty("--lift-height", Math.min(1, time / duration));
    });
    if (running && sample === lastSample.current) return;
    lastSample.current = sample;
    const [heightRow, workRow, , powerRow] = readings.current.rows;
    const heightText = running ? liftHundredths : liftHeight;
    const valueText = running ? liftTenths : liftNumber;
    liftingTimes.forEach((duration, index) => {
      const { height, work, power } = liftAt(duration, sample);
      updateTrialReading(heightRow.cells[index + 1].firstElementChild, heightText(height));
      updateTrialReading(workRow.cells[index + 1].firstElementChild, valueText(work));
      updateTrialReading(powerRow.cells[index + 1].firstElementChild, liftNumber(power));
    });
    updateTrialReading(clock.current, valueText(sample) + " с");
  }, []);
  const { time, playing, complete, playFrom, seek } = useLessonTrial(liftingTimes[1], {
    drawFrame, readAt: liftSliderTime, initialTime: liftStartTime,
  });
  const sliderTime = playing ? Math.max(resumeFrom, liftSliderTime(time)) : time;
  const moveTo = value => {
    seek(value);
    setResumeFrom(value < liftingTimes[1] ? value : 0);
  };
  const toggle = () => {
    if (playing) moveTo(lastSample.current);
    else if (still) moveTo(complete ? 0 : time < liftingTimes[0] ? liftingTimes[0] : liftingTimes[1]);
    else {
      if (complete) setResumeFrom(0);
      playFrom(complete ? 0 : resumeFrom);
    }
  };
  const action = playing ? "Пауза" : still ? complete ? "В начало" : "Следующий момент"
    : complete ? "Повторить" : resumeFrom ? "Продолжить" : "Пустить обе лебёдки";
  const Icon = playing ? Pause : complete ? RotateCcw : Play;

  return <div className="power-lifts" data-nodrag>
    <div className="lift-range">
      <span aria-hidden="true" className="lift-goal">2 м</span>
      <span aria-hidden="true" className="lift-start">0</span>
      <LiftLane duration={liftingTimes[0]} railRef={fastRail} finished={time >= liftingTimes[0]} />
      <LiftLane duration={liftingTimes[1]} railRef={slowRail} finished={time >= liftingTimes[1]} />
    </div>
    <table className="lift-reading" role="table" aria-label="Показания лебёдок">
      <colgroup><col className="lift-measure-col" /><col span={2} /></colgroup>
      <thead className="sr-only"><tr><th scope="col">Величина</th>
        {liftingTimes.map(duration => <th scope="col" key={duration}>Груз за {duration} с</th>)}
      </tr></thead>
      <tbody ref={readings} role="rowgroup">
        {liftMeasurements.map(({ key, label, unit, format }) => <tr role="row" key={key}>
          <th scope="row" role="rowheader">{label}<span className="lift-heading-unit">, {unit}</span></th>
          {initialLoads.map((load, index) => <td role="cell" key={liftingTimes[index]}>
            <span>{format(load[key])}</span><span className="lift-value-unit"> {unit}</span>
          </td>)}
        </tr>)}
      </tbody>
    </table>
    <div className="lesson-reflection-control lift-clock">
      <span id={timeId}>Время от старта</span><output id={timeId + "-clock"} ref={clock} aria-live="off">{liftNumber(liftStartTime)} с</output>
      <Slider className="lesson-reflection-slider" min={0} max={liftingTimes[1]} step={liftStep}
        value={[sliderTime]} onValueChange={([value]) => moveTo(value)}
        thumbProps={{ "aria-labelledby": timeId, "aria-valuetext": (playing ? "Отметка " : "") + liftNumber(sliderTime) + " с",
          "aria-describedby": playing ? timeId + "-clock" : undefined }} />
    </div>
    <Button type="button" variant="secondary" className="lift-launch" data-playing={playing} onClick={toggle}>
      <Icon aria-hidden="true" />{action}
    </Button>
    <span className="sr-only" role="status">{complete ? "Оба груза подняты. Каждая лебёдка совершила 100 Дж работы." : ""}</span>
  </div>;
}

const vaporStates = {
  sparse: { molecules: 4, volume: 1, result: "Пара становится больше." },
  saturated: { molecules: 12, volume: 1, result: "Пар и вода обмениваются молекулами поровну." },
  compressed: { molecules: 12, volume: .5, result: "Пара становится меньше." },
  resettled: { molecules: 6, volume: .5, result: "В меньшем объёме снова насыщенный пар." },
};
const vaporPoints = [
  [84,.22],[155,.45],[230,.22],[249,.61],[108,.72],[178,.66],
  [109,.25],[219,.54],[82,.55],[227,.80],[148,.78],[181,.24],
];
const evaporation = 6;

export function VaporBalance() {
  const [mode, setMode] = useState("sparse");
  const [settled, setSettled] = useState(false);
  const state = mode === "compressed" && settled ? "resettled" : mode;
  const { molecules, volume: target, result } = vaporStates[state];
  const volume = useStudyValue(target, target === .5 ? 480 : 0);
  const settling = useStudyValue(settled ? 1 : 0, settled ? 560 : 0);
  const moving = volume !== target || (settled && settling < 1);
  const condensation = evaporation * (settled ? 12 - (12 - molecules) * settling : molecules) / (12 * volume);
  const waterY = 141;
  const piston = waterY - 80 * volume;
  return <div className="vapor-exchange" data-nodrag>
    <RadioGroup className="vapor-options" value={mode} onValueChange={value => {
      setMode(value);
      setSettled(false);
    }}
      aria-label="Состояние пара">
      <RadioGroupItem value="sparse">Мало пара</RadioGroupItem>
      <RadioGroupItem value="saturated" aria-label="Насытили пар">Насытили</RadioGroupItem>
      <RadioGroupItem value="compressed" aria-label="Сжали пар вдвое">Сжали</RadioGroupItem>
    </RadioGroup>
    <svg viewBox="0 -100 330 288" role="img" aria-label={"Закрытый сосуд с поршнем. Объём пара " +
      (volume === 1 ? "исходный." : "уменьшен вдвое.") + " Число точек в паре " + molecules + "."}
    >
      <LessonProp name="water-light" x={64} y={waterY} width={202} height={32} fit="xMidYMid slice" />
      <path d={`M64 ${waterY}H266`} stroke="#3b7582" strokeWidth="2" />
      {volume < 1 && <path d="M63 61H267" stroke="#a291b2" strokeWidth="2" strokeDasharray="4 5" />}
      <LessonProp name="brass-piston" x={65} y={piston-156} width={200} height={156} />
      <LessonProp name="vapor-cylinder" x={60} y={47} width={210} height={131} />
      {vaporPoints.slice(0, moving && settled ? 12 : molecules).map(([x, fraction], i) => {
        const drop = i >= molecules ? Math.min(1, Math.max(0, 2 * settling - (i - molecules) / 5)) : 0;
        const y = piston + fraction * (waterY - piston);
        return <circle key={x} cx={x} cy={y + drop * (waterY - y)} r="3" fill="#976a8d" opacity={1 - drop * drop} />;
      })}
      <path d="M130 156V117m-7 8l7-8 7 8" fill="none" stroke="#7d4d22" strokeWidth={2.4 + evaporation / 6}
        strokeLinecap="round" strokeLinejoin="round" />
      <path d="M202 117V156m-7-8l7 8 7-8" fill="none" stroke="#285a6d" strokeWidth={2.4 + condensation / 6}
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div className="vapor-observation">
      <div className="vapor-readings" role="status" aria-live={moving ? "off" : "polite"}>
        <dl>
          <div><dt><ArrowUp aria-hidden="true" />Ушло в пар</dt><dd>{evaporation}</dd></div>
          <div><dt><ArrowDown aria-hidden="true" />Вернулось в воду</dt><dd>{amount(condensation)}</dd></div>
        </dl>
      </div>
      {mode === "compressed" && <Button type="button" variant="secondary" className="vapor-settle" disabled={volume !== target} onClick={() => setSettled(value => !value)}>
        {settled ? "Сразу после сжатия" : "Дождаться равновесия"}
      </Button>}
      <p className="vapor-result" aria-live="polite">{result}</p>
    </div>
  </div>;
}

const airWavelength = 600;
const waterIndex = 4 / 3;
const waterWavelength = airWavelength / waterIndex;
const airAngles = [0, 30, 60];
const pixelLambda = 32;
const boundary = { x: 160, y: 104 };

// Translate each crest by k wavelengths along the ray, then draw it perpendicular to the ray.
function wavefronts(angle, spacing) {
  const radians = angle * Math.PI / 180;
  const dx = Math.sin(radians), dy = Math.cos(radians);
  return Array.from({ length: 15 }, (_, index) => {
    const k = index - 7;
    const x = boundary.x + k * spacing * dx;
    const y = boundary.y + k * spacing * dy;
    return { k, x1:x - 350 * dy, x2:x + 350 * dy, y1:y + 350 * dx, y2:y - 350 * dx };
  });
}

export function RefractionFronts() {
  const [angle, setAngle] = useState(30);
  const clipId = useId();
  const toRadians = number => number * Math.PI / 180;
  const beta = Math.asin(Math.sin(toRadians(angle)) / waterIndex) * 180 / Math.PI;
  const angleLabel = amount(beta, 1) + "°";
  const incidentX = boundary.x - 54 * Math.tan(toRadians(angle));
  const waterX = boundary.x + 60 * Math.tan(toRadians(beta));
  const arrowline = "M" + incidentX + " 50L160 104L" + waterX + " 164";
  return <div className="refraction-fronts" data-nodrag>
    <svg viewBox="0 0 320 205" role="img"
      aria-label={"Луч падает из воздуха под углом " + angle + " градусов. Угол в воде " + angleLabel +
        " Длина волны в воздухе 600, в воде 450 нанометров."}>
      <defs>
        <clipPath id={clipId + "-air"}><rect x="8" y="9" width="304" height="95" /></clipPath>
        <clipPath id={clipId + "-water"}><rect x="8" y="104" width="304" height="92" /></clipPath>
        <marker id={clipId + "-arrow"} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M1 1L5 3L1 5" fill="none" stroke="#69436e" strokeWidth="1.15" strokeLinejoin="round" />
        </marker>
      </defs>
      <path d="M8 9H312V104H8Z" fill="#f7eedf" />
      <path d="M8 104H312V196H8Z" fill="#d9edf0" />
      <g clipPath={"url(#" + clipId + "-air)"} stroke="#b7865a" strokeWidth="1.3">
        {wavefronts(angle, pixelLambda).map(({ k, ...line }) => <line key={k} {...line} />)}
      </g>
      <g clipPath={"url(#" + clipId + "-water)"} stroke="#659b9f" strokeWidth="1.3">
        {wavefronts(beta, pixelLambda / waterIndex).map(({ k, ...line }) => <line key={k} {...line} />)}
      </g>
      <path d="M8 104H312" stroke="#688a9e" strokeWidth="1.5" />
      <path d="M160 24V192" stroke="#7c7186" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d={arrowline} fill="none" stroke="#fff6ef" strokeWidth="6" strokeLinejoin="round" />
      <path d={arrowline} fill="none" stroke="#69436e" strokeWidth="2.7" strokeLinejoin="round"
        markerEnd={"url(#" + clipId + "-arrow)"} />
      <circle cx={boundary.x} cy={boundary.y} r="3.5" fill="#69436e" />
      <rect x="15" y="17" width="70" height="28" rx="8" fill="#fff5e8" />
      <text x="50" y="36" textAnchor="middle" fill="#68452b" fontSize="17">Воздух</text>
      <rect x="231" y="161" width="73" height="28" rx="8" fill="#edf8f7" />
      <text x="267" y="180" textAnchor="middle" fill="#285665" fontSize="17">Вода</text>
    </svg>
    <p id={clipId + "-angle-label"} className="refraction-angle-label">Угол падения в воздухе</p>
    <ToggleGroup className="refraction-angles" aria-labelledby={clipId + "-angle-label"}
      type="single" value={String(angle)} onValueChange={value => value && setAngle(Number(value))}>
      {airAngles.map(value => <ToggleGroupItem value={String(value)} key={value}>{value}°</ToggleGroupItem>)}
    </ToggleGroup>
    <div aria-live="polite" aria-atomic="true">
      <dl className="refraction-readings">
        <div><dt>Угол в воде</dt><dd>{angleLabel}</dd></div>
        <div><dt>Длина волны</dt><dd>{airWavelength} → {waterWavelength} нм</dd></div>
      </dl>
      <p className="refraction-frequency">Частота с обеих сторон ≈ 500 ТГц.</p>
    </div>
  </div>;
}
