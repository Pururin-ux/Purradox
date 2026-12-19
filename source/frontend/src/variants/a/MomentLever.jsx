import { useId, useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useStudyValue } from "@/lib/useStudyValue";
import { useReadingRef } from "@/lib/useReadingRef";
import { Button } from "@/components/ui/button";
import { Figure, Label, Prop } from "@/lessons/kit";
import { LessonProp } from "./LessonArt";
import { PhysicsArrow } from "./PhysicsArrow";

const teal = "#276764";
const plum = "#694880";
const beam = { x: 22, width: 288 };
const pivot = beam.x + beam.width * 628 / 880;
const pivotY = 92;
const scale = 210;
const leftArm = 0.6;
const rightArms = [0.1, 0.2, 0.3];
const decimal = value => String(value).replace(".", ",");

// Накидной ключ. От оси до метки 200 мм. Нога перпендикуляра —
// проекция оси на прямую, идущую через метку по направлению силы.
export function Spanner() {
  const [degrees, setDegrees] = useState(90);
  const position = useStudyValue(degrees, 620);
  const resultRef = useReadingRef(degrees);
  const angle = position * Math.PI / 180;
  const s = Math.sin(angle), c = Math.cos(angle);
  const x = 56, y = 50;
  const arm = 200 * s;
  const footX = x + s * arm, footY = y + c * arm;
  const length = Math.max(100, 200 * c + 16);
  const mark = value => decimal(Math.round(value * 10) / 10);
  return <div className="moment-spanner" data-nodrag>
    <Figure title="Как меняется плечо силы при повороте стрелки"
      desc={`От гайки до метки на ручке 20 см. Угол между силой и направлением от метки к гайке равен ${degrees}°.`}>
      <Prop name="spanner" x={24} y={18} anchor="top-left" width={256} />
      <path d={`M256 50l${-c * length} ${s * length}`} stroke="#fff9ee" strokeWidth="4.3" />
      <path d={`M256 50l${-c * length} ${s * length}`} stroke={plum} strokeDasharray="5 4" strokeWidth="2" />
      <PhysicsArrow from={[256, y]} to={[256 - 77 * c, y + 77 * s]} color={plum} outline="#fff9ee" />
      <circle cx="256" cy={y} r="3" fill={plum} stroke="#fff9ee" strokeWidth="1.5" />
      {arm > 0 && <g fill="none" strokeLinecap="round">
        <path d={`M56 50L${footX} ${footY}`} stroke="#fff9ee" strokeWidth="5.6" />
        <path d={`M56 50L${footX} ${footY}`} stroke={teal} strokeWidth="2.6" />
        {arm > 18 && <path d={`M${footX} ${footY}l${-11*s} ${-11*c}l${-11*c} ${11*s}l${11*s} ${11*c}`}
          stroke={teal} strokeWidth="1.8" />}
      </g>}
      <circle cx={x} cy={y} r="4" fill="#ffefc2" stroke="#483951" strokeWidth="1.8" />
      <Label x={x} y={15} text="Ось" anchor="middle" size="small" halo={false} />
      <Label x={256} y={15} text="10 Н" color={plum} anchor="middle" size="small" halo={false} />
    </Figure>
    <RadioGroup className="moment-options" aria-label="Угол к рукоятке" value={String(degrees)} onValueChange={n => setDegrees(Number(n))}>
      {[90, 30, 0].map(n => <RadioGroupItem key={n} value={String(n)}>{n}°</RadioGroupItem>)}
    </RadioGroup>
    <p className="moment-outcome" ref={resultRef} role="status" aria-busy={position !== degrees}>
      Плечо <strong>{mark(arm / 10)} см</strong>. Момент <strong>{mark(arm / 100)} Н·м</strong>.
    </p>
  </div>;
}

