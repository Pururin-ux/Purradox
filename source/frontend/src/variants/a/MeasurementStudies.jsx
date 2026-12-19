import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useStudyValue } from "@/lib/useStudyValue";
import { Arrow, Dimension, Figure, Label, Prop, palette, stroke } from "@/lessons/kit";

const decimal = new Intl.NumberFormat("ru", { maximumFractionDigits: 1 }).format;
const signed = new Intl.NumberFormat("ru", { maximumFractionDigits: 1, signDisplay: "exceptZero" }).format;
const number = n => decimal(n).replace("-", "−");
const series = [
  { title: "Сухой стол", values: [1.2, 1.4, 1.5], color: palette.force },
  { title: "Мокрый стол", values: [1.1, 1.3, 1.4], color: palette.velocity },
];

export function TrialReadings() {
  const x = f => 40 + (f - 1) * 355;
  return <Figure title="Сила тяги в ньютонах" tone="cream"
    desc="На сухом столе 1,2, 1,4 и 1,5 Н. На мокром 1,1, 1,3 и 1,4 Н.">
    <rect x={x(1.2)} y="31" width={x(1.4) - x(1.2)} height="92" rx="8" fill={palette.accentSoft} />
    {series.map(({ title, color, values }, i) => <g key={title} transform={`translate(0 ${47 + 58 * i})`}>
      <Label x={12} y={-21} text={title} color={color} halo={false} />
      <path d={`M${x(values[0])} 0H${x(values[2])}`} className={stroke.line} stroke={color} opacity=".6" />
      {values.map(f => <circle key={f} cx={x(f)} cy="0" r="5" fill={color} stroke={palette.paper} />)}
    </g>)}
    <Arrow from={[x(1), 139]} to={[296, 139]} color={palette.guide} />
    {Array.from({ length: 7 }, (_, i) => {
      const f = 1 + i / 10;
      return <g key={i}>
        <path className={stroke.hair} stroke={palette.guide} d={`M${x(f)} 139v${i % 2 ? 4 : 7}`} />
        {i % 2 === 0 && <Label x={x(f)} y={166} anchor="middle" text={decimal(f)} halo={false} />}
      </g>;
    })}
    <Label x={303} y={126} anchor="end" text="$F$, Н" halo={false} />
  </Figure>;
}

// Окно шкалы на растровом корпусе занимает 19…83% ширины.
// От 0 до 2 Н двадцать делений. В опыте нужен участок правее 1 Н.
export function CupScale() {
  const [force, setForce] = useState("1.3");
  const reading = useStudyValue(Number(force), 360);
  const x = n => 75 + n * 85;
  return <div className="observation" data-nodrag>
    <Figure sheet="strip" tone="cream" title="Шкала динамометра" desc={`Цена деления 0,1 Н. Стрелка у ${decimal(force)} Н.`}>
      <Prop name="dynamometer" x={160} y={55} width={316} />
      <path className={stroke.hair} stroke={palette.force} d="M75 57H245" />
      {Array.from({ length: 21 }, (_, i) => <path key={i} className={i % 5 ? stroke.hair : stroke.line}
        d={`M${x(i / 10)} 57v${i % 5 ? -9 : -15}`} />)}
      <g transform={`translate(${x(reading)} 0)`}>
        <path d="M-5 68L0 55L5 68Z" fill={palette.positive} />
        <path d="M0 75V92" className={stroke.hair} stroke={palette.positive} />
        <Label x={0} y={115} anchor="middle" text={decimal(reading) + " Н"} color={palette.positive} weight={700} />
      </g>
      {[0, 1, 2].map(n => <Label key={n} x={x(n)} y={19} text={String(n)} anchor="middle" halo={false} />)}
    </Figure>
    <RadioGroup className="lesson-experiment-options lesson-readout-options" value={force}
      aria-label="Показание динамометра" onValueChange={setForce}>
      {["1", "1.3", "2"].map(n => <RadioGroupItem key={n} value={n}>{decimal(n)} Н</RadioGroupItem>)}
    </RadioGroup>
  </div>;
}

