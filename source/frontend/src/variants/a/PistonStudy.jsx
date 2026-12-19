import { useId, useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Rich } from "@/components/shared/Tex";
import { fmt } from "@/lib/format";
import { Arrow, Figure, Label, Prop, palette, propSize, stroke } from "@/lessons/kit";
import { GasWorkPlot } from "./GasProcesses";

// Стекло, поршень и внутренняя полость кожуха образуют одну установку.
// У выреза на рисунке кожуха ширина 648 пикселей и глубина 365 пикселей.
const center = 149, floor = 239, start = 198, lift = 39;
const vessel = propSize("glass-vessel", { width: 208 });
const bore = vessel.width * 0.88, left = center - bore / 2;
const jacketScale = vessel.width / 648;
const gasTop = start - 4, depth = floor - 6 - gasTop + lift;

function Experiment({ children }) {
  const [stage, setStage] = useState("after");
  return <div className="piston-study" data-stage={stage} data-nodrag>
    <RadioGroup className="gas-work-options" aria-label="Момент опыта" value={stage} onValueChange={setStage}>
      <RadioGroupItem value="before">До опыта</RadioGroupItem>
      <RadioGroupItem value="after">После опыта</RadioGroupItem>
    </RadioGroup>
    {children(stage === "after")}
  </div>;
}

function Vessel({ rise, cool = false, opacity }) {
  const id = useId();
  const moving = { transform: `translateY(${-rise}px)` };
  return <>
    <defs>
      <linearGradient id={id + "-gas"} x2="0" y2="1">
        <stop stopColor={cool ? palette.paper : palette.warm} stopOpacity=".23" />
        <stop offset="1" stopColor={cool ? palette.cold : palette.hot} stopOpacity=".76" />
      </linearGradient>
      <clipPath id={id + "-bore"}>
        <rect x={left} y={floor - vessel.height} width={bore} height={vessel.height - 6} rx="6" />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id}-bore)`}>
      <rect className="piston-gas" style={{ ...moving, opacity }} x={left} y={gasTop} width={bore}
        height={depth} fill={`url(#${id}-gas)`} />
    </g>
    <g className="piston-head" style={moving}>
      <Prop name="brass-plunger" x={center} y={start} width={bore} anchor="bottom" />
    </g>
    <Prop name="glass-vessel" x={center} y={floor} width={vessel.width} anchor="bottom" />
  </>;
}

function CyclePiston({ point: [volume, pressure], points }) {
  const maxVolume = Math.max(...points.map(([v]) => v));
  const maxPV = Math.max(...points.map(([v, p]) => v * p));
  // При постоянном сечении глубина слоя газа пропорциональна объёму.
  const rise = lift - depth * (1 - volume / maxVolume);
  return <Figure sheet="square" title={`Газ под поршнем: ${fmt(volume)} л, ${fmt(pressure)} кПа.`}>
    <Vessel rise={rise} opacity={volume * pressure / maxPV} />
  </Figure>;
}

const descriptions = {
  heated: "Теплота поступает снизу. Газ поднимает поршень от высоты, отмеченной пунктиром.",
  fixed: "Границы газа остаются на местах. Теплота проходит снизу, поршень удерживают упоры.",
  insulated: "Границы теплоизолированы. Газ передвигает поршень вверх от отмеченного пунктиром исходного положения.",
  compression: "Поршень опускается. Работа внешней силы передаёт газу энергию, часть которой газ отдаёт стенкам с теплотой.",
  bath: "Газ поднимает поршень и получает теплоту от воды при постоянной температуре.",
};

function Gauge({ after }) {
  return <>
    <path d="M62 102V111H25V216H57" stroke={palette.force} className={stroke.bold} />
    <Prop name="pressure-gauge" x={62} y={5} width={82} anchor="top" />
    <g className="piston-needle" style={{ transformOrigin: "62px 46.4px", transform: `rotate(${after ? 57 : -62}deg)` }}>
      <path d="M62 51V17" className={stroke.bold} stroke={palette.acceleration} />
      <circle cx="62" cy="46.4" r="3.5" fill={palette.ink} />
    </g>
    <Label x={62} y={69} text="$p$" size="small" anchor="middle" halo={false} />
  </>;
}

