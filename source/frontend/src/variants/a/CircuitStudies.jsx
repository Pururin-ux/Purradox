import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tex } from "@/components/shared/Tex";
import { Arrow, Figure, Label, palette, Prop, stroke, tokens } from "@/lessons/kit";
import "./circuit-graphs.css";
import "./circuit-studies.css";

function Choices({ label, options, value, onChange }) {
  return <RadioGroup className="lesson-experiment-options lesson-readout-options lc-choices"
    aria-label={label} value={String(value)} onValueChange={key => onChange(Number(key))}>
    {options.map((name, i) => <RadioGroupItem key={name} value={String(i)}>{name}</RadioGroupItem>)}
  </RadioGroup>;
}

// Одна единица — четверть оборота. К следующей фазе движемся
// в положительном направлении с постоянной угловой скоростью.
function useQuarterTurns(phase) {
  const reduced = useReducedMotion();
  const last = useRef(0);
  const [angle, setAngle] = useState(0);
  useEffect(() => {
    const start = last.current;
    const end = phase + 4 * Math.ceil((start - phase) / 4);
    const draw = value => { last.current = value; setAngle(value); };
    if (reduced || start === end) { draw(end); return; }
    const turn = animate(start, end, { duration: .36 * (end - start), ease: "linear", onUpdate: draw });
    return () => turn.stop();
  }, [phase, reduced]);
  return reduced ? phase : angle;
}

// Нормаль n и плечо до ребра перпендикулярны в плоскости вращения.
function Rotor({ cos, sin }) {
  const x = 63 * (-sin + .34 * cos), y = -18 * cos;
  const nx = 55 * (cos + .34 * sin), ny = -16 * sin;
  const rim = `M${-x} ${-43-y}L${x} ${-43+y}V${43+y}L${-x} ${43-y}Z`;
  return <g transform="translate(160 90)">
    <path d="M0 -74V74" className={`${stroke.hair} ${stroke.dash}`} stroke={palette.guide} />
    <path d={rim} stroke={palette.force} className={stroke.bold} />
    <Arrow from={[0, 0]} to={[nx, ny]} />
    <g transform={`translate(${nx + 14 * Math.tanh(nx / 6)} ${7 + .25 * ny})`}>
      <Label x={0} y={0} anchor="middle" text={"$\\vec{n}$"} color={palette.accent} />
    </g>
  </g>;
}

function signedPeak(value, peak) {
  const magnitude = Math.abs(Math.round(value * 100));
  if (!magnitude) return "0";
  const coefficient = magnitude === 100 ? "" : (magnitude / 100).toFixed(2).replace(".", ",");
  return <>{value > 0 ? "+" : "−"}{coefficient}<Tex tex={peak} /></>;
}

export function LcGenerator() {
  const [phase, setPhase] = useState(0);
  // Φ = Φₘ cos α, ЭДС = −dΦ/dt = ℰₘ sin α при равномерном вращении.
  const turns = useQuarterTurns(phase);
  const radians = turns * Math.PI / 2;
  const flux = Math.cos(radians), emf = Math.sin(radians);
  const moving = turns % 4 !== phase;
  return <div className="lc-plot lc-study" data-nodrag="">
    <Figure title={`Выбран угол поворота рамки ${phase * 90}°`}
      desc="Магнитное поле направлено от северного полюса к южному. Фиолетовая стрелка показывает нормаль к рамке.">
      <Prop name="bar-magnet" x={66} y={90} width={244} anchor="right" flip />
      <Prop name="bar-magnet" x={254} y={90} width={244} anchor="left" flip />
      <Label x={38} y={100} text="N" anchor="middle" color={palette.paper} halo={false} weight={700} />
      <Label x={282} y={100} text="S" anchor="middle" color={palette.paper} halo={false} weight={700} />
      {[66, 114].map(y => <Arrow key={y} from={[68, y]} to={[252, y]} color={palette.field} />)}
      <Label x={78} y={51} anchor="middle" text={"$\\vec{B}$"} color={palette.field} />
      <Rotor cos={flux} sin={emf} />
    </Figure>
    <Choices label="Угол поворота рамки" options={["0°", "90°", "180°", "270°"]} value={phase} onChange={setPhase} />
    <div className="lc-peaks" aria-live="polite" aria-atomic="true" aria-busy={moving}>
      <span>Поток <strong>{signedPeak(flux, "\\Phi_m")}</strong></span>
      <span>ЭДС <strong>{signedPeak(emf, "\\mathcal{E}_m")}</strong></span>
    </div>
  </div>;
}