export function RoundingScale() {
  const [volume, setVolume] = useState("15.6");
  const shown = useStudyValue(Number(volume), 500);
  const x = v => 160 + (v - 16) * 58;
  return <div className="observation" data-nodrag>
    <Figure sheet="strip" tone="cream" title="Участок шкалы, мл"
      desc={`Уровень ${decimal(volume)} мл. Ближайшая отметка 16 мл. От середины до соседнего штриха один миллилитр.`}>
      <rect x={x(15)} width={x(17) - x(15)} y="42" height="62" rx="8" fill={palette.accentSoft} />
      <path d="M14 77H306" className={stroke.line} stroke={palette.guide} />
      {[14, 16, 18].map(v => <g key={v}>
        <path className={stroke.line} d={`M${x(v)} 64V82`} />
        <Label x={x(v)} y={101} text={String(v)} anchor="middle" halo={false} />
      </g>)}
      {[15, 17].map(v => <g key={v}>
        <path d={`M${x(v)} 42V108`} className={`${stroke.hair} ${stroke.dash}`} stroke={palette.accent} />
        <Label x={x(v)} y={126} text={String(v)} color={palette.accent} anchor="middle" size="small" />
      </g>)}
      <g transform={`translate(${x(shown)} 0)`}>
        <Label x={0} y={26} text={decimal(shown) + " мл"} color={palette.velocity} anchor="middle" weight={700} />
        <Arrow from={[0, 35]} to={[0, 75]} kind="velocity" />
      </g>
    </Figure>
    <RadioGroup value={volume} onValueChange={setVolume} aria-label="Объём до округления"
      className="lesson-experiment-options lesson-readout-options">
      {["15.6", "16.4"].map(v => <RadioGroupItem value={v} key={v}>{decimal(v)} мл</RadioGroupItem>)}
    </RadioGroup>
    <div className="observation-reading">Отсчёт по шкале 16 мл</div>
  </div>;
}

export function UnitCube() {
  return <div className="unit-cube-study">
    <Figure title="Сантиметровый кубик" tone="cream" desc="Ребро 1 см, площадь верхней грани 1 см², объём 1 см³.">
      <Prop name="pine-cube" x={141} y={7} width={148} anchor="top" />
      <Dimension from={[67, 44]} to={[67, 135]} offset={-10} label="1 см" side={-1} />
      <path d="M145 42H202L220 24H238" className={stroke.hair} stroke={palette.ink} />
      <circle cx="145" cy="42" r="2.5" fill={palette.ink} />
      <Label x={244} y={30} text="1 см²" halo={false} />
    </Figure>
    <dl>{[["Ребро", "1 см", "10⁻² м"], ["Грань", "1 см²", "10⁻⁴ м²"], ["Весь куб", "1 см³", "10⁻⁶ м³"]].map(([label, value, converted]) =>
      <div key={label}><dt>{label}</dt><dd>{value} = {converted}</dd></div>)}</dl>
  </div>;
}

// Начало оси остаётся в одной точке. Разворот меняет только знак
// координат. Угол и длина проекции считаются от направления самой стрелки.
const directions = [["180", "Влево"], ["60", "Наискосок"], ["90", "Вверх"]];
const unitsPerMetre = 39;
const zero = 40;
const origin = zero + 4 * unitsPerMetre;
const axisY = 178;
const arrowY = 137;

