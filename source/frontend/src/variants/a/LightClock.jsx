import { useEffect, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { playStudy } from "@/lib/playStudy";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import "./light-clock.css";

const mirrorUrl = "/art/optics/study/light-clock-mirror.webp";
const center = 118;
const upper = 37;
const lower = 98;
const number = new Intl.NumberFormat("ru", { maximumFractionDigits: 3 });
const runningTime = new Intl.NumberFormat("ru", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function formatTime(value) {
  const rounded = Math.round(value * 1000) / 1000;
  return `${Math.abs(value - rounded) > 1e-8 ? "≈ " : ""}${number.format(rounded)}`;
}

function Mirror({ x, y, width, facingDown = false, opacity = 1 }) {
  const height = 13;
  // The reflective edge is 11.6% down from the top of the cropped raster.
  return <image href={mirrorUrl} width={width} height={height} x={-width / 2} y={-height * .116}
    preserveAspectRatio="none" opacity={opacity}
    transform={`translate(${x} ${y})${facingDown ? " scale(1 -1)" : ""}`} />;
}

function Ray({ from, to, progress = 1, onSamePath = false, opposed = false }) {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  const ux = dx / length, uy = dy / length;
  const arrowAt = opposed ? .77 : .65;
  const x = from[0] + dx * arrowAt, y = from[1] + dy * arrowAt;
  const tailX = x - ux * 8, tailY = y - uy * 8;
  return <g className="light-clock-ray">
    {!onSamePath && <line x1={from[0]} y1={from[1]} x2={from[0] + dx * progress} y2={from[1] + dy * progress} />}
    {progress >= arrowAt && <path d={`M${tailX + 4.5 * uy} ${tailY - 4.5 * ux}L${x} ${y} ${tailX - 4.5 * uy} ${tailY + 4.5 * ux}`} />}
  </g>;
}

function SpeedChoice({ label, speed, setSpeed }) {
  return <div className="light-clock-speed">
    <span>{label}</span>
    <ToggleGroup type="single" value={String(speed)} onValueChange={value => { if (value) setSpeed(Number(value)); }}
      aria-label={label} className="lesson-experiment-options">
      <ToggleGroupItem value="0">Стоит</ToggleGroupItem>
      <ToggleGroupItem value="0.6">0,6 c</ToggleGroupItem>
      <ToggleGroupItem value="0.8">0,8 c</ToggleGroupItem>
    </ToggleGroup>
  </div>;
}

function View({ caption, elapsed, speed, gamma, phase }) {
  const travel = (lower - upper) * speed * gamma;
  const launch = [center - travel, lower];
  const bounce = [center, upper];
  const arrival = [center + travel, lower];
  const x = launch[0] + travel * phase;
  const y = upper + (lower - upper) * Math.abs(phase - 1);
  const width = 76 / gamma;
  const shifted = travel > 0 && phase > 0;

  return <div className="light-clock-view">
    <dl>
      <dt>{caption}</dt>
      <dd>{elapsed}</dd>
    </dl>
    <svg viewBox="0 0 236 137" aria-hidden="true" focusable="false">
      {shifted && <>
        {x - launch[0] > 8 && <path className="light-clock-shift" d={`M${launch[0]} 118H${x}m-7 -4l7 4 -7 4`} />}
        <Mirror x={launch[0]} y={lower} width={width} opacity={.3} />
        {phase > 1 && <Mirror x={center} y={upper} width={width} facingDown opacity={.3} />}
      </>}
      <Mirror x={x} y={upper} width={width} facingDown />
      <Mirror x={x} y={lower} width={width} />
      {phase > 0 && <Ray from={launch} to={bounce} progress={Math.min(1, phase)} opposed={speed === 0} />}
      {phase > 1 && <Ray from={bounce} to={arrival} progress={phase-1} onSamePath={speed === 0} opposed={speed === 0} />}
      <g className="light-clock-contact">
        <circle cx={x} cy={y} r="7" fill="#f9e4b4" />
        <circle cx={x} cy={y} r="3.7" fill="#965226" />
      </g>
    </svg>
  </div>;
}

export default function LightClock() {
  const [speed, setSpeed] = useState(0.6);
  const [phase, setPhase] = useState(2);
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!playing) return;
    if (reduced) {
      setPlaying(false);
      setPhase(2);
      return;
    }
    // Один обход в замедлении. Оба наблюдателя сравнивают одни и те же события.
    return playStudy(1880, t => {
      setPhase(t * 2);
      if (t === 1) setPlaying(false);
    });
  }, [playing, reduced]);
  const gamma = 1 / Math.sqrt(1 - speed ** 2);
  const reading = value => playing ? runningTime.format(value) : formatTime(value);
  const passengerTime = reading(phase / 2);
  const platformTime = reading(phase * gamma / 2);
  const note = [
    "Луч стартует у нижнего зеркала. Отсюда отсчитываем время.",
    speed ? "Пока луч летел вверх, вагон сдвинулся. С платформы виден наклонный путь." : "Луч коснулся верхнего зеркала. Для обоих наблюдателей путь пока одинаков.",
    speed ? "В вагоне луч вернулся в место старта. Стрелка под рисунком показывает, насколько сдвинулся вагон." : "Луч вернулся в место старта. Пока вагон стоит, оба наблюдателя получают 1 нс.",
  ][phase];

  return <div className="light-clock" data-nodrag>
    <SpeedChoice label="Скорость вагона" speed={speed} setSpeed={value => {
      if (playing) { setPlaying(false); setPhase(2); }
      setSpeed(value);
    }} />
    <p className="light-clock-measure-label">Время от старта, нс</p>
    <div className="light-clock-views">
      <View caption="Вагон" elapsed={passengerTime} speed={0} gamma={1} phase={phase} />
      <View caption="Перрон" elapsed={platformTime} speed={speed} gamma={gamma} phase={phase} />
    </div>
    <ToggleGroup type="single" value={playing ? "" : String(phase)} onValueChange={value => {
      if (value) { setPlaying(false); setPhase(Number(value)); }
    }}
      aria-label="Момент такта" className="lesson-experiment-options light-clock-phases">
      <ToggleGroupItem value="0">Старт</ToggleGroupItem>
      <ToggleGroupItem value="1">Отражение</ToggleGroupItem>
      <ToggleGroupItem value="2">Возврат</ToggleGroupItem>
    </ToggleGroup>
    {!reduced && <Button type="button" className="light-clock-play" variant="outline" onClick={() => {
      setPhase(0); setPlaying(!playing);
    }}>
      {playing ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
      {playing ? "К старту" : "Показать такт"}
    </Button>}
    <p className="light-clock-note" role="status">
      {playing ? "Свет идёт от нижнего зеркала к верхнему и обратно." : <>
        {note}<span className="sr-only"> От старта прошло {passengerTime} нс в вагоне и {platformTime} нс на платформе.</span>
      </>}
    </p>
  </div>;
}

export function ParticleEnergy() {
  const [speed, setSpeed] = useState(0.6);
  const restEnergy = 12;
  const maxEnergy = 20;
  const total = restEnergy / Math.sqrt(1 - speed ** 2);
  const kinetic = total - restEnergy;
  return <div className="particle-energy" data-nodrag>
    <SpeedChoice label="Скорость тела" speed={speed} setSpeed={setSpeed} />
    <div className="particle-energy-reading" aria-live="polite">
      <p>Полная энергия <strong>{number.format(total)} Дж</strong></p>
      <div className="particle-energy-bar" aria-hidden="true">
        <span className="particle-rest" style={{ width: `${100 * restEnergy / maxEnergy}%` }} />
        <span className="particle-kinetic" style={{ width: `${100 * kinetic / maxEnergy}%` }} />
      </div>
      <div className="particle-energy-scale" aria-hidden="true"><span>0</span><span>10</span><span>20 Дж</span></div>
      <dl>
        <div><dt>Энергия покоя</dt><dd>{restEnergy} Дж</dd></div>
        <div><dt>Кинетическая</dt><dd>{number.format(kinetic)} Дж</dd></div>
      </dl>
    </div>
  </div>;
}
