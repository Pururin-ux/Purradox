import { useId, useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { LessonProp } from "./LessonArt";
import { PhysicsArrow } from "./PhysicsArrow";
import { useStudyValue } from "@/lib/useStudyValue";

const plum = "#795486";

// Фактура остаётся неподвижной в сосуде. Меняется только смоченная область.
export function Water({ shape, x, y, width, height }) {
  const clip = useId();
  return <g>
    <defs><clipPath id={clip}><path d={shape} /></clipPath></defs>
    <path className="fluid-water" d={shape} />
    <image className="fluid-wash" href="/art/lesson-plates/water-light.webp"
      x={x} y={y} width={width} height={height} preserveAspectRatio="xMidYMin slice"
      clipPath={`url(#${clip})`} aria-hidden="true" />
  </g>;
}

function Glass({ wall }) {
  return <g>
    <path className="fluid-glass-rim" d={wall} />
    <path className="fluid-glass" d={wall} />
    <path className="fluid-glass-light" transform="translate(-.6 -1)" d={wall} />
  </g>;
}

// У стенок жидкость поднимается. В середине трубы уровень совпадает с риской.
function surface(x, y, width) {
  return `M${x} ${y - 3}q2 3 6 3h${width - 12}q4 0 6 -3`;
}

function VerticalMeasure({ x, start, end }) {
  return <path className="fluid-measure" d={`M${x} ${start}V${end} M${x - 4} ${start}h8 M${x - 4} ${end}h8`} />;
}

function HydraulicPiston({ x, y, width, rodLength }) {
  const center = x + width / 2;
  const handle = y - rodLength;
  return <g className="hydraulic-piston">
    <path className="hydraulic-rod" d={`M${center} ${handle}V${y - 7} M${center - 10} ${handle}h20`} />
    <path className="hydraulic-rod-light" d={`M${center - 1.4} ${handle + 3}V${y - 9}`} />
    <svg x={x} y={y - 10} width={width} height="10" viewBox="62 328 386 48" preserveAspectRatio="none">
      <LessonProp name="brass-piston" x={0} y={0} width={510} height={397} />
    </svg>
    <rect className="hydraulic-seal" x={x} y={y - 10} width={width} height="10" rx="1.5" />
  </g>;
}

export function HydraulicLift() {
  const [stroke, setStroke] = useState(4);
  const rise = stroke / 4;
  const travel = useStudyValue(stroke, 330);
  const leftZero = 53;
  const rightZero = 132;
  const scale = 7;
  const left = leftZero + travel * scale;
  const right = rightZero - travel * scale / 4;

  return <div className="fluid-lab hydraulic-lift" data-nodrag>
    <svg className="fluid-diagram" viewBox="0 -27 360 217" role="img" aria-label="Разрез гидравлического подъёмника. Скобки у цилиндров отложены в одном масштабе от начальных меток.">
      <Water shape={`M55 ${left}H109V154H205V${right}H313V180H55Z`} x={55} y={80} width={258} height={101} />
      <Glass wall="M55 40V180H313V83 M109 40V154H205V83" />
      <path className="fluid-datum" d={`M23 ${leftZero}H119 M196 ${rightZero}H342`} />
      <HydraulicPiston x={55} y={left} width={54} rodLength={102} />
      <HydraulicPiston x={205} y={right} width={108} rodLength={51} />
      <VerticalMeasure x={30} start={leftZero} end={left} />
      <VerticalMeasure x={335} start={rightZero} end={right} />
    </svg>
    <RadioGroup className="fluid-choices hydraulic-choices" aria-label="Ход малого поршня вниз" value={String(stroke)}
      onValueChange={value => setStroke(Number(value))}>
      {[4, 8, 12].map(value => <RadioGroupItem key={value} value={String(value)}>{value} см</RadioGroupItem>)}
    </RadioGroup>
    <div role="status">
      <dl className="fluid-readings">
        <div><dt>Малый, 5 см²</dt><dd>Вниз {stroke} см</dd></div>
        <div><dt>Большой, 20 см²</dt><dd>Вверх {rise} см</dd></div>
      </dl>
      <p className="fluid-result">Перетекло <strong>{5 * stroke} см³</strong> жидкости.</p>
    </div>
  </div>;
}

export function VesselColumns({ mixed }) {
  const fill = useStudyValue(mixed ? 1 : 0, 360);
  const oil = useId();
  const datum = 136;
  // В обеих трубках площадь одна. Под 25 см масла вода слева опускается на те же 10 см, что поднимается справа.
  const water = 112 - 24 * fill;
  const liquidLeft = 112 + 24 * fill;
  const leftSurface = liquidLeft - 60 * fill;
  const leftBoundary = surface(67, leftSurface, 46);
  const rightBoundary = surface(247, water, 46);
  return <>
    <svg className="fluid-diagram" viewBox="0 0 360 200" role="img" aria-label={mixed
      ? "Слева поверхность масла выше поверхности воды справа. Скобки начинаются на одной высоте, у границы масла и воды."
      : "Слева и справа свободные поверхности воды на одной высоте."}>
      <defs><linearGradient id={oil}>
        <stop stopColor="#c16a31" /><stop offset=".18" stopColor="#f4b24f" />
        <stop offset=".4" stopColor="#ffdc84" /><stop offset="1" stopColor="#e59335" />
      </linearGradient></defs>
      <Water shape={`${surface(67, liquidLeft, 46)}V156H247V${water - 3}q2 3 6 3h34q4 0 6 -3V174Q293 184 283 184H77Q67 184 67 174Z`}
        x={66} y={82} width={228} height={103} />
      {fill > 0 && <path className="fluid-oil" fill={`url(#${oil})`} d={`${leftBoundary}V${liquidLeft}H67Z`} />}
      <Glass wall="M67 38V174Q67 184 77 184H283Q293 184 293 174V38 M113 38V156H247V38" />
      <path className="fluid-surface" d={rightBoundary} />
      <path className="fluid-surface" data-oil={fill > 0 || undefined} d={leftBoundary} />
      <path className="fluid-datum" d={`M29 ${datum}H331`} />
      <VerticalMeasure x={42} start={datum} end={leftSurface} />
      <VerticalMeasure x={318} start={datum} end={water} />
    </svg>
    <dl className="fluid-readings">
      <div><dt>{mixed ? "Масло слева" : "Вода слева"}</dt><dd>{mixed ? 25 : 10} см</dd></div>
      <div><dt>Вода справа</dt><dd>{mixed ? 20 : 10} см</dd></div>
    </dl>
  </>;
}

export function Vessels() {
  const [liquid, setLiquid] = useState("water");
  const mixed = liquid === "oil";
  return <div className="fluid-lab" data-nodrag>
    <VesselColumns mixed={mixed} />
    <RadioGroup className="fluid-choices" aria-label="Жидкости в сообщающихся сосудах" value={liquid} onValueChange={setLiquid}>
      <RadioGroupItem value="water">Только вода</RadioGroupItem>
      <RadioGroupItem value="oil">Масло слева</RadioGroupItem>
    </RadioGroup>
    <p className="fluid-result" role="status">{mixed ? "25 см масла и 20 см воды дают" : "Два одинаковых столба воды дают"} по <strong>{mixed ? 2 : 1} кПа</strong> сверх атмосферного на уровне пунктира.</p>
  </div>;
}

export function PoolPressure() {
  return <div className="pool-pressure">
    <svg className="fluid-diagram" viewBox="0 0 180 123" role="img" aria-label="Точка измерения находится на два метра ниже открытой поверхности бассейна.">
      <Water shape="M21 34H157V107H21Z" x={21} y={34} width={136} height={73} />
      <Glass wall="M21 24V107H157V24" />
      <path className="fluid-surface" d="M21 34H157" />
      <path className="fluid-datum" d="M57 86H117" />
      <VerticalMeasure x={57} start={34} end={86} />
      <circle className="fluid-probe" cx="117" cy="86" r="4.5" />
    </svg>
    <dl className="pool-addends">
      <div><dt>От воздуха</dt><dd>100 кПа</dd></div>
      <div><dt>От 2 м воды</dt><dd>+20 кПа</dd></div>
      <div><dt>Всего</dt><dd>120 кПа</dd></div>
    </dl>
    <div className="pool-pressure-share" aria-hidden="true"><span /><span /></div>
  </div>;
}

function Waterline({ fraction, descending = false, suspended = false }) {
  const water = 94;
  const height = 83;
  const top = water - height * (1 - fraction) + (descending ? 15 : suspended ? 9 : 0);
  const share = Math.round(100 * fraction);
  const boundary = surface(33, water, 294);
  const body = `${boundary}V188Q327 198 317 198H43Q33 198 33 188Z`;
  return <svg className="fluid-diagram buoyancy-diagram" viewBox="0 0 360 211" role="img"
    aria-label={`Ватерлиния: под водой ${share}% объёма бруска${descending ? ", брусок опускается" : ""}.`}>
    <Water shape={body} x={32} y={90} width={296} height={109} />
    <image className="buoyancy-block" href="/art/mechanics/study/buoyancy-block-v1.webp"
      x="141" y={top} width="86" height={height} preserveAspectRatio="none" />
    <path className="fluid-water-tint" d={body} />
    <Glass wall="M33 76V188Q33 198 43 198H317Q327 198 327 188V76" />
    <path className="fluid-surface" d={boundary} />
    <path className="buoyancy-outline" d={`M141 ${top}h86v${height}h-86Z`} />
    {descending && <g className="fluid-down"><PhysicsArrow from={[261, 132]} to={[261, 172]} color={plum} /></g>}
  </svg>;
}

export function FloatingBlock() {
  const densityLabel = useId();
  const [density, setDensity] = useState(600);
  const fraction = Math.min(density / 1000, 1);
  const descending = density > 1000;
  const suspended = density === 1000;
  const share = Math.round(100 * fraction);
  const status = descending ? "Тонет" : suspended ? "Может оставаться в толще воды" : "Плавает";
  return <div className="fluid-lab" data-nodrag>
    <Waterline fraction={fraction} descending={descending} suspended={suspended} />
    <div className="lesson-reflection-control buoyancy-control">
      <span id={densityLabel}>Плотность бруска</span><output>{density} кг/м³</output>
      <Slider value={[density]} min={200} max={1200} step={50} onValueChange={([value]) => setDensity(value)}
        className="lesson-reflection-slider" thumbProps={{
          "aria-labelledby": densityLabel,
          "aria-valuetext": `${density} кг/м³. ${status}. Под водой ${share}% объёма.`,
        }} />
    </div>
    <p className="fluid-result"><strong>{status}.</strong> Под водой {share}% объёма.</p>
  </div>;
}

export function FloatingFraction() {
  return <div className="fluid-lab">
    <Waterline fraction={.9} />
    <dl className="fluid-readings">
      <div><dt>Над водой</dt><dd>10%</dd></div>
      <div><dt>Под водой</dt><dd>90%</dd></div>
    </dl>
  </div>;
}
