import { memo, useId, useState } from "react";
import { Equation } from "@/components/shared/Tex";
import { VtGraph } from "@/components/shared/VtGraph";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Arrow as StudyArrow, Dimension, Figure as StudyFigure, Ground, Label, Prop, palette, props as plateArt, stroke } from "@/lessons/kit/index";
import { lensState } from "@/lib/studyModels";
import { OpticalInstrument, OpticalLamp } from "./OpticalSpecimen";
import { LessonProp } from "./LessonArt";
import { SignedVelocityPlot } from "./SignedVelocityPlot";
import { GravityDistance, GravityPair } from "./GravityScenes";
import { LiftForceComparison } from "./LiftScenes";
import { FrictionForces, FrictionLimit } from "./ElasticityAndFriction";
import { VesselColumns } from "./FluidScenes";
import { PendulumLengths, QuarterTurn, SpringEnergyLedger } from "./OscillationStudies";
import { CrestIntervals, EchoPair, StringHarmonics, WaveBoundary } from "./WaveStudies";
import { GasReadings } from "./GasStudies";
import { GasStatePair, GasWorkPlot } from "./GasProcesses";
import { ThermalOverflow } from "./ThermalStudies";
import { EnergyStageBars } from "./PhaseStudies";
import { ElectricForceBalance, FieldSumDiagram } from "./ElectricStudies";
import { trainerFigureDefinition, trainerPlateHeights } from "./trainer-figure-meta";
import { DecayTimeline, EnergyTransfer, IonizationBudget, RodBalanceReadings, rodForces } from "./TrainerFigureReadings";
import "./study-figures.css";

const plum = "#674683";
const amber = "#94551e";
const teal = "#286b66";
const soft = "#af98b7";
const ink = "var(--resume-ink)";

function Plate({ title, height, children }) {
  return <svg className="trainer-plate"
    viewBox={`0 0 288 ${height}`} role="img" aria-label={title}>
    {children}
  </svg>;
}

function Arrow({ from, to, color = plum, dash }) {
  const [x, y] = to;
  const angle = Math.atan2(y - from[1], x - from[0]) * 180 / Math.PI;
  return <g fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1={from[0]} y1={from[1]} x2={x} y2={y} strokeDasharray={dash} />
    <path d="M-7 -4L0 0L-7 4" transform={`translate(${x} ${y}) rotate(${angle})`} />
  </g>;
}

function LengthMark({ start, end, y, label, color }) {
  return <g>
    <path d={`M${start} ${y}H${end} M${start} ${y - 4}v8 M${end} ${y - 4}v8`} stroke={color ?? plum} strokeWidth="1.5" />
    <text x={(start + end) / 2} y={y + 19} textAnchor="middle" fill={color}>{label}</text>
  </g>;
}

function DiagramControls({ label, value, options, onChange }) {
  return <ToggleGroup type="single" className="trainer-figure-controls" value={value}
    onValueChange={next => { if (next) onChange(next); }} aria-label={label}>
    {options.map(([id, name]) => <ToggleGroupItem key={id} value={id}>{name}</ToggleGroupItem>)}
  </ToggleGroup>;
}

function Dynamometer({ solved = false, hintOpen = false }) {
  // На корпусе 1068 × 198 окно занимает x 202…882. Оставляем поля у крайних штрихов.
  const step = 16;
  const position = index => 66 + step * index;
  const scale = "Шкала от 0 до 20 ньютонов. Между отметками десять одинаковых промежутков.";
  const title = solved ? "Между нулевым и следующим штрихом 2 ньютона."
    : scale + (hintOpen ? " Скобка соединяет нулевой и соседний штрих." : "");
  return <Plate height={91} title={title}>
    <g className="trainer-dynamometer">
      <Prop name="dynamometer" x={144} y={4} width={284} anchor="top" />
      <rect className="trainer-scale-face" x="60" y="16" width="172" height="29" rx="3" fill="transparent" />
      {solved && <rect className="trainer-scale-solution" x={position(0)} y="17" width={step} height="27" rx="3" fill="#efbc61" />}
      <path d={`M${position(0)} 36H${position(10)}`} stroke={amber} strokeWidth="1.5" />
      {Array.from({ length: 11 }, (_, index) => (
        <line key={index} x1={position(index)} x2={position(index)}
          y1={index % 5 === 0 ? 18 : 25} y2="36" stroke={ink} strokeWidth="1.8" />
      ))}
      {hintOpen && !solved && <path className="trainer-scale-interval" d={`M${position(0)} 37v6H${position(1)}v-6`}
        pathLength="1" fill="none" stroke={teal} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
        vectorEffect="non-scaling-stroke" />}
      <text x={position(0)} y="78" textAnchor="middle">0</text>
      <text x={position(10) + 9} y="78" textAnchor="middle">20 Н</text>
      {solved && <g transform={`translate(${position(0.5)} 58)`}>
        <path d="M0 0L13 13H20" fill="none" stroke={amber} strokeWidth="1.6" strokeLinecap="round" />
        <text x="25" y="20" fill={amber}>2 Н</text>
      </g>}
    </g>
  </Plate>;
}

function PathHintAxis() {
  const start = -2, turn = 7, finish = 3;
  const x = value => 78 + 22 * value;
  const y = 52;
  const markers = [start, 0, finish, turn];
  return <Plate height={81} title="Координатная ось в метрах. Точка идёт вправо от минус 2 до 7, затем возвращается влево до 3.">
    <g className="trainer-hint-axis">
      <path d={`M${x(start)} 16V${y} M${x(turn)} 16V${y} M${x(finish)} 34V${y}`}
        fill="none" stroke={soft} strokeDasharray="3 2" />
      <Arrow from={[x(start), 16]} to={[x(turn), 16]} color={plum} />
      <Arrow from={[x(turn), 34]} to={[x(finish), 34]} color={teal} />
      <Arrow from={[12, y]} to={[268, y]} color="var(--resume-muted)" />
      {Array.from({ length: turn - start + 1 }, (_, index) => start + index).map(value => {
        const size = markers.includes(value) ? 6 : 3;
        return <line key={value} x1={x(value)} x2={x(value)} y1={y - size} y2={y + size}
          stroke={size === 6 ? ink : soft} />;
      })}
      {markers.map(value => <text key={value} x={x(value)} y="76" textAnchor="middle">
        {value < 0 ? "−" + Math.abs(value) : value}
      </text>)}
      <text x="282" y="76" textAnchor="end">x, м</text>
      <circle className="trainer-hint-position" cx={x(finish)} cy={y} r="4.6" fill={amber} stroke="#fffcfa" strokeWidth="1.6"
        style={{ "--hint-path-start": `${x(start) - x(finish)}px`, "--hint-path-turn": `${x(turn) - x(finish)}px` }} />
    </g>
  </Plate>;
}