function Cylinder({ mode, after, instrument }) {
  const insulated = mode === "insulated", fixed = mode === "fixed", compress = mode === "compression";
  const bath = mode === "bath";
  const rise = !fixed && (compress ? !after : after) ? lift : 0;
  const tank = bath && <Prop name="water-bath" x={center} y={250} width={312} anchor="bottom" />;
  return <Figure sheet="square" title={after ? descriptions[mode] : "До опыта. Газ под поршнем в исходном положении."}>
    <g transform={bath ? "translate(11 22)" : undefined}>
      {tank}
      <Vessel rise={rise} cool={insulated} opacity={bath ? .55 : undefined} />
      {bath && <g opacity=".36">{tank}</g>}
      {fixed && <path className={stroke.bold} stroke={palette.accent} d="M37 145H75V161 M261 145H223V161" />}
      {fixed && instrument && <Gauge after={after} />}
      {insulated && <Prop name="quilted-jacket" x={center} y={floor - 365 * jacketScale}
        width={850 * jacketScale} anchor="top" />}
      <g className="piston-transfer">
        {(fixed || mode === "heated") && <>
          <Prop name="spirit-lamp" x={center} y={313} height={70} anchor="bottom" />
          <Arrow from={[204, 281]} to={[204, 214]} color={palette.ray} label="$Q$" labelSide={-1} />
        </>}
        {compress && <>
          <Arrow from={[193, 42]} to={[193, 81]} color={palette.velocity} label={"$A_{\\text{внеш}}$"} />
          <Arrow from={[center, 214]} to={[center, 288]} color={palette.ray} label="$Q$" />
        </>}
        {bath && <Arrow from={[285, 226]} to={[202, 226]} color={palette.ray} label="$Q$" labelSide={-1} labelAt={.1} labelGap={6} />}
        {!fixed && !compress && <>
          <path className={stroke.line + " " + stroke.dash} stroke={palette.accent} d={`M${left} ${start}h${bore}`} />
          <Arrow from={[193, 81]} to={[193, 42]} color={palette.velocity} label="$A$" labelSide={-1} />
        </>}
      </g>
    </g>
  </Figure>;
}

export function GasEnergyBudget({ figure }) {
  const readings = [["Получено с теплотой", figure.heat], ["Работа газа", figure.work], ["Прирост внутренней энергии", figure.heat - figure.work]];
  return <Experiment>{after => <div className="gas-energy-budget">
    <Cylinder mode={figure.mode ?? "heated"} after={after} instrument />
    <dl className="gas-budget-values" aria-live="polite" aria-atomic="true">{readings.map(([label, value]) => <div key={label}>
      <dt>{label}</dt><dd>{after ? fmt(value) : 0} Дж</dd>
    </div>)}</dl>
  </div>}</Experiment>;
}

export function HeatOrCompression() {
  return <Experiment>{after => <div className="gas-boundary-compare">
    <div>
      <h3>Нагреть через стенку</h3>
      <Figure sheet="square" title={after ? "Теплота проходит через дно цилиндра к газу. Поршень неподвижен." : "Газ под неподвижным поршнем."}>
        <Vessel rise={lift} />
        <g className="piston-transfer">
          <Prop name="spirit-lamp" x={center} y={313} height={70} anchor="bottom" />
          <Arrow from={[204, 289]} to={[204, 199]} color={palette.ray} label="$Q$" labelSide={-1} labelAt={.18} />
        </g>
      </Figure>
    </div>
    <div>
      <h3>Сжать поршнем</h3>
      <Figure sheet="square" title={after ? "Поршень опустился и сжал газ. Энергию передала работа поршня." : "Газ до сжатия."}>
        <Vessel rise={after ? 0 : lift} />
        <g className="piston-transfer">
          <Arrow from={[206, 44]} to={[206, 108]} color={palette.velocity} />
        </g>
      </Figure>
    </div>
  </div>}</Experiment>;
}