export function ProjectionAxis() {
  const [direction, setDirection] = useState("180");
  const [axis, setAxis] = useState("right");
  const deg = useStudyValue(Number(direction), 520);
  const a = deg * Math.PI / 180;
  const left = axis === "left";
  const sign = left ? -1 : 1;
  const dx = deg === 90 ? 0 : 3 * Math.cos(a);
  const end = origin + dx * unitsPerMetre;
  const top = arrowY - 3 * Math.sin(a) * unitsPerMetre;
  const angle = left ? 180 - deg : deg;
  const from = sign * 4;
  const to = sign * (4 + dx);
  const settled = deg === Number(direction);
  const across = deg === 90;
  const slant = deg === 60;
  const projection = signed(to - from).replace("-", "−");
  const equation = number(to) + " − " + (left ? "(−4)" : "4") + " = " + projection + " м";
  return <div className="observation lesson-figure-experiment" data-nodrag>
    <Figure sheet="standard" tone="cream" title="Перемещение на 3 м"
      desc={`Угол с осью ${Math.round(angle)}°. Проекция ${projection} м. Начало и конец на отметках ${number(from)} и ${number(to)} м.`}>
      <Arrow from={[left ? 304 : 16, axisY]} to={[left ? 16 : 304, axisY]} color={palette.guide} />
      <Label x={left ? 12 : 307} y={163} anchor={left ? "start" : "end"} text="$x$, м" color={palette.muted} />
      <path d={`M${zero} 173v10`} stroke={palette.guide} className={stroke.line} />
      <Label x={zero} y={204} text="0" anchor="middle" />
      <path d={`M${origin} ${arrowY}V${axisY}M${end} ${top}V${axisY}`}
        className={`${stroke.hair} ${stroke.dash}`} stroke={palette.guide} />
      {deg === 180 && <>
        <Label x={end} y={94} text="Кот" anchor="middle" color={palette.muted} />
        <Label x={origin} y={94} text="Стол" anchor="middle" color={palette.muted} />
      </>}
      {slant && <>
        <path className={stroke.hair} stroke={palette.guide} d={`M${left ? origin - 48 : origin} ${arrowY}H${end}m-9 -9v9h9v-9`} />
        <path className={stroke.line} stroke={palette.accent}
          d={`M${origin + 18 * sign} ${arrowY}A18 18 0 0 ${left ? 1 : 0} ${origin + 9} ${arrowY - 9 * Math.sqrt(3)}`} />
        <Label x={left ? 177 : origin + 39} y={left ? 105 : 120} text={angle + "°"} anchor="middle" size="small" color={palette.accent} />
      </>}
      {across && <path d={`M${origin} 126h${11 * sign}v11H${origin}h${39 * sign}`} className={stroke.hair} stroke={palette.guide} />}
      <Arrow from={[origin, arrowY]} to={[end, top]} kind="velocity" />
      <circle cx={origin} cy={arrowY} r="3.3" fill={palette.velocity} />
      {settled && <Label x={slant ? 201 : across ? 166 : 137.5} y={deg === 180 ? 121 : 68} anchor="middle" text="3 м" color={palette.velocity} weight={650} />}
      <path className={stroke.bold} stroke={palette.accent} d={`M${origin} ${axisY}H${end}`} />
      <circle cx={origin} cy={axisY} r="4" fill={palette.accent} />
      <circle cx={end} cy={axisY} r="4" fill={palette.accent} />
      <Label x={origin} y={204} anchor="middle" text={number(from)} />
      {settled && !across && <Label x={end} y={204} anchor="middle" text={number(to)} />}
    </Figure>
    <RadioGroup value={direction} onValueChange={setDirection}
      aria-label="Куда идёт кот" className="lesson-experiment-options lesson-readout-options">
      {directions.map(([degrees, title]) =>
        <RadioGroupItem key={degrees} value={degrees}>{title}</RadioGroupItem>)}
    </RadioGroup>
    <RadioGroup value={axis} onValueChange={setAxis}
      aria-label="Направление оси" className="lesson-experiment-options lesson-readout-options">
      <RadioGroupItem value="right">Ось вправо</RadioGroupItem>
      <RadioGroupItem value="left">Ось влево</RadioGroupItem>
    </RadioGroup>
    <div className="observation-reading" role="status" aria-busy={!settled}>
      {settled ? `Проекция\n${equation}` : `Проекция\n≈ ${projection} м`}
    </div>
  </div>;
}

export function RightTriangle() {
  const start = [95, 183], corner = [215, 183], finish = [215, 23];
  return <Figure sheet="standard" title="От крыльца до кота"
    desc="Шесть метров на восток и восемь на север. Напрямую десять метров.">
    <path d="M95 183H215V23Z" fill={palette.accentSoft} opacity=".68" />
    <path d="M201 183v-14h14" className={stroke.hair} stroke={palette.guide} />
    <Arrow from={start} to={corner} kind="velocity" label="6 м" labelSide={-1} />
    <Arrow from={corner} to={finish} kind="velocity" label="8 м" labelSide={-1} />
    <Arrow from={start} to={finish} label="10 м" labelGap={12} />
  </Figure>;
}