export function LcTransformer() {
  const [battery, setBattery] = useState(0);
  const primary = 1000, secondary = 100, supply = 230;
  const reading = battery ? 0 : supply * secondary / primary;
  return <div className="lc-plot lc-study" data-nodrag="">
    <Figure sheet="standard" title={`Вольтметр на второй обмотке показывает ${reading} В`}
      desc="Первая обмотка содержит 1000 витков, вторая 100. Общий железный сердечник связывает обмотки магнитным полем.">
      <Label x={91} y={20} text={`${primary} витков`} size="small" anchor="middle" />
      <Label x={217} y={20} text={`${secondary} витков`} size="small" anchor="middle" />
      <path d="M59 54H34Q26 54 26 62V68 M26 98V104Q26 112 34 112H59" className={stroke.line} />
      {battery
        ? <Prop name="battery" x={26} y={83} width={44} rotate={-90} />
        : <g>
          <circle cx={26} cy={83} r={15} className={stroke.line} />
          <path d="M17 83C19 74 24 74 26 83S33 92 35 83" className={stroke.line} stroke={palette.accent} />
        </g>}
      <path d="M249 54H293Q302 54 302 63V171Q302 180 293 180H209" className={stroke.line} stroke={palette.negative} />
      <path d="M249 112H268Q277 112 277 121V136Q277 145 268 145H77Q68 145 68 154V171Q68 180 77 180H99"
        className={stroke.line} stroke={palette.positive} />
      <Prop name="transformer" x={154} y={82} width={194} />
      <Prop name="voltmeter" x={154} y={181} width={126} />
      <Label x={154} y={185} anchor="middle" text={`${reading} В`} weight={700} color={palette.paper} halo={false} />
    </Figure>
    <Choices label="Источник питания" options={[`Сеть ${supply} В`, "Батарейка"]} value={battery} onChange={setBattery} />
    <div className="lc-source" aria-live="polite">
      {battery ? "После импульса при включении напряжение падает до 0 В." : "По 0,23 В на виток. На второй обмотке 23 В."}
    </div>
  </div>;
}

export function LcPowerLine() {
  const [source, setSource] = useState(0);
  const power = 1e6, resistance = 10;
  const current = power / (source ? 100000 : 10000);
  const loss = current ** 2 * resistance;
  return <div className="lc-plot lc-study lc-landscape" data-nodrag="">
    <Figure sheet="strip" title="Передача 1 МВт по линии сопротивлением 10 Ом">
      <Prop name="power-line" x={160} y={68} width={320} height={136} />
    </Figure>
    <Choices label="Напряжение линии" options={["10 кВ", "100 кВ"]} value={source} onChange={setSource} />
    <div className="lc-delivery" aria-live="polite" aria-atomic="true">
      <span>Ток <strong>{current} А</strong></span>
      <span style={{ color: tokens.force }}>Нагрев <strong>{loss / 1000} кВт</strong></span>
      <span style={{ color: tokens.velocity }}>В город <strong>{(power - loss) / 1000} кВт</strong></span>
      <div aria-hidden="true" style={{ background: tokens.velocity }}>
        <div style={{ width: `${100 * loss / power}%`, background: tokens.force }} />
      </div>
    </div>
  </div>;
}