function CoordinateSlope() {
  return <Plate height={187} title="Прямолинейный участок графика: начальная координата 7 метров, спустя 4 секунды минус 5 метров.">
    <path d="M49 40H65 M49 136H248V96" stroke={soft} strokeDasharray="4 4" fill="none" />
    <Arrow from={[65, 96]} to={[271, 96]} />
    <Arrow from={[65, 152]} to={[65, 24]} />
    <path d="M65 40L248 136" stroke={teal} strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="65" cy="40" r="4" fill={teal} />
    <circle cx="248" cy="136" r="4" fill={teal} />
    <text x="61" y="17">x, м</text>
    <text x="47" y="46" textAnchor="end">7</text>
    <text x="47" y="101" textAnchor="end">0</text>
    <text x="47" y="141" textAnchor="end">−5</text>
    <path d="M248 93v6" stroke={plum} strokeWidth="1.6" />
    <text x="248" y="84" textAnchor="middle">4</text>
    <text x="272" y="174" textAnchor="end">Время от старта, с</text>
  </Plate>;
}

function WalkRoute({ solved = false }) {
  const start = [71, 179];
  const east = [197, 179];
  const turn = [197, 11];
  const finish = [141, 11];
  return <Plate height={solved ? 245 : 210} title={solved
    ? "Проекции перемещения равны 5 метрам на восток и 12 метрам на север. Диагональ 13 метров соединяет начало и конец маршрута."
    : "От старта 9 метров вправо, затем 12 метров вверх и 4 метра влево."}>
    {solved && <>
      <path d="M71 179H141V11Z" fill="#fff1d2" />
      <path d="M130 179V168H141" stroke={amber} fill="none" />
      <Arrow from={start} to={finish} color={amber} />
      <Arrow from={[141, 179]} to={finish} dash="4 4" color={amber} />
      <text x="91" y="108" textAnchor="end" fill={amber}>13 м</text>
      <LengthMark start={start[0]} end={finish[0]} y={213} label="sₓ = 5 м" color={amber} />
    </>}
    <Arrow from={start} to={east} color={plum} />
    <Arrow from={east} to={turn} color={teal} />
    <Arrow from={turn} to={finish} color={plum} />
    <circle cx={start[0]} cy={start[1]} r="3.8" fill={plum} />
    <text x="129" y="199" textAnchor="middle">9 м</text>
    <text x="209" y="96">12 м</text>
    <text x="168" y="31" textAnchor="middle">4 м</text>
  </Plate>;
}

// В обоих кадрах опора неподвижна. По краям оставляем место для всего быстрого поезда.
function trainPositions(fastLength, fixedLength) {
  const left = 8, right = 280;
  const trainWidth = (right - left) * fastLength / (fixedLength + 2 * fastLength);
  return { left, start: left + trainWidth, end: right - trainWidth, right };
}

function TrainStrip({ name, tail, nose, y, color }) {
  return <g>
    <path d={`M${tail} ${y + 1}H${nose}`} stroke={color} strokeWidth="2.5" />
    <Prop name={name} x={(tail + nose) / 2} y={y} anchor="bottom" width={nose - tail} />
  </g>;
}

function TrainTrack({ hintOpen }) {
  const { left, start, end, right } = trainPositions(120, 180);
  return <Plate height={trainerPlateHeights.TrainTrack} title="В первом кадре голова поезда у начала платформы. Во втором хвост у её дальнего края. Длина платформы 180 метров, поезда 120 метров.">
    <rect x={start} y="30" width={end-start} height="105" rx="7" fill="#efdfc8" />
    <path d={`M${start} 28V137 M${end} 28V137`} stroke={amber} strokeDasharray="3 4" />
    <text x="144" y="21" textAnchor="middle" fill={amber}>180 м</text>
    <text x="144" y="86" textAnchor="middle" fill={amber}>Платформа</text>
    <path d={`M${left} 51H${right} M${left} 116H${right}`} stroke={soft} strokeWidth="1.5" />
    <text x={left} y="27">Старт</text>
    <TrainStrip name="express-2" tail={left} nose={start} y={50} color={plum} />
    <Arrow from={[224, 44]} to={[274, 44]} />
    <text x={right} y="92" textAnchor="end">Финиш</text>
    <TrainStrip name="express-2" tail={end} nose={right} y={115} color={plum} />
    <LengthMark start={end} end={right} y={133} label="120 м" />
    {hintOpen && <g fill={teal}>
      <circle cx={start} cy="51" r="4" />
      <circle cx={right} cy="116" r="4" />
      <path d={`M${start} 51V164 M${right} 116V164`} stroke={teal} strokeDasharray="3 4" />
      <Arrow from={[start, 164]} to={[right, 164]} color={teal} />
    </g>}
  </Plate>;
}

function BoatVelocity({ across, current }) {
  const grid = useId();
  const start = [82, 161];
  const scale = 106 / Math.max(across, current);
  const bank = [start[0] + current * scale, start[1]];
  const river = [start[0], start[1] - across * scale];
  const result = [bank[0], river[1]];
  const speed = Math.hypot(across, current).toLocaleString("ru", { maximumFractionDigits: 2 });
  const height = trainerPlateHeights.BoatVelocity;
  return <Plate height={height} title={`Лодка движется относительно воды поперёк реки со скоростью ${across} метра в секунду. Течение относительно берега идёт вдоль него со скоростью ${current} метра в секунду. Пунктирная диагональ показывает скорость лодки относительно берега.`}>
    <defs><pattern id={grid} x={start[0]} y={start[1]} width={scale} height={scale} patternUnits="userSpaceOnUse">
      <path d={`M0 ${scale}V0H${scale}`} fill="none" stroke="#d4dfdc" strokeWidth="1" />
    </pattern></defs>
    <rect x={start[0]} y={river[1]} width={current * scale} height={across * scale} fill={`url(#${grid})`} />
    <path d={`M${river.join(" ")}H${result[0]}V${bank[1]}`} fill="none" stroke="#77838a" strokeWidth="1" strokeLinecap="round" strokeDasharray="1 4" />
    <path d={`M${start[0]+10} ${start[1]}v-10h-10`} fill="none" stroke="#26364f" strokeWidth="1" />
    <Arrow from={start} to={bank} color="#26364f" />
    <Arrow from={start} to={river} color="#26364f" />
    <Arrow from={start} to={result} color="#26364f" dash="8 3" />
    <text x="16" y="32" fill="#26364f">Лодка относительно воды</text>
    <text x={start[0]-10} y={(start[1]+river[1])/2+5} textAnchor="end" fill="#26364f" className="trainer-boat-speed">{across} м/с</text>
    <text x={(start[0]+bank[0])/2} y="184" textAnchor="middle" fill="#26364f" className="trainer-boat-speed">{current} м/с</text>
    <text x="144" y="209" textAnchor="middle" fill="#26364f">Течение относительно берега</text>
    <text x={result[0]+12} y={result[1]+17} fill="#26364f" className="trainer-boat-speed">{speed} м/с</text>
  </Plate>;
}