export function ProcessBoundary() {
  return <Experiment>{after => <div className="gas-boundary-compare">
    <div>
      <h3>Поршень закрепили</h3>
      <Cylinder mode="fixed" after={after} />
      <p>Теплота входит. Объём прежний.</p>
      <p className="process-equations"><Rich text="$A=0$" /><Rich text={"$\\Delta U=Q$"} /></p>
    </div>
    <div>
      <h3>Цилиндр укутали</h3>
      <Cylinder mode="insulated" after={after} />
      <p>Газ поднимает поршень и остывает.</p>
      <p className="process-equations"><Rich text="$Q=0$" /><Rich text={"$\\Delta U=-A$"} /></p>
    </div>
  </div>}</Experiment>;
}

export function IsobaricEnergy({ figure: { pressure, change, heat } }) {
  const work = pressure * change;
  return <div className="isobaric-energy">
    <GasWorkPlot points={[[0, pressure], [change, pressure]]} showArea className="gas-law-chart"
      scale={{ deltaVolume: true, volumes: [change] }}
      description={`Давление ${pressure} кПа. Объём вырос на ${fmt(change)} л. Площадь под линией равна ${fmt(work)} Дж.`} />
    <div className="isobaric-split">
      <strong><Rich text="$Q$" /> = {heat} Дж</strong>
      <div style={{ gridTemplateColumns: `${heat - work}fr ${work}fr` }}>
        <span><Rich text={"$\\Delta U$"} /> = {fmt(heat - work)} Дж</span>
        <span><Rich text="$A$" /> = {fmt(work)} Дж</span>
      </div>
    </div>
  </div>;
}

export function KelvinScale({ figure: { hot, cold } }) {
  return <div className="kelvin-scale">
    <div><span>Нагреватель</span> <strong>{hot} К</strong></div>
    <div className="kelvin-bar" />
    <div><span>Холодильник</span> <strong>{cold} К</strong></div>
    <div className="kelvin-bar kelvin-cold" style={{ width: `${100 * cold / hot}%` }} />
    <div className="kelvin-ticks" aria-hidden="true"><span>0 К</span><span>{hot / 2} К</span><span>{hot} К</span></div>
    <div><span>Максимальный КПД</span> <strong>{fmt(100 * (hot - cold) / hot)} %</strong></div>
  </div>;
}

export function ThermalCycle({ figure }) {
  const [direction, setDirection] = useState("clockwise");
  const [corner, setCorner] = useState("0");
  const clockwise = direction === "clockwise";
  const points = clockwise ? figure.points : [...figure.points].reverse();
  const work = points.slice(1).reduce((total, [volume, pressure], index) => {
    const [previousVolume, previousPressure] = points[index];
    return total + (pressure + previousPressure) / 2 * (volume - previousVolume);
  }, 0);
  const workText = `${work > 0 ? "+" : ""}${fmt(work)} Дж`;
  const [volume, pressure] = points[0];
  return <div className="gas-work" data-nodrag>
    <RadioGroup className="gas-work-options" value={direction} onValueChange={value => {
      setDirection(value);
      setCorner("0");
    }} aria-label="Направление цикла">
      <RadioGroupItem value="clockwise">По часовой</RadioGroupItem>
      <RadioGroupItem value="counterclockwise">Против часовой</RadioGroupItem>
    </RadioGroup>
    <p className="gas-work-result" role="status">
      <span>Возврат к {volume} л и {pressure} кПа</span><strong>Работа за цикл <span>{workText}</span></strong>
    </p>
    <div className="gas-cycle-steps">
      <GasWorkPlot points={points} showArea className="gas-law-chart" selected={Number(corner)} />
      <div className="gas-cycle-instrument">
        <CyclePiston point={points[corner]} points={points} />
        <div>
          <strong role="status">{fmt(points[corner][0])} л · {fmt(points[corner][1])} кПа</strong>
          <RadioGroup className="gas-work-options" value={corner} onValueChange={setCorner} aria-label="Вершина цикла">
            {points.slice(0, -1).map(([v, p], index) => <RadioGroupItem key={index} value={String(index)}
              aria-label={`Вершина ${index + 1}, ${v} л, ${p} кПа`}>{index + 1}</RadioGroupItem>)}
          </RadioGroup>
        </div>
      </div>
    </div>
  </div>;
}