// Смотрим первые 0,19 с после отпускания в замедлении. Две точечные
// массы на лёгком стержне. При повороте оба плеча меняются в cos(θ) раз.
function releaseAngle(time, arm) {
  const torque = 60 * arm - 20 * leftArm; // на экране плюс по часовой
  const inertia = 2 * leftArm ** 2 + 6 * arm ** 2;
  const dt = time / 32;
  let angle = 0, speed = 0;
  for (let i = 0; i < 32; i++) {
    const acceleration = torque * Math.cos(angle) / inertia;
    angle += speed * dt + acceleration * dt * dt / 2;
    speed += acceleration * dt;
  }
  return angle * 180 / Math.PI;
}

function LeverPlot({ leftForce, rightForce, rightArm, released = false, weights = false }) {
  const left = pivot - scale * leftArm;
  const right = pivot + scale * rightArm;
  const balanced = Math.abs(leftForce * leftArm - rightForce * rightArm) < 0.001;
  const time = useStudyValue(released && !balanced ? 0.19 : 0, released ? 970 : 460, released ? "linear" : "smooth");
  const returning = !released && time > 0;
  const tilt = releaseAngle(time, rightArm);
  const forceScale = 46 / rightForce;
  const sides = [
    { x: left, force: leftForce, color: teal, width: 24, ruleY: 145 },
    { x: right, force: rightForce, color: plum, width: 34, ruleY: 155 },
  ];
  const height = beam.width * 32 / 880;
  const help = balanced ? "Опора действует вверх. Моменты двух направленных вниз сил уравновешены."
    : returning ? "Доску возвращают в горизонтальное положение."
    : tilt ? (tilt < 0 ? "Опускается левый край." : "Опускается правый край.")
      : "Доску удерживают. Показаны силы тяжести и их плечи относительно опоры.";
  return <div className="moment-plot" style={{
    "--moment-axis": pivot / 332 * 100 + "%",
    "--moment-left": (left + pivot) / 2 / 332 * 100 + "%",
    "--moment-right": (right + pivot) / 2 / 332 * 100 + "%",
  }}>
    <div className="moment-plot-labels">
      <span className="moment-axis-label">{balanced ? `${leftForce + rightForce} Н` : "Ось"}</span>
      <span className="moment-sense">{balanced ? "Баланс" : returning ? "Возврат" : released ? "Поворот" : "Держим"}</span>
    </div>
    <svg viewBox="0 0 332 163" className="lesson-figure-svg" role="img" aria-label={help}>
      <svg x={pivot - 22} y={pivotY - 0.5} width="44" height="23.1" viewBox="568 33 120 63" overflow="hidden">
        <LessonProp name="wood-lever" x={0} y={0} width={880} height={96} />
      </svg>
      <g transform={`rotate(${tilt} ${pivot} ${pivotY})`}>
        <svg x={beam.x} y={pivotY - height} width={beam.width} height={height} viewBox="0 0 880 32" overflow="hidden">
          <LessonProp name="wood-lever" x={0} y={0} width={880} height={96} />
        </svg>
        {weights && sides.map(({ x, width }) => <Prop key={x} name="brass-weight"
          x={x} y={pivotY - height + 1} width={width} anchor="bottom" />)}
      </g>
      {tilt === 0 && <>
        {balanced ? <PhysicsArrow from={[pivot, pivotY]} to={[pivot, pivotY - (leftForce + rightForce) * forceScale]}
          color="#87511c" outline="#fff8ec" />
          : <path className="statics-guide" d={`M${pivot} 3V${pivotY - 5}`} stroke="#8a7482" strokeDasharray="3 4" />}
        <path className="statics-guide" d={`M${pivot} ${pivotY + 25}V155`} stroke="#8a7482" strokeDasharray="3 4" />
        {sides.map(({ x, force, color, ruleY }) => {
          const start = pivotY - height;
          const end = start + force * forceScale;
          return <g key={color}>
            <g className="statics-vector">
              <PhysicsArrow from={[x, start]} to={[x, end]} color={color} outline="#fff8ec" />
            </g>
            <path className="statics-guide" d={`M${x} ${end + 4}V${ruleY}
              M${pivot} ${ruleY}H${x}m0 -4v8 M${pivot} ${ruleY - 4}v8`} stroke={color} fill="none" />
          </g>;
        })}
      </>}
      <circle className="statics-point" cx={pivot} cy={pivotY} r="3.5" fill="#5e405f" />
    </svg>
    <div className="moment-arm-values" style={{ visibility: tilt === 0 ? "visible" : "hidden" }}>
      <span className="moment-fixed-arm"><span className="sr-only">Левое плечо </span>{decimal(leftArm)} м</span>
      <span className="moment-moving-arm"><span className="sr-only">Правое плечо </span>{decimal(rightArm)} м</span>
    </div>
  </div>;
}