function TrainOvertake({ fastLength, slowLength }) {
  const { left, start, end, right } = trainPositions(fastLength, slowLength);
  return <>
  <p className="trainer-figure-frame">В системе медленного поезда</p>
  <Plate height={260} title={`В системе медленного поезда его хвост и нос стоят на месте. В начале нос быстрого поезда у хвоста медленного. В конце хвост быстрого у носа медленного. Нос быстрого проходит ${slowLength+fastLength} метров.`}>
    {[
      { label: "Старт", y: 42, boundary: start, tail: left, nose: start },
      { label: "Финиш", y: 137, boundary: end, tail: end, nose: right },
    ].map(({ label, y, boundary, tail, nose }) => <g key={label}>
      <text x={left} y={y-21}>{label}</text>
      <path d={`M${boundary} ${y-16}v50`} stroke={plum} strokeDasharray="3 3" />
      <text x="144" y={y-21} textAnchor="middle" fill={plum}>{slowLength} м</text>
      <TrainStrip name="local-3" tail={start} nose={end} y={y} color={plum} />
      <TrainStrip name="express-2" tail={tail} nose={nose} y={y+24} color={amber} />
      <text x={(tail+nose)/2} y={y+46} textAnchor="middle" fill={amber}>{fastLength} м</text>
    </g>)}
    <Arrow from={[start + 12, 61]} to={[start + 51, 61]} color={amber} />
    <path d={`M${start} 67V198 M${right} 162V198`} stroke={amber} strokeDasharray="3 4" />
    <Arrow from={[start, 198]} to={[right, 198]} color={amber} />
    <text x="144" y="224" fill={amber} textAnchor="middle">Нос быстрого поезда
      <tspan x="144" dy="22">прошёл {slowLength+fastLength} м</tspan>
    </text>
  </Plate>
  </>;
}

function BlockSystem({ isolated = false, outline = false }) {
  const wood = "/art/mechanics/study/pine-block-v1.webp";
  return <g>
    <path d="M15 73H272" stroke={soft} strokeWidth="1.3" />
    {outline && <rect x="21" y="7" width={isolated ? 90 : 175} height="72" rx="5"
      fill="none" stroke={isolated ? teal : plum} strokeDasharray="5 4" />}
    <text x="63" y="31" textAnchor="middle">3 кг</text>
    <image href={wood} x="29" y="40" width="72" height="33" />
    {isolated ? <>
      <Arrow from={[98,57]} to={[140,57]} color={teal} />
      <text x="133" y="39" fill={teal}>Натяжение</text>
    </> : <>
      <path d="M98 57L131 59" stroke={ink} strokeWidth="1.6" />
      <image href={wood} x="0" y="46" width="59" height="27" transform="translate(188 0) scale(-1 1)" />
      <text x="161" y="36" textAnchor="middle">2 кг</text>
      <Arrow from={[188,59]} to={[258,59]} color={amber} />
      <text x="250" y="40" textAnchor="end" fill={amber}>20 Н</text>
    </>}
  </g>;
}

function CoupledBlocks({ solved = false }) {
  return <Plate height={solved ? 182 : 92} title={solved
    ? "Сверху граница охватывает оба бруска, справа приложено 20 ньютонов. Снизу выделен только брусок 3 кг, его тянет нить."
    : "На гладком столе бруски 3 кг и 2 кг связаны нитью. Сила 20 Н тянет правый брусок вправо."}>
    <BlockSystem outline={solved} />
    {solved && <g transform="translate(0 95)"><BlockSystem isolated outline /></g>}
  </Plate>;
}

function RodBalance() {
  const support = 85.5, axisY = 54;
  const [{ x:left }, { x:center }, { x:right }] = rodForces;
  // Опора и доска взяты из одного рисунка, но опора здесь стоит на четверти длины.
  const barWidth = right - left, barHeight = barWidth * 32 / 880;
  const baseWidth = 52;
  return <>
    <Plate height={trainerPlateHeights.RodBalance} title="Три силы направлены вниз. Левая действует слева от опоры. Тяжесть стержня приложена в его середине справа от опоры, третья сила действует на правом конце.">
      <svg x={support - baseWidth / 2} y={axisY - 0.5} width={baseWidth} height={baseWidth * 63 / 120} viewBox="568 33 120 63">
        <LessonProp name="wood-lever" x={0} y={0} width={880} height={96} />
      </svg>
      <svg x={left} y={axisY - barHeight} width={barWidth} height={barHeight} viewBox="0 0 880 32">
        <LessonProp name="wood-lever" x={0} y={0} width={880} height={96} />
      </svg>
      <circle className="trainer-rod-axis" cx={support} cy={axisY} r="3.1" fill={ink} />
      <text x={support} y="26" textAnchor="middle">Опора</text>
      <path className="trainer-projection-guide" d={`M${support} 32V48 M${support} 88V142`} stroke={soft} strokeDasharray="3 4" />
      {rodForces.map(({ x, force, color, name }) => <g key={name}>
        <g className="trainer-force-vector"><Arrow from={[x, axisY]} to={[x, axisY + force * 0.5]} color={color === "amber" ? amber : plum} /></g>
        <path className="trainer-projection-guide" d={`M${x} ${axisY + force * 0.5 + 4}V${x === right ? 138 : 123}`}
          stroke={soft} strokeDasharray="3 4" />
      </g>)}
      <circle className="trainer-rod-center" cx={center} cy="50" r="3.4" fill="#fff5e6" stroke={plum} strokeWidth="1.8" />
      <path className="trainer-projection-guide" d={`M${left} 123H${center} M${left} 119v8 M${center} 119v8
        M${support} 138H${right} M${right} 134v8`} stroke={soft} fill="none" />
    </Plate>
    <RodBalanceReadings />
  </>;
}

function WorkProjection({ solved }) {
  const start = [90, 92];
  const projection = [131, 92];
  const tip = [131, start[1] - 41 * Math.sqrt(3)];
  return <Plate height={145} title={solved
    ? "Сила 10 ньютонов приложена под углом 60 градусов к перемещению. Её проекция вдоль движения равна 5 ньютонам."
    : "На ящик действует сила 10 ньютонов под углом 60 градусов. Ящик перемещается на 3 метра вправо."}>
    <Ground from={[16, 109]} to={[254, 109]} color={soft} hatch={false} />
    <Prop name="wood-crate" x={start[0] - 30} y={109.6} width={60} anchor="bottom" />
    <g className="trainer-force-vector"><Arrow from={start} to={tip} /></g>
    <path className="trainer-projection-guide" d="M119 92A29 29 0 0 0 104.5 66.89" stroke={plum} fill="none" />
    {solved ? <>
      <path className="trainer-projection-guide" d={`M${tip.join(" ")}V${start[1]}`} stroke={soft} strokeDasharray="3 4" fill="none" />
      <g className="trainer-force-vector"><Arrow from={start} to={projection} color={amber} /></g>
      <text x="143" y="97" fill={amber}>5 Н</text>
    </> : <path className="trainer-projection-guide" d="M90 92H151" stroke={soft} strokeDasharray="3 4" />}
    <text x="140" y="26">10 Н</text>
    <text x="143" y="69">60°</text>
    <g className="trainer-force-vector"><Arrow from={[90, 126]} to={[205, 126]} color={teal} /></g>
    <text x="217" y="132">3 м</text>
  </Plate>;
}

