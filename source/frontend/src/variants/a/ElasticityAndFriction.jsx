import { useId, useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { frictionTrial, rampTrial, ropePull, sandpaper, wheelContact } from "@/lib/studyModels";
import { Observation } from "./Observation";
import { Slider } from "@/components/ui/slider";
import { LessonProp } from "./LessonArt";
import { PhysicsArrow } from "./PhysicsArrow";

const art = "/art/mechanics/study/";
const blockImage = art + "pine-block-v1.webp";
const springLoads = [
  { force: 0, center: 50, weightWidth: 0 },
  { force: 1, center: 150, weightWidth: 24 },
  { force: 2, center: 250, weightWidth: 33 },
];
const mountY = 18;
const freeEnd = 96;
const pixelsPerCm = 12;

export function SpringMarks() {
  return <div className="spring-measurement">
    <svg viewBox="0 0 300 190" role="img"
      aria-label="Три пружины закреплены на одной высоте. Пунктир отмечает конец свободной пружины. Нижние крючки с грузами 1 и 2 ньютона на 2 и 4 сантиметра ниже пунктира.">
      <svg x="13" y="4" width="274" height="12" viewBox="0 0 880 31"
        preserveAspectRatio="none" overflow="hidden" aria-hidden="true">
        <LessonProp name="wood-lever" x={0} y={0} width={880} height={96} fit="none" />
      </svg>
      <path d="M16 96H284" className="spring-reference" />
      {springLoads.map(({ force, center, weightWidth }) => {
        const extension = force * 2;
        const end = freeEnd + extension * pixelsPerCm;
        const markX = center + 31;
        return <g key={force}>
          <path d={"M" + center + " 13V21"} className="spring-pin" />
          {weightWidth > 0 && <LessonProp name="brass-weight" x={center - weightWidth / 2}
            y={end - 5} width={weightWidth} height={weightWidth} />}
          <image href={art + "hanging-spring-v1.webp"} x={center - 14} y={mountY}
            width="28" height={end - mountY} preserveAspectRatio="none" />
          {extension > 0 && <path className="spring-length" data-extension={extension}
            d={"M" + (markX - 4) + " " + freeEnd + "h8 M" + markX + " " + freeEnd +
              "V" + end + " M" + (markX - 4) + " " + end + "h8 M" + (center + 9) + " " + end + "H" + (markX - 5)} />}
        </g>;
      })}
    </svg>
    <dl className="spring-measurements">
      {springLoads.map(({ force }) => <div key={force}>
        <dt><span className="sr-only">Нагрузка </span>{force} Н</dt>
        <dd><span className="sr-only">Удлинение </span>{force ? "+" : ""}{force * 2} см</dd>
      </div>)}
    </dl>
  </div>;
}

const tenths = new Intl.NumberFormat("ru", { maximumFractionDigits: 1 }).format;
const fixed = (x, places = 2) => x.toFixed(places).replace(".", ",").replace("-", "−");

// 7 × 9 renders of the same mesh at uniformly spaced curvatures.
// The marked layers lie 14 mm from the neutral axis. At radius 70 mm,
// arc length per 20 mm interval changes by 20 × 14/70 = 4 mm.
function bentStrip(position) {
  const offset = Math.round(-31 * Math.sin(position * Math.PI / 62));
  const frame = offset + 31;
  const change = 4 * offset / 31;
  const reading = "Сверху " + fixed(20 + change, 1) + " мм\nСнизу " + fixed(20 - change, 1) + " мм";
  const shape = offset > 0 ? "Середина выше краёв" : offset < 0 ? "Середина ниже краёв" : "Полоска прямая";
  return { frame, reading, shape };
}

export function BendingStrip() {
  return <Observation name="Изгиб полоски" initial={0} duration={6000} max={124} stops={[0, 31, 62, 93, 124]}
    reading={t => bentStrip(t).reading}
    describe={t => {
      const { shape, reading } = bentStrip(t);
      return shape + ". " + reading.replace("\n", ", ");
    }}>
    {t => {
      const { frame, shape } = bentStrip(t);
      return <div className="bending-strip" role="img" aria-label={shape}>
        <img src={art + "marked-foam.webp"} width="3920" height="2448" alt="" draggable="false"
          style={{ transform: "translate(" + (-(frame % 7) * 100 / 7) + "%," + (-Math.floor(frame / 7) * 100 / 9) + "%)" }} />
      </div>;
    }}
  </Observation>;
}

const { limit: staticFrictionLimit, sliding: slidingFriction, maxPull } = sandpaper;
const chartX = value => 46 + (222 / maxPull) * value;
const chartY = value => 139 - 17 * value;

function FrictionCurve({ inMotion }) {
  const start = chartX(0);
  const base = chartY(0);
  const threshold = chartX(staticFrictionLimit);
  const peak = chartY(staticFrictionLimit);
  const sliding = chartY(slidingFriction);
  return <>
    {!inMotion && <path className="friction-guides" d={"M" + start + " " + peak + "H" + threshold + "V" + base +
      " M" + start + " " + sliding + "H" + threshold} />}
    <PhysicsArrow from={[start, base]} to={[291, base]} color="var(--friction-ink)" />
    <PhysicsArrow from={[start, base]} to={[start, 7]} color="var(--friction-ink)" />
    {!inMotion && <path className="friction-static-line" d={"M" + start + " " + base + "L" + threshold + " " + peak} />}
    <path className="friction-sliding-line" d={"M" + (inMotion ? start : threshold) + " " + sliding + "H" + chartX(maxPull)} />
    {!inMotion && <circle className="friction-closed-point" cx={threshold} cy={peak} r="4.5" />}
    {!inMotion && <circle className="friction-open-point" cx={threshold} cy={sliding} r="4.5" />}
  </>;
}

function FrictionChart({ pull, friction, inMotion }) {
  const rule = inMotion ? "При скольжении трение равно 5 Н при всех значениях тяги."
    : "При старте из покоя до 7 Н включительно трение уравновешивает тягу. При большей тяге трение равно 5 Н.";
  return <div className="friction-chart" role="img"
    aria-label={"По горизонтали тяга в ньютонах, по вертикали трение. " + rule + " Сейчас тяга " + pull + " Н, трение " + friction + " Н."}>
    <p className="friction-axis-y" aria-hidden="true">Трение, Н</p>
    <div className="friction-plot" aria-hidden="true">
      <svg viewBox="0 0 300 176">
        <FrictionCurve inMotion={inMotion} />
        <circle className="friction-current-point" cx={chartX(pull)} cy={chartY(friction)} r="6" />
      </svg>
      {[0, slidingFriction, staticFrictionLimit].map(tick => <span key={tick} className="friction-tick-y"
        style={{ left: (chartX(0) - 7) / 3 + "%", top: chartY(tick) / 176 * 100 + "%" }}>{tick}</span>)}
      {[slidingFriction, staticFrictionLimit, maxPull].map(tick => <span key={tick} className="friction-tick-x"
        style={{ left: chartX(tick) / 3 + "%" }}>{tick}</span>)}
    </div>
    <p className="friction-axis-x" aria-hidden="true">Тяга, Н</p>
    <ul className="friction-key" aria-hidden="true">
      {!inMotion && <li>Покой</li>}
      <li className="friction-sliding-key">Скольжение</li>
    </ul>
  </div>;
}

function SandpaperTrial({ pull, inMotion, friction, sliding }) {
  const position = t => frictionTrial(pull, inMotion, t / 100);
  const reading = t => fixed(t / 100) + " с  ·  " + tenths(position(t).x * 100) + " см";
  const string = pull ? "M149 59H303" : "M149 59Q196 85 300 68";
  return <Observation name="Время опыта" initial={0} duration={2400} max={sandpaper.duration * 100}
    stops={[0, 5, 10, 15, 20]} reading={reading} startOnMount={sliding}
    describe={t => "Время " + fixed(t / 100) + " с, путь " + tenths(position(t).x * 100) + " см"}>
    {t => <svg className="friction-sandpaper" viewBox="0 0 300 111" aria-hidden="true">
      <image href={art + "sandpaper-v1.webp"} width="300" height="111" preserveAspectRatio="xMidYMid slice" />
      <path className="friction-start-line" d="M43 85v10m0 -5h76" />
      <g className="friction-moving-block" data-sliding={sliding} transform={"translate(" + position(t).x * 200 + " 0)"}>
        <ellipse cx="96" cy="83" rx="46" ry="7" fill="#1c172c" opacity=".52" />
        <path d={string} stroke="#30243a" strokeWidth="4" fill="none" />
        <path d={string} stroke="#eac99d" strokeWidth="1.7" fill="none" />
        <image href={blockImage} x="43" y="34" width="116" height="53" />
        {friction > 0 && <g className="friction-board-vectors">
          <PhysicsArrow from={[94, 24]} to={[94 + 10 * pull, 24]} color="#ffdda2" outline="#332743" />
          <PhysicsArrow from={[94, 24]} to={[94 - 10 * friction, 24]} color="#b3e2df" outline="#332743" />
        </g>}
      </g>
    </svg>}
  </Observation>;
}

export function StaticFriction() {
  const [pull, setPull] = useState(5);
  const [start, setStart] = useState("rest");
  const pullId = useId();
  const inMotion = start === "moving";
  const { sliding, friction, net } = frictionTrial(pull, inMotion, 0);
  const status = !sliding ? (pull === staticFrictionLimit ? "На грани сдвига" : "Брусок стоит")
    : net > 0 ? "Разгон вправо" : net < 0 ? "Тормозит, двигаясь вправо" : "Вправо с постоянной скоростью";

  return <div className="friction-study" data-nodrag>
    <div className="friction-installation">
      <RadioGroup className="lesson-experiment-options lesson-readout-options" aria-label="Как начинает брусок"
        value={start} onValueChange={setStart}>
        <RadioGroupItem value="rest">Из покоя</RadioGroupItem>
        <RadioGroupItem value="moving">Уже скользит</RadioGroupItem>
      </RadioGroup>
      <div className="friction-control">
        <span id={pullId}>Сила тяги</span><output aria-hidden="true">{pull} Н</output>
        <Slider className="lesson-reflection-slider" min={0} max={maxPull} step={1} value={[pull]}
          onValueChange={([value]) => setPull(value)} thumbProps={{ "aria-labelledby": pullId, "aria-valuetext": pull + " Н" }} />
      </div>
      <SandpaperTrial key={start + pull} pull={pull} inMotion={inMotion} friction={friction} sliding={sliding} />
      <div className="friction-result" aria-live="polite" aria-atomic="true">
        <p>{status}</p>
        <dl>
          <div><dt>Трение</dt><dd>{friction} Н{friction > 0 && " влево"}</dd></div>
          <div><dt>Сумма сил</dt><dd>{Math.abs(net)} Н{net > 0 ? " вправо" : net < 0 ? " влево" : ""}</dd></div>
        </dl>
      </div>
    </div>
    <FrictionChart pull={pull} friction={friction} inMotion={inMotion} />
  </div>;
}

function ForceAngle({ label, angle, min, max, onChange }) {
  const titleId = useId();
  return <div className="friction-control">
    <span id={titleId}>{label}</span><output aria-hidden="true">{angle}°</output>
    <Slider className="lesson-reflection-slider" min={min} max={max} step={1} value={[angle]}
      onValueChange={([value]) => onChange(value)} thumbProps={{ "aria-labelledby": titleId, "aria-valuetext": angle + "°" }} />
  </div>;
}

function ForcePair({ label, values }) {
  return <dl className="friction-task-values" aria-label={label}>
    {values.map(([name, value, color]) => <div key={name} style={{ "--force-color": color }}>
      <dt>{name}</dt><dd>{fixed(value)} Н</dd>
    </div>)}
  </dl>;
}

export function RopeTrial() {
  const [degrees, setDegrees] = useState(30);
  const { forward, upward, friction, net } = ropePull(degrees);
  const scale = 11.4;
  const x = 85 + scale * forward;
  const y = 95 - scale * upward;
  return <div className="friction-angles" data-nodrag>
    <ForceAngle label="Угол тяги" angle={degrees} min={0} max={30} onChange={setDegrees} />
    <svg viewBox="0 0 280 146" role="img"
      aria-label="Ящик скользит вправо. Тяга 15 Н направлена вдоль верёвки. Стрелка влево показывает трение в том же масштабе.">
      <svg x="4" y="124" width="272" height="9.58" viewBox="0 0 880 31" overflow="hidden" aria-hidden="true">
        <LessonProp name="wood-lever" x={0} y={0} width={880} height={96} />
      </svg>
      <LessonProp name="wood-crate" x={8} y={64} width={79} height={61} />
      {degrees > 0 && <path d={"M85 95H" + x + "V" + y} className="friction-guides" />}
      <PhysicsArrow from={[85, 95]} to={[x, y]} color="var(--friction-pull)" outline="var(--friction-paper)" />
      <PhysicsArrow from={[85, 124]} to={[85 - scale * friction, 124]} color="var(--friction-slide)" outline="var(--friction-paper)" />
    </svg>
    <ForcePair label="Силы по горизонтали" values={[
      ["Тяга вперёд", forward, "var(--friction-pull)"],
      ["Трение", friction, "var(--friction-slide)"],
    ]} />
    <p role="status">{degrees ? "Вверх верёвка тянет с силой " + fixed(upward) + " Н. " : "Вся тяга направлена вправо. "}Сумма сил на ящик {fixed(net)} Н вправо.</p>
  </div>;
}

export function FrictionRamp() {
  const [degrees, setDegrees] = useState(30);
  const { along, normal, friction, acceleration } = rampTrial(degrees);
  const radians = degrees * Math.PI / 180;
  const x = 9 * along * Math.cos(radians);
  const y = 9 * along * Math.sin(radians);
  const start = [150, 88];
  const down = [150, 178];
  const parallel = [150 + x, 88 + y];
  const across = [150 - x, 178 - y];
  const horizon = 150 - 116 * Math.cos(radians) - 16 * Math.sin(radians);
  const level = 88 - 116 * Math.sin(radians) + 16 * Math.cos(radians);
  const angleMark = "M0 0h46a46 46 0 0 1 " + (46 * (Math.cos(radians) - 1)) + " " + (46 * Math.sin(radians));
  const status = acceleration > 0 ? "вниз" : "вверх";
  return <div className="friction-angles" data-nodrag>
    <ForceAngle label="Угол склона" angle={degrees} min={10} max={45} onChange={setDegrees} />
    <svg viewBox="0 0 300 202" role="img"
      aria-label="Сила тяжести 10 ньютонов направлена вертикально вниз. Две цветные стрелки показывают её составляющие вдоль склона и перпендикулярно ему.">
      <g transform={"translate(150 88) rotate(" + degrees + ")"}>
        <svg x="-130" y="16" width="260" height="9.16" viewBox="0 0 880 31" overflow="hidden" aria-hidden="true">
          <LessonProp name="wood-lever" x={0} y={0} width={880} height={96} />
        </svg>
        <image href={blockImage} x="-35" y="-16" width="77" height="35" />
      </g>
      <path d={"M" + horizon + " " + level + "h67"} className="friction-guides" />
      <g className="friction-angle">
        <path d={angleMark} transform={"translate(" + horizon + " " + level + ")"} />
        <path d={angleMark} transform="translate(150 88) rotate(90)" />
      </g>
      <path d={"M" + parallel.join(" ") + "L" + down.join(" ") + "L" + across.join(" ")} className="friction-guides" />
      <PhysicsArrow from={start} to={down} color="var(--friction-ink)" outline="var(--friction-paper)" />
      <PhysicsArrow from={start} to={across} color="var(--friction-slide)" outline="var(--friction-paper)" />
      <PhysicsArrow from={start} to={parallel} color="var(--friction-pull)" outline="var(--friction-paper)" />
    </svg>
    <ForcePair label="Составляющие силы тяжести" values={[
      ["Вдоль склона", along, "var(--friction-pull)"],
      ["К плоскости", normal, "var(--friction-slide)"],
    ]} />
    <p role="status">Трение {fixed(friction)} Н вверх по склону. Ускорение {fixed(Math.abs(acceleration))} м/с² {status} по склону.</p>
  </div>;
}

const contactPosition = 72;
const snapWheel = t => Math.round(t / 6) * 6;

export function TyreMark() {
  const [mode, setMode] = useState("rolling");
  const slipping = mode === "slip";
  const sample = t => wheelContact(t - contactPosition, slipping);
  const reading = t => {
    const { horizontalSpeed } = sample(t);
    const label = "Скорость метки вдоль дороги\n";
    if (horizontalSpeed === 0) return label + "0 м/с";
    const speed = fixed(Math.abs(horizontalSpeed));
    const direction = horizontalSpeed < 0 ? " влево" : " вправо";
    return label + (speed === "0,00" ? "менее 0,01" : speed) + " м/с" + direction;
  };
  return <div className="tyre-mark" data-nodrag>
    <RadioGroup className="lesson-experiment-options lesson-readout-options" aria-label="Как движется колесо"
      value={mode} onValueChange={setMode}>
      <RadioGroupItem value="rolling">Катится</RadioGroupItem>
      <RadioGroupItem value="slip">Буксует на месте</RadioGroupItem>
    </RadioGroup>
    <Observation name="Поворот колеса" initial={0} duration={5600} max={144} step={6}
      stops={[0, 42, contactPosition, 102, 144]} holdAt={contactPosition} pauseAt={snapWheel} reading={reading}
      describe={t => {
        const when = t < contactPosition ? "Метка опускается" : t > contactPosition ? "Метка поднимается" : "Метка касается дороги";
        return when + ". " + reading(t).replace("\n", " ");
      }}>
      {t => <svg viewBox="0 0 288 152" aria-hidden="true">
        <image href={art + "chalk-line.webp"} x="0" y="126.8" width="288" height="25.2" />
        <g transform={"translate(" + (144 + 60 * sample(t).travel) + " 67)"}>
          <ellipse cy="60.6" rx="18" ry="1.7" fill="#211e34" opacity=".34" />
          <image href={art + "rear-wheel.webp"} x="-64" y="-64" width="128" height="128"
            transform={"rotate(" + (t - contactPosition) + ")"} />
        </g>
      </svg>}
    </Observation>
  </div>;
}

const taskForces = [
  { symbol: "N", label: "Реакция стола", amount: 30, direction: "вверх", color: "var(--friction-slide)", x: 101, labelX: 89, labelY: 29, before: true },
  { symbol: <>F<sub>y</sub></>, label: "Составляющая тяги", amount: 10, direction: "вверх", color: "var(--friction-pull)", x: 144, labelX: 161, labelY: 51 },
  { symbol: "mg", label: "Сила тяжести", amount: 40, direction: "вниз", color: "var(--friction-ink)", x: 123, labelX: 140, labelY: 119 },
];

export function FrictionForces({ solved = false }) {
  if (!solved) {
    const start = [119, 85];
    const angle = Math.PI / 6;
    const end = [start[0] + 123 * Math.cos(angle), start[1] - 123 * Math.sin(angle)];
    return <div className="friction-task-forces">
      <svg viewBox="0 0 288 122" role="img" aria-label="Тяга 20 ньютонов направлена под углом 30 градусов вверх от горизонтали.">
        <path className="friction-task-surface" d="M20 102H269" />
        <image href={blockImage} x="49" y="68" width="74" height="34" />
        <path className="friction-guides" d={"M" + start.join(" ") + "H" + (end[0] + 8)} />
        <path className="friction-angle" d={"M" + (start[0] + 37) + " " + start[1] +
          "a37 37 0 0 0 " + (37 * (Math.cos(angle) - 1)) + " " + (-37 * Math.sin(angle))} />
        <PhysicsArrow from={start} to={end} color="var(--friction-pull)" />
      </svg>
      <dl className="friction-task-values">
        <div><dt>Тяга</dt><dd>20 Н</dd></div>
        <div><dt>К горизонту</dt><dd>30°</dd></div>
      </dl>
    </div>;
  }
  return <div className="friction-task-forces friction-task-balance">
    <div className="friction-balance-graphic" role="img"
      aria-label="Проекции сил на вертикаль. Реакция стола 30 ньютонов вверх, составляющая наклонной тяги 10 ньютонов вверх, сила тяжести 40 ньютонов вниз. Стрелки в одном масштабе.">
      <svg viewBox="0 0 258 143" aria-hidden="true">
        <path className="friction-task-surface" d="M28 91H230" />
        <image href={blockImage} x="88" y="55" width="79" height="36" />
        {taskForces.map(({ amount, direction, color, x, symbol }) => (
          <PhysicsArrow key={x} from={[x, 72]} to={[x, 72 + (direction === "вверх" ? -1 : 1) * amount * 1.46]}
            color={color} outline="var(--friction-paper)" />
        ))}
      </svg>
      {taskForces.map(({ symbol, color, labelX, labelY, before }) => <span key={labelX} className="friction-force-mark"
        data-before={before} aria-hidden="true"
        style={{ color, left: labelX / 258 * 100 + "%", top: labelY / 143 * 100 + "%" }}>{symbol}</span>)}
    </div>
    <dl className="friction-task-values">
      {taskForces.map(({ symbol, label, amount, direction, color }) => <div key={label} style={{ "--force-color": color }}>
        <dt><b>{symbol}</b> {label}</dt><dd>{amount} Н {direction}</dd>
      </div>)}
    </dl>
  </div>;
}

export function FrictionLimit() {
  return <div className="friction-limit" role="img" aria-label="Трение покоя равно приложенной тяге 12 ньютонов. Предел 20 ньютонов.">
    <div className="friction-limit-scale" aria-hidden="true"><span /></div>
    <dl className="friction-task-values friction-limit-labels" aria-hidden="true">
      <div><dt>Сейчас</dt><dd>12 Н</dd></div>
      <div><dt>Предел</dt><dd>20 Н</dd></div>
    </dl>
  </div>;
}