function MomentReadings({ leftForce, rightForce, rightArm }) {
  const rows = [
    { side: "Слева", turn: "Против часовой", arrow: "↶", force: leftForce, arm: leftArm, sign: "+" },
    { side: "Справа", turn: "По часовой", arrow: "↷", force: rightForce, arm: rightArm, sign: "−" },
  ];
  return <dl className="moment-readings" aria-label="Моменты сил при горизонтальной доске">
    {rows.map(({ side, turn, arrow, force, arm, sign }) => <div key={side}>
      <dt>{side} <span aria-hidden="true">{arrow}</span></dt>
      <dd className="moment-product"><span>{force} Н</span><span>× {decimal(arm)} м</span></dd>
      <dd className="moment-turn">
        <strong>{sign}{Math.round(force * arm)} Н·м</strong><span>{turn}</span>
      </dd>
    </div>)}
  </dl>;
}

export function MomentLever() {
  const [arm, setArm] = useState(rightArms[0]);
  const [released, setReleased] = useState(false);
  const resultRef = useReadingRef(`${arm}-${released}`);
  const control = useId();
  const leftForce = 20;
  const rightForce = 60;
  const total = Math.round(leftForce * leftArm - rightForce * arm);
  const outcome = total === 0 ? "Доска осталась на месте. Опора давит вверх с силой 80 Н." : total > 0 ? "Левый край идёт вниз." : "Правый край идёт вниз.";
  const signed = total < 0 ? "−" + Math.abs(total) : total > 0 ? "+" + total : "0";
  return <div className="moment-lever" data-nodrag>
    <LeverPlot key={arm} leftForce={leftForce} rightForce={rightForce} rightArm={arm} weights released={released} />
    <p id={control} className="moment-control-label">Плечо правого груза</p>
    <RadioGroup aria-labelledby={control} className="moment-options"
      value={String(arm)} onValueChange={value => { setReleased(false); setArm(Number(value)); }}>
      {rightArms.map(value => <RadioGroupItem key={value} value={String(value)}>{decimal(value)} м</RadioGroupItem>)}
    </RadioGroup>
    <Button className="moment-release" variant="outline" type="button" onClick={() => setReleased(v => !v)}>
      {released ? "Вернуть в начало" : "Отпустить доску"}
    </Button>
    <p className="moment-outcome" ref={resultRef} role="status">Сумма моментов сил тяжести в начале <strong>{signed} Н·м</strong>.{released && " " + outcome}</p>
    <MomentReadings leftForce={leftForce} rightForce={rightForce} rightArm={arm} />
  </div>;
}

export function LeverReading() {
  return <div className="moment-lever">
    <LeverPlot leftForce={30} rightForce={90} rightArm={0.2} />
    <MomentReadings leftForce={30} rightForce={90} rightArm={0.2} />
  </div>;
}