function SpringRunway() {
  return <img className="trainer-scene" alt="Брусок наверху плавного спуска. Внизу дорожка становится горизонтальной и ведёт к закреплённой пружине."
    src="/art/trainer-tasks/spring-runway-v1-640.webp"
    srcSet="/art/trainer-tasks/spring-runway-v1-640.webp 640w, /art/trainer-tasks/spring-runway-v1-1152.webp 1152w"
    sizes="(max-width: 660px) calc(100vw - 80px), 650px" width={1152} height={404} />;
}

function PlotAxes({ origin, xlabel, ylabel, bottom = 170 }) {
  const [x, y] = origin;
  return <>
    <Arrow from={[x, y]} to={[272, y]} />
    <Arrow from={[x, y]} to={[x, 27]} />
    <text x={x + 1} y="18">{ylabel}</text>
    <text x="275" y={bottom} textAnchor="end">{xlabel}</text>
  </>;
}

function Isobar() {
  return <Plate height={154} title="На графике давления от объёма стрелка идёт горизонтально слева направо.">
    <PlotAxes origin={[43, 118]} xlabel="V" ylabel="p" bottom={143} />
    <path d="M43 62H112V118 M230 62V118" stroke={soft} strokeDasharray="4 4" fill="none" />
    <Arrow from={[112, 62]} to={[230, 62]} color={amber} />
    <circle cx="112" cy="62" r="3.8" fill={amber} />
    <text x="112" y="141" textAnchor="middle">V₁</text>
    <text x="230" y="141" textAnchor="middle">V₂</text>
  </Plate>;
}

function Isochores({ solved = false }) {
  return <Plate height={176} title={solved
    ? "При одной температуре давление на первой изохоре втрое больше, чем на второй."
    : "Две прямые на графике давления от температуры. Коэффициент p/T у первой в три раза больше, чем у второй."}>
    <PlotAxes origin={[42, 139]} xlabel="T, К" ylabel="p" bottom={163} />
    {solved && <>
      <path d="M42 49H162V139 M42 109H162" stroke={soft} strokeWidth="1.6" strokeDasharray="4 4" fill="none" />
      <text x="34" y="55" textAnchor="end" fill={plum}>3p*</text>
      <text x="34" y="115" textAnchor="end" fill={teal}>p*</text>
      <text x="162" y="163" textAnchor="middle">T*</text>
    </>}
    <path d="M42 139L182 34" stroke={plum} strokeWidth="2.6" fill="none" />
    <path d="M42 139L246 88" stroke={teal} strokeWidth="2.6" fill="none" />
    <text x="197" y="38" fill={plum}>1</text>
    <text x="256" y="91" fill={teal}>2</text>
    {solved && <>
      <circle cx="162" cy="49" r="3.8" fill={plum} />
      <circle cx="162" cy="109" r="3.8" fill={teal} />
    </>}
  </Plate>;
}

function TrainerGasWork({ points, solved }) {
  return <GasWorkPlot points={points} showArea={solved} />;
}

function BranchCircuit({ disabledBranch = false, solved = false }) {
  return <Plate height={174} title={disabledBranch
    ? "Верхняя ветвь разомкнута. Нижняя ветвь по-прежнему подключена к обоим выводам источника."
    : "Две ветви с резисторами соединяют одни и те же два вывода источника напряжения."}>
    <g fill="none" stroke={plum} strokeWidth="2" strokeLinejoin="round">
      <path d="M119 148H21V35H101M181 35H267V148H169 M21 92H112 M176 92H267" />
      <rect x="112" y="82" width="64" height="20" rx="3" />
      <path d="M119 148H139m0-16v32m10-25v18m0-9h20" />
    </g>
    <g fill="none" stroke={disabledBranch ? soft : plum} strokeWidth="2" strokeLinejoin="round">
      <rect x="137" y="25" width="44" height="20" rx="3" />
      <path d="M122 35H137" />
      <path d={disabledBranch ? "M101 35L119 22" : "M101 35H122"} stroke={plum} />
    </g>
    {[21, 267].map(x => <circle key={x} cx={x} cy="92" r="4" fill={plum} />)}
    {[101, 122].map(x => <circle key={x} cx={x} cy="35" r="3" fill={plum} />)}
    {solved && <>
      <text x="37" y="115" textAnchor="middle" fill={plum}>А</text>
      <text x="251" y="115" textAnchor="middle" fill={plum}>Б</text>
      {disabledBranch ? <text x="218" y="25" fill={plum}>0 А</text>
        : <Arrow from={[192, 35]} to={[249, 35]} color={amber} />}
      <Arrow from={[192, 92]} to={[249, 92]} color={teal} />
    </>}
  </Plate>;
}

function BranchComparison() {
  const [state, setState] = useState("open");
  const open = state === "open";
  return <>
    <DiagramControls label="Положение выключателя" value={state} onChange={setState}
      options={[["open", "Верхняя разомкнута"], ["closed", "Обе замкнуты"]]} />
    <BranchCircuit solved disabledBranch={open} />
    <figcaption aria-live="polite">
      {open ? "Напряжение между А и Б осталось прежним. В нижней ветви ток сохранился, в верхней стал нулевым." : "Обе ветви соединяют узлы А и Б. Общий ток складывается из токов ветвей."}
    </figcaption>
  </>;
}

function MeterCircuit() {
  const height = trainerPlateHeights.MeterCircuit;
  return <Plate height={height} title="Слева последовательный резистор 3 Ом. Справа между одними и теми же узлами резисторы 3 Ом и 6 Ом и вольтметр. Источник 20 В подключён ко всей цепи.">
    <g fill="none" stroke="#26364f" strokeWidth="1.6" strokeLinejoin="miter">
      <path d="M30 72H46 M106 72H122 M30 72V182H138 M148 182H262V40H228" />
      <path d="M122 72V40H162 M122 72V104H162 M228 104H262 M122 72V150H175 M209 150H262" />
    </g>
    <g fill="#fffdf9" stroke="#26364f" strokeWidth="1.4">
      <rect x="46" y="61" width="60" height="22" />
      <rect x="162" y="29" width="66" height="22" />
      <rect x="162" y="93" width="66" height="22" />
      <circle cx="192" cy="150" r="17" />
    </g>
    <path d="M138 167V197" stroke="#26364f" strokeWidth="1.6" />
    <path d="M148 175V189" stroke="#26364f" strokeWidth="3.4" />
    <g fill="#26364f">
      <circle cx="122" cy="72" r="3" />
      <circle cx="262" cy="104" r="3" />
      <circle cx="262" cy="150" r="3" />
    </g>
    <g fill="#26364f" textAnchor="middle">
      <text x="76" y="78">3 Ом</text>
      <text x="195" y="46">3 Ом</text>
      <text x="195" y="110">6 Ом</text>
      <text x="144" y="213">20 В</text>
      <text x="192" y="156">V</text>
    </g>
  </Plate>;
}

function ResistorLine() {
  const origin = [65, 132];
  const point = [209, 57];
  const endX = 253;
  const endY = origin[1] - (origin[1] - point[1]) * (endX - origin[0]) / (point[0] - origin[0]);
  return <Plate height={trainerPlateHeights.ResistorLine} title="Ток от напряжения. Прямая проходит через ноль и точку 6 вольт, 0,30 ампера.">
    <PlotAxes origin={origin} xlabel="U, В" ylabel="I, А" bottom={160} />
    <path d={`M${origin[0]} ${point[1]}H${point[0]}V${origin[1]}`} stroke={soft} strokeDasharray="4 4" strokeWidth="1.6" fill="none" />
    <path d={`M${origin[0]} ${origin[1]}L${endX} ${endY}`} stroke={teal} strokeWidth="2.6" fill="none" />
    <circle cx={point[0]} cy={point[1]} r="4.5" fill={teal} />
    <text x={origin[0] - 10} y={point[1] + 6} textAnchor="end">0,30</text>
    <text x={origin[0] - 10} y="155" textAnchor="end">0</text>
    <text x={point[0]} y="155" textAnchor="middle">6</text>
  </Plate>;
}

function MidpointContributions() {
  return <>
    <Plate height={137} title="Равные по модулю заряды находятся на одинаковом расстоянии от средней точки. Поле каждого направлено от плюса к минусу.">
      <path d="M44 45H244 M144 51V116" stroke={soft} strokeDasharray="4 4" fill="none" />
      <circle cx="44" cy="45" r="17" fill="#f8dcae" stroke={amber} />
      <circle cx="244" cy="45" r="17" fill="#d8cdc1" stroke={plum} />
      <circle cx="144" cy="45" r="4.5" fill={plum} />
      <text x="44" y="52" textAnchor="middle" fill={amber}>+Q</text>
      <text x="244" y="52" textAnchor="middle" fill={plum}>−Q</text>
      <text x="94" y="27" textAnchor="middle">r</text>
      <text x="194" y="27" textAnchor="middle">r</text>
      <Arrow from={[144, 77]} to={[209, 77]} color={amber} />
      <Arrow from={[144, 110]} to={[209, 110]} color={plum} />
      <text x="132" y="83" textAnchor="end" fill={amber}>От +Q</text>
      <text x="132" y="116" textAnchor="end" fill={plum}>От −Q</text>
    </Plate>
    <dl className="trainer-midpoint-sum">
      <div><dt>Потенциал</dt><dd><Equation tex={"+\\frac{kQ}{r}-\\frac{kQ}{r}=0"} label="Сумма потенциалов" /></dd></div>
      <div><dt>Поле</dt><dd>Обе стрелки вправо</dd></div>
    </dl>
  </>;
}

function LorentzDirections() {
  const [particle, setParticle] = useState("proton");
  const proton = particle === "proton";
  return <>
    <DiagramControls label="Частица в магнитном поле" value={particle} onChange={setParticle}
      options={[["proton", "Протон"], ["electron", "Электрон"]]} />
    <Plate height={144} title={`Поле направлено вглубь листа. Скорость вправо, сила ${proton ? "вверх" : "вниз"}.`}>
      {[13, 65, 117, 169, 221, 273].flatMap(x => [31, 58, 94, 121].map(y => (
        <path key={`${x}-${y}`} d={`M${x - 4} ${y - 4}l8 8m0-8l-8 8`} stroke={soft} strokeWidth="1.5" />
      )))}
      <Arrow from={[143, 75]} to={[238, 75]} color={teal} />
      <Arrow from={[143, 75]} to={[143, proton ? 17 : 135]} color={amber} />
      <circle cx="143" cy="75" r="12" fill={plum} />
      <path d={proton ? "M138 75h10m-5-5v10" : "M138 75h10"} stroke="#fffaf8" strokeWidth="1.8" strokeLinecap="round" />
      <text x="239" y="65" fill={teal}>v</text>
      <text x="151" y={proton ? 20 : 135} fill={amber}>F</text>
    </Plate>
    <figcaption aria-live="polite">{proton ? "Положительный заряд отклоняется вверх." : "При той же скорости отрицательный заряд отклоняется вниз."}</figcaption>
  </>;
}

function MovingRail() {
  return <Plate height={trainerPlateHeights.MovingRail} title="Вертикальная перемычка длиной 0,5 метра скользит вправо по горизонтальным рельсам. Магнитное поле перпендикулярно рисунку.">
    {[70, 107, 144, 181, 218, 255].flatMap(x => (x < 164 ? [46, 80, 126] : [46, 126]).map(y => (
      <path key={`${x}-${y}`} d={`M${x - 4} ${y - 4}l8 8m0-8l-8 8`} stroke={soft} strokeWidth="1.5" />
    )))}
    <path d="M28 65V26H265 M28 109V146H265" stroke={plum} strokeWidth="3" strokeLinecap="round" fill="none" />
    <Prop name="resistor" x={28} y={87} width={44} rotate={90} />
    <path d="M164 26V146" stroke={amber} strokeWidth="5" strokeLinecap="round" />
    <circle cx="164" cy="26" r="5.5" fill={amber} />
    <circle cx="164" cy="146" r="5.5" fill={amber} />
    <Arrow from={[173, 86]} to={[243, 86]} color={teal} />
    <text x="242" y="74" textAnchor="end" fill={teal}>10 м/с</text>
    <text x="154" y="109" textAnchor="end" fill={amber}>0,5 м</text>
    <text x="51" y="163">B = 0,4 Тл</text>
  </Plate>;
}

function GlassPath({ solved = false }) {
  const normal = [191, 119];
  const entry = [114.5, 17];
  const exit = [191, 119];
  return <Plate height={171} title={solved ? "Толщина пластины 12 сантиметров — прилежащий катет, путь луча 15 сантиметров — гипотенуза." : "Луч внутри пластины идёт под углом бета к нормали. Толщина пластины 12 сантиметров."}>
    <rect x="25" y="17" width="238" height="102" rx="2" fill="#e0eeeb" stroke={teal} />
    {solved && <path d={`M${entry[0]} 17V119H${normal[0]}Z`} fill="#f6d799" />}
    <path d={`M${entry[0]} 9V133 M${entry[0] + 11} 119v-11h-11`} stroke={teal} strokeDasharray="4 4" fill="none" />
    <Arrow from={entry} to={exit} color={amber} />
    <path d="M41 17v102 M35 17h12 M35 119h12" stroke={teal} strokeWidth="1.5" />
    <text x="52" y="73" fill={teal}>12 см</text>
    <text x="121" y="54">β</text>
    <text x="249" y="64" textAnchor="end" fill={amber}>{solved ? "15 см" : "путь луча"}</text>
    <text x="110" y="152" textAnchor="end">нормаль</text>
  </Plate>;
}