function PulleyScene({ pulled, double }) {
  // Одна координата для груза, свободного конца и обоих ободов.
  const length = useStudyValue(pulled, 960, "linear");
  const travel = 2.8 * length;
  const lift = travel / (double ? 2 : 1);
  const x = double ? 114 : 134;
  const y = 141 - lift;
  const end = 86 + travel;
  const start = double ? `M94 10V${y}a20 20 0 0 0 40 0V42` : `M134 ${y + 33}V42`;
  const degrees = 180 / (Math.PI * 20);
  const scale = value => decimal(Math.round(value * 10) / 10) + " см";
  return <Figure sheet="standard" title={double ? "Нижнее колесо движется вместе с грузом" : "Ось колеса закреплена"}
    desc={`Правый конец опускается на ${pulled} см. Гиря поднимается на ${double ? pulled / 2 : pulled} см.`}>
    <svg x="57" y="3" width="166" height="6" viewBox="0 0 880 32" overflow="hidden">
      <LessonProp name="wood-lever" x={0} y={0} width={880} height={96} />
    </svg>
    <LessonProp name="lift-mount" x={118} y={9} width={72} height={54} />
    <Prop name="pulley-wheel" x={154} y={42} width={39} rotate={travel * degrees} />
    {double && <Prop name="pulley-wheel" x={x} y={y} width={39} rotate={-lift * degrees} />}
    <path className="pulley-cord" d={`${start}a20 20 0 0 1 40 0V${end}`} />
    <Prop name="brass-weight" x={x} y={y + 28} anchor="top" height={37} />
    {double && <>
      <circle className="pulley-anchor" cx={94} cy={9} r="3" />
      <path className="pulley-hook" d={`M114 ${y}v34`} />
    </>}
    <circle className="pulley-anchor" cx="174" cy={end} r="4" />
    <path className="pulley-guide" d={`M${x - 21} ${y + 50}H74 M180 ${end}H231`} />
    {travel > 0 && <g className="pulley-travel">
      <path d={`M74 191V${y + 50} M69 191h10 M231 86V${end} M226 86h10`} />
      {lift > 7 && <path d={`M70 ${y + 56}l4-6 4 6 M227 ${end - 6}l4 6 4-6`} />}
    </g>}
    <Label x={36} y={y + 34} anchor="middle" text="Груз" size="small" halo={false} />
    <Label x={36} y={y + 60} anchor="middle" text={scale(length / (double ? 2 : 1))} size="small" color={teal} halo={false} />
    <Label x={274} y={end - 15} anchor="middle" text="Конец" size="small" halo={false} />
    <Label x={274} y={end + 11} anchor="middle" text={scale(length)} size="small" color={teal} halo={false} />
  </Figure>;
}

export function MovingPulley() {
  const [pulled, setPulled] = useState(0);
  const [rig, setRig] = useState("two");
  const double = rig === "two";
  const resultRef = useReadingRef(`${rig}-${pulled}`);
  return <div className="moving-pulley" data-nodrag>
    <RadioGroup className="moment-options" aria-label="Блоки в установке" value={rig} onValueChange={setRig}>
      <RadioGroupItem value="one">Один блок</RadioGroupItem>
      <RadioGroupItem value="two">Два блока</RadioGroupItem>
    </RadioGroup>
    <PulleyScene key={rig} pulled={pulled} double={double} />
    <p className="pulley-prompt">На сколько тянем вниз</p>
    <RadioGroup className="moment-options" aria-label="Смещение свободного конца вниз" value={String(pulled)}
      onValueChange={value => setPulled(Number(value))}>
      {[0, 10, 20].map(value => <RadioGroupItem key={value} value={String(value)}>{value} см</RadioGroupItem>)}
    </RadioGroup>
    <p className="pulley-reading" ref={resultRef} role="status">{double ? "Две ветви по 25 Н." : "Одна ветвь на 50 Н."}{" "}
      {pulled ? <>Подъём на <strong>{double ? pulled / 2 : pulled} см</strong>.</> : "Гиря на старте."}</p>
  </div>;
}