function ShadowRays({ solved = false }) {
  return <Plate height={185} title={solved
    ? "Из подобия треугольников тень втрое выше пластинки. Её высота 60 сантиметров."
    : "Лампа, пластинка и экран на одной оси. До пластинки 1 метр, от неё до экрана ещё 2 метра."}>
    <path d="M98 58L250 24V126L98 92Z" fill="#e0cee7" />
    <path d="M22 75L250 24 M22 75L250 126" stroke={amber} strokeWidth="1.6" />
    <path d="M22 75H94 M22 104V144 M98 98V144 M250 136V144" stroke={soft} strokeDasharray="3 4" />
    <OpticalLamp x={22} y={75} height={38} />
    <path d="M98 58V92 M250 24V126" stroke={ink} strokeWidth="4" strokeLinecap="round" />
    <path d="M250 14V22 M250 128V136" stroke={soft} strokeWidth="4" strokeLinecap="round" />
    <path d="M106 58h8m-4 0v34m-4 0h8 M232 24h8m-4 0v102m-4 0h8" stroke={plum} strokeWidth="1.4" fill="none" />
    <text x="116" y="81">20 см</text>
    <text x="230" y="81" textAnchor="end">{solved ? "60 см" : "Тень"}</text>
    <LengthMark start={22} end={98} y={153} label="1 м" />
    <LengthMark start={98} end={250} y={153} label="2 м" />
  </Plate>;
}

function MirrorTurn() {
  const contact = [135, 132];
  const pointAt = (radius, angle) => {
    const radians = angle * Math.PI / 180;
    return [contact[0] + radius * Math.sin(radians), contact[1] - radius * Math.cos(radians)];
  };
  const [normalX, normalY] = pointAt(80, 5);
  const [turnX, turnY] = pointAt(108, 55);
  return <Plate height={162} title="Падающий луч остаётся на месте. Нормаль поворачивается на 10 градусов, отражённый луч на 20.">
    <path d="M47 132H223" stroke={soft} strokeDasharray="4 4" strokeWidth="2" />
    <path d="M47 132H223" stroke={plum} strokeWidth="3" strokeLinecap="round" transform="rotate(10 135 132)" />
    <path d={`M${contact.join(" ")}L${pointAt(66, 0).join(" ")}`} stroke={soft} strokeDasharray="3 4" fill="none" />
    <path d={`M${contact.join(" ")}L${pointAt(66, 10).join(" ")}`} stroke={plum} strokeDasharray="3 4" fill="none" />
    <Arrow from={pointAt(99, -45)} to={contact} color={amber} />
    <Arrow from={contact} to={pointAt(95, 45)} color={soft} dash="4 4" />
    <Arrow from={contact} to={pointAt(95, 65)} color={teal} />
    <path d={`M${pointAt(54, 0).join(" ")}A54 54 0 0 1 ${pointAt(54, 10).join(" ")}`} stroke={plum} strokeWidth="1.7" fill="none" />
    <path d={`M${pointAt(83, 45).join(" ")}A83 83 0 0 1 ${pointAt(83, 65).join(" ")}`} stroke={teal} strokeWidth="1.7" fill="none" />
    <text x={normalX} y={normalY} textAnchor="middle" fill={plum}>10°</text>
    <text x={turnX} y={turnY} textAnchor="middle" fill={teal}>20°</text>
  </Plate>;
}

function RealMirrorGap() {
  const axis = 72, pole = 258, object = 186, image = 42, focal = 204, height = 18;
  const objectTip = [object, axis-height];
  const imageTip = [image, axis+height*3];
  return <Plate height={190} title="Зеркало справа. Предмет расположен в 40 сантиметрах перед ним, перевёрнутое изображение в 120. Между ними 80 сантиметров.">
    <path d={`M15 ${axis}H${pole}`} stroke={soft} strokeWidth="1.4" strokeDasharray="4 4" />
    <OpticalInstrument kind="concave-mirror" x={pole} y={axis} aperture={89} hitOffset={-height} />
    <Arrow from={objectTip} to={[pole,objectTip[1]]} color={amber} />
    <Arrow from={objectTip} to={[pole,axis]} color={amber} />
    <Arrow from={[pole,objectTip[1]]} to={imageTip} color={teal} />
    <Arrow from={[pole,axis]} to={imageTip} color={teal} />
    <path d={`M${object} ${axis}V${objectTip[1]} M${image} ${axis}V${imageTip[1]}`} stroke={plum} strokeWidth="3.5" strokeLinecap="round" />
    <path d={`M${object} ${axis+5}V148 M${image} ${imageTip[1]+5}V148`} stroke={soft} strokeDasharray="3 4" fill="none" />
    <circle cx={focal} cy={axis} r="3.3" fill={ink} />
    <text x={focal} y={axis+35} textAnchor="middle">F</text>
    <text x="12" y="33">b = 120 см</text>
    <text x={object} y="33" textAnchor="middle">a = 40 см</text>
    <LengthMark start={image} end={object} y={155} label="80 см" />
  </Plate>;
}

// В двух задачах линза даёт прямое мнимое изображение. Сплошными оставляем только реальные лучи.
function VirtualRays({ lens, axis, distance, focal, height, aperture }) {
  const { b, magnification } = lensState(focal, distance);
  const object = lens - distance, image = lens + b, right = 306;
  const tip = axis - height, imageTip = axis - magnification * height;
  const parallel = [lens, tip], source = [object, tip];
  return <g>
    <path className={`${stroke.hair} ${stroke.dash}`} stroke={palette.guide} d={`M12 ${axis}H${right}`} />
    <Prop name="convex-lens" x={lens} y={axis} height={aperture} />
    <path className={`${stroke.line} ${stroke.dash}`} stroke={palette.ray} d={`M${image} ${imageTip}L${lens} ${tip}`} />
    <path className={`${stroke.line} ${stroke.dash}`} stroke={palette.rayAlt} d={`M${image} ${imageTip}L${object} ${tip}`} />
    <StudyArrow kind="ray" from={source} to={parallel} />
    <StudyArrow kind="ray" from={parallel} to={[right, tip + (right - lens) * height / focal]} />
    <StudyArrow kind="ray" color={palette.rayAlt} from={source} to={[right, axis + (right - lens) * height / distance]} />
    <StudyArrow from={[image, axis]} to={[image, imageTip]} dashed />
    <StudyArrow from={[object, axis]} to={source} />
  </g>;
}

function VirtualImage() {
  const lens = 224, axis = 118, focal = 66, distance = 44;
  const object = lens - distance;
  return <StudyFigure sheet="standard" tone="mint" title="Мнимое изображение в собирающей линзе"
    desc="Предмет находится между фокусом и линзой. Продолжения двух лучей пересекаются слева от предмета, давая прямое увеличенное изображение.">
    <VirtualRays lens={lens} axis={axis} distance={distance} focal={focal} height={20} aperture={116} />
    {[lens - focal, lens + focal].map(x => <circle key={x} cx={x} cy={axis} r="2.6" fill={palette.ink} />)}
    <Label x={lens - focal} y={axis + 32} anchor="middle" text="$F$" />
    <Label x={lens + focal} y={axis - 23} anchor="middle" text="$F$" />
    <Label x={12} y={29} text="Изображение" />
    <path className={`${stroke.hair} ${stroke.dot}`} stroke={palette.guide} d={`M${object} ${axis+8}V173`} />
    <Label x={object} y={201} anchor="middle" text="Предмет" />
  </StudyFigure>;
}

function ReadingLens({ objectDistance, nearPoint }) {
  const lens = 236, image = 28, axis = 90;
  const scale = (lens - image) / nearPoint;
  const distance = objectDistance * scale;
  const object = lens - distance;
  const focal = 1 / (1 / objectDistance - 1 / nearPoint) * scale;
  const height = Math.min(16, 49 * objectDistance / nearPoint);
  return <StudyFigure sheet="standard" tone="sand" title="Линза для чтения"
    desc={`Книга в ${objectDistance} сантиметрах от очков. Продолжения лучей пересекаются в ближней точке в ${nearPoint} сантиметрах от очков.`}>
    <VirtualRays lens={lens} axis={axis} distance={distance} focal={focal} height={height} aperture={82} />
    <Label x={8} y={25} text="Ближняя точка" />
    <Label x={object} y={121} anchor="middle" text="Книга" />
    <Label x={lens} y={25} anchor="middle" text="Линза" />
    <Dimension from={[object, 172]} to={[lens, 172]} label={`${objectDistance} см`} />
    <Dimension from={[image, 206]} to={[lens, 206]} label={`${nearPoint} см`} />
  </StudyFigure>;
}

function LensScreenLengths({ total, magnification }) {
  const objectDistance = total / (1 + magnification);
  const screenDistance = total - objectDistance;
  const focal = objectDistance * screenDistance / total;
  const object = 27, screen = 293, axis = 75;
  const scale = (screen - object) / total;
  const lens = object + objectDistance * scale;
  const focus = lens + focal * scale;
  const objectHeight = Math.min(19, 55 / magnification);
  const source = [object, axis - objectHeight];
  const image = [screen, axis + objectHeight * magnification];
  return <StudyFigure sheet="standard" tone="mint" title="Линза между предметом и экраном"
    desc={`От предмета до линзы ${objectDistance} сантиметров, от линзы до экрана ${screenDistance} сантиметров. Сумма равна ${total} сантиметрам. На экране перевёрнутая стрелка.`}>
    <path className={`${stroke.hair} ${stroke.dash}`} stroke={palette.guide} d={`M12 ${axis}H307`} />
    <Prop name="convex-lens" x={lens} y={axis} height={108} />
    <Prop name="projection-stand" x={screen + 1} y={161} height={146} anchor="bottom" />
    <StudyArrow kind="ray" color={palette.rayAlt} from={source} to={image} />
    <StudyArrow kind="ray" from={source} to={[lens, source[1]]} />
    <StudyArrow kind="ray" from={[lens, source[1]]} to={image} />
    <StudyArrow from={[object, axis]} to={source} />
    <StudyArrow from={[screen, axis]} to={image} />
    <circle cx={focus} cy={axis} r="2.6" fill={palette.ink} />
    <Label x={focus + 4} y={axis - 22} text="$F$" />
    <Dimension from={[object, 172]} to={[lens, 172]} label={`${objectDistance} см`} />
    <Dimension from={[lens, 172]} to={[screen, 172]} label={`${screenDistance} см`} />
    <Dimension from={[object, 206]} to={[screen, 206]} label={`${total} см`} />
  </StudyFigure>;
}

function SlitFirstMinima({ halfBand }) {
  const middle = 144, span = 70, baseline = 60;
  const left = middle - span, right = middle + span;
  return <Plate height={147} title={`Первый минимум слева от нуля на ${halfBand} миллиметра, справа столько же. Ширина центральной полосы ${2 * halfBand} миллиметров.`}>
    <path d={`M${left} 34H${right}V${baseline}H${left}Z`} fill="#d9e4c8" />
    <path d={`M26 ${baseline}H262`} stroke={soft} strokeWidth="1.7" />
    <text x={middle} y="25" textAnchor="middle">Центральная полоса</text>
    {[-1, 0, 1].map(sign => {
      const x = middle + sign * span;
      const label = sign < 0 ? "−" + halfBand : sign > 0 ? "+" + halfBand : "0";
      return <g key={sign}>
        <path d={`M${x} 33V64`} stroke={sign ? teal : soft} strokeWidth={sign ? 2 : 1.2} />
        <text x={x} y="84" textAnchor="middle">{label}</text>
      </g>;
    })}
    <text x="262" y="84" textAnchor="end" fill={teal}>мм</text>
    <LengthMark start={left} end={right} y={109} label={`${2 * halfBand} мм`} color={teal} />
  </Plate>;
}

function PhotonTransitions() {
  const [path, setPath] = useState("direct");
  const direct = path === "direct";
  return <>
    <DiagramControls label="Путь атома с верхнего уровня" value={path} onChange={setPath}
      options={[["direct", "Напрямую"], ["cascade", "Через E₂"]]} />
    <Plate height={155} title={direct ? "Прямой переход с E₃ на E₁." : "Два перехода: с E₃ на E₂ и с E₂ на E₁."}>
      {[26, 85, 132].map((y, i) => <g key={y}>
        <path d={`M54 ${y}H258`} stroke={soft} strokeWidth="1.5" />
        <text x="39" y={y + 5} textAnchor="end">{["E₃", "E₂", "E₁"][i]}</text>
      </g>)}
      {direct ? <Arrow from={[106, 26]} to={[106, 132]} color={amber} />
        : <><Arrow from={[171, 26]} to={[171, 85]} color={teal} />
          <Arrow from={[224, 85]} to={[224, 132]} color={plum} /></>}
    </Plate>
    <figcaption aria-live="polite">{direct ? "Один скачок даёт фотон с энергией E₃ − E₁." : "Два скачка дают два фотона. Их энергии E₃ − E₂ и E₂ − E₁."}</figcaption>
  </>;
}

function DeuteronMassSubtraction({ proton, neutron, deuteron }) {
  const freeMass = proton + neutron;
  const difference = freeMass - deuteron;
  const formatMass = value => value.toLocaleString("ru", { minimumFractionDigits:3, maximumFractionDigits:3 });
  return <div className="trainer-deuteron">
    <p>Массы, МэВ/c²</p>
    <dl>
      <div><dt>Свободные нуклоны</dt><dd>{formatMass(freeMass)}</dd></div>
      <div><dt>Ядро дейтерия</dt><dd>− {formatMass(deuteron)}</dd></div>
      <div className="trainer-deuteron-difference"><dt>Дефект массы</dt><dd>{formatMass(difference)}</dd></div>
    </dl>
    <p className="trainer-deuteron-conversion">
      <span>× 1000</span>
      <strong>{Math.round(difference * 1000)} кэВ/c²</strong>
    </p>
  </div>;
}

function FissionWork({ count, energyMeV, joulesPerMeV, usefulFraction }) {
  const released = count * energyMeV * joulesPerMeV / 1000;
  const useful = released * usefulFraction;
  const kJ = value => `${value.toLocaleString("ru", { maximumFractionDigits:2 })} кДж`;
  return <div className="trainer-fission-work">
    <p>Выделилось <strong>{kJ(released)}</strong></p>
    <div className="trainer-fission-share" aria-hidden="true"><span style={{ width: `${100 * usefulFraction}%` }} /></div>
    <dl>
      <div><dt>Полезная работа ({100 * usefulFraction}%)</dt><dd>{kJ(useful)}</dd></div>
      <div><dt>Остальная энергия</dt><dd>{kJ(released - useful)}</dd></div>
    </dl>
  </div>;
}

function HorizontalDrop({ speed, range, gravity }) {
  const seconds = range / speed;
  const height = gravity * seconds ** 2 / 2;
  const origin = [48, 25], ground = [253, 144];
  const x = portion => origin[0] + (ground[0] - origin[0]) * portion;
  const y = portion => origin[1] + (ground[1] - origin[1]) * portion ** 2;
  const amount = value => value.toLocaleString("ru", { maximumFractionDigits: 2 });
  return <div className="trainer-horizontal-drop">
    <Plate height={183} title={`Шар за ${amount(seconds)} с прошёл ${amount(range)} м вправо и опустился на ${amount(height)} м. Горизонталь и вертикаль показаны в разных масштабах.`}>
      <path className="trainer-drop-guides" d={`M48 25H253V153 M48 25V144H253`} />
      <path className="trainer-drop-curve" d={`M48 25Q${x(.5)} 25 253 144`} />
      {[0.25, 0.5, 0.75, 1].map(portion => <circle key={portion} className="trainer-drop-mark" cx={x(portion)} cy={y(portion)} r="4" />)}
      <LessonProp name="orange-ball" x={38} y={15} width={20} height={20} />
      <path className="trainer-drop-range" d="M48 155V169 M48 162H253 M253 155V169" />
      <path className="trainer-drop-height" d="M24 25H38 M31 25V144 M24 144H38" />
    </Plate>
    <p>Оба отсчёта за <strong>{amount(seconds)} с</strong></p>
    <dl>
      <div><dt>Вправо</dt><dd>{amount(range)} м</dd></div>
      <div><dt>Вниз</dt><dd>{amount(height)} м</dd></div>
    </dl>
  </div>;
}

function RotationAccelerationRatio({ frequencyFactor, radiusDivisor }) {
  const ratio = frequencyFactor ** 2 / radiusDivisor;
  const scale = Math.max(1, ratio);
  return <dl className="trainer-rotation-ratio" aria-label="Модуль ускорения до и после">
    <div style={{ "--acceleration-size": `${100 / scale}%` }}>
      <dt>До изменения</dt>
      <dd>a₁</dd>
    </div>
    <div style={{ "--acceleration-size": `${100 * ratio / scale}%` }}>
      <dt>После изменения</dt>
      <dd>{ratio.toLocaleString("ru")} a₁</dd>
    </div>
  </dl>;
}

function NuclearLedger() {
  return <table className="trainer-decay">
    <caption>Два баланса реакции</caption>
    <thead><tr><th scope="col">Число</th><th scope="col">Слева</th><th scope="col">У ³⁰P</th><th scope="col">У X</th></tr></thead>
    <tbody>
      <tr><th scope="row">A</th><td>27 + 4</td><td>30</td><td>1</td></tr>
      <tr><th scope="row">Z</th><td>13 + 2</td><td>15</td><td>0</td></tr>
    </tbody>
  </table>;
}

function OpposingCarts({ solved = false }) {
  const railY = 74, cartWidth = 86;
  const carts = [
    { x: 62, mass: 4, velocity: 3, color: "#a14f44", art: "red-cart" },
    { x: 226, mass: 2, velocity: -3, color: plum, art: "purple-cart" },
  ];
  return <>
    <p className="trainer-figure-frame">{solved ? "Импульсы до удара" : "Скорости до удара"}</p>
    <Plate height={92} title={solved
      ? "Импульс тележки 4 кг направлен вправо и вдвое больше по модулю, чем импульс тележки 2 кг влево."
      : "Тележка 4 кг едет вправо, тележка 2 кг едет ей навстречу. Скорости по модулю равны."}>
      <Ground from={[10, railY]} to={[278, railY]} color={soft} hatch={false} />
      {carts.map(({ x, mass, velocity, color, art }) => <g key={art} className="trainer-cart-vector">
        {/* Под колёсами обеих тележек остаётся 6 пикселей тени исходника. */}
        <Prop name={art} x={x} y={railY + 6 * cartWidth / plateArt[art][1]} width={cartWidth} anchor="bottom" />
        <Arrow from={[x, 20]} to={[x + velocity * (solved ? mass * 4 : 14), 20]} color={color} />
      </g>)}
    </Plate>
    <dl className="trainer-collision-values">
      {carts.map(({ mass, velocity, art }) => <div key={art}>
        <dt>{mass} кг</dt>
        <dd>
          {solved ? (velocity > 0 ? "+" : "−") + Math.abs(mass * velocity) : Math.abs(velocity)}
          <span>{solved ? "кг·м/с" : "м/с"}</span>
        </dd>
      </div>)}
    </dl>
  </>;
}

function AreaUnderVelocity({ graph }) {
  return <VtGraph graph={{ ...graph, fill_to: 4 }} theme="study" className="trainer-area-plot" compact />;
}

const figureComponents = {
  Dynamometer,
  CoordinateSlope,
  WalkRoute,
  TrainTrack,
  CoupledBlocks,
  FrictionForces,
  OpposingCarts,
  WorkProjection,
  SpringRunway,
  CrestIntervals,
  Isobar,
  Isochores,
  ResistorLine,
  BranchCircuit,
  MeterCircuit,
  MovingRail,
  GlassPath,
  ShadowRays,
  PathHintAxis,
  AreaUnderVelocity,
  EnergyTransfer,
  RodBalance,
  VesselColumns,
  PendulumLengths,
  SpringEnergyLedger,
  QuarterTurn,
  EchoPair,
  MidpointContributions,
  BranchComparison,
  LorentzDirections,
  MirrorTurn,
  RealMirrorGap,
  VirtualImage,
  PhotonTransitions,
  NuclearLedger,
  BoatVelocity,
  TrainOvertake,
  LensScreenLengths,
  ReadingLens,
  SlitFirstMinima,
  IonizationBudget,
  DeuteronMassSubtraction,
  DecayTimeline,
  FissionWork,
  SignedVelocityPlot,
  HorizontalDrop,
  RotationAccelerationRatio,
  GravityDistance,
  GravityPair,
  LiftForceComparison,
  FrictionLimit,
  WaveBoundary,
  StringHarmonics,
  GasReadings,
  GasStatePair,
  TrainerGasWork,
  ThermalOverflow,
  EnergyStageBars,
  ElectricForceBalance,
  FieldSumDiagram,
};

export const trainerFigureKinds = Object.keys(figureComponents);

export const TrainerFigure = memo(function TrainerFigure({ task, phase, figureId = task.id, fallbackToQuestion = false, hintOpen = false }) {
  const definition = trainerFigureDefinition(task, phase, figureId, fallbackToQuestion);
  if (!definition) return null;
  const { kind, caption, tone, props } = definition;
  const Figure = figureComponents[kind];
  return <figure className="trainer-task-figure" data-tone={tone} data-testid={`trainer-figure-${phase}`}>
    <Figure solved={phase === "solution"} graph={task.graph} hintOpen={hintOpen} {...props} />
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
});
