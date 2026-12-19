import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Rich } from "@/components/shared/Tex";
import { Arrow as KitArrow, Figure, Ground, Label, Prop, palette, stroke } from "@/lessons/kit";
import PhotonCount from "./PhotonCount";
import { circuitState, lensState, photoPlanck, photoWorkFunctions } from "@/lib/studyModels";
import { useStudyValue } from "@/lib/useStudyValue";
import { LessonArtwork, LessonProp } from "./LessonArt";
import { CoolingJar, DewPoint } from "./HumidityStudies";
import { HeatingStages, MassComparison, Melting, HeatCapacity, IceBalance } from "./PhaseStudies";
import { PhysicsArrow as Arrow } from "./PhysicsArrow";
import { ElectricForceBalance, FieldSumDiagram, fieldComponents } from "./ElectricStudies";
import { SignedVelocityPlot } from "./SignedVelocityPlot";
import MirrorPlate from "./MirrorPlate";
import EyeCorrection from "./EyeCorrection";
import LightClock, { ParticleEnergy } from "./LightClock";
import PhotoEmission from "./PhotoEmission";
import ScatteringBench from "./ScatteringBench";
import { HydrogenIsotopes, MassDifference } from "./NucleusStudy";
import { HalfLife, HalfLifeSteps } from "./HalfLifeStudy";
import { InterferencePhase, SlitWidth } from "./WaveOptics";
import { OpticalInstrument, OpticalLamp } from "./OpticalSpecimen";
import { AccommodationScene, CollisionBench, InductorTrace } from "./LessonWorkbenches";
import { DecayProducts, HarmonicTrack, NuclearBalance, ReactionEnergyChange, ReactionLedger } from "./LessonExperiments";
import { TossHeight, BallPass, BallAngle } from "./BallFlight";
import { DropComparison } from "./DropComparison";
import { StopTimeline, ReturnRide, PositionSlope } from "./SpeedGraphs";
import { AccelerationArea, BrakingDistances, PlatformDeparture, TrainDistance } from "./AccelerationStudies";
import { RiverCrossing } from "./RiverCrossing";
import { PlatformWalk } from "./PlatformWalk";
import { BicycleGapScene, RunnerPositionGraph, TrainFrameScene } from "./RelativeMotionScenes";
import { WaterReadings, CatDisplacement, TangentRelease, RadioDelay, TrainSpeeds, MuonPath } from "./ObservationStudies";
import { CupScale, ProjectionAxis, RightTriangle, RoundingScale, TrialReadings, UnitCube } from "./MeasurementStudies";
import { Observation } from "./Observation";
import { RollerBlind } from "./RollerBlind";
import { ImpactPulse, PendulumImpact } from "./MomentumStudies";
import { OrbitComparison, PowerLifts, RefractionFronts, VaporBalance } from "./LessonDemonstrations";
import { CircuitBench, CircuitBranchSwitch, CircuitViews } from "./CircuitBench";
import { CircularMotionStudy, RecordPaths, RotationArc, VelocityTurn } from "./CircularMotionStudy";
import { GravityDistance, GravityPair } from "./GravityScenes";
import { CartRun, CubeInertia, BrakingTrain, SteelSections, PushAndCoast } from "./NewtonExperiments";
import { CoupledBlocks, BookForces, CrateForces } from "./ForcesStudy";
import { LcPeriods, LcDamping, LcResonance } from "./CircuitGraphs";
import { LcGenerator, LcTransformer, LcPowerLine } from "./CircuitStudies";
import { ElevatorScale, FallingSupport, LiftForceComparison } from "./LiftScenes";
import { BendingStrip, FrictionRamp, RopeTrial, SpringMarks, StaticFriction, TyreMark } from "./ElasticityAndFriction";
import { BalanceMobile } from "./BalanceMobile";
import { LeverReading, MomentLever, MovingPulley, Spanner } from "./MomentLever";
import { FloatingBlock, FloatingFraction, HydraulicLift, PoolPressure, Vessels, Water } from "./FluidScenes";
import { EnergyExchangePlot, OscillationBudget, PendulumStudy, SwingResponse } from "./OscillationStudies";
import { CrestIntervals, Echo, SoundDensity, StandingString, WavePulse } from "./WaveStudies";
import { GasMixing, GasMolecules, GasReadings, WallCollision, WallPressureTrial } from "./GasStudies";
import { EngineHeatFlow, GasCoordinates, GasStateInstrument, GasWork, GasWorkRamp } from "./GasProcesses";
import { GasEnergyBudget, HeatOrCompression, IsobaricEnergy, KelvinScale, ProcessBoundary, ThermalCycle } from "./PistonStudy";
import { ExpansionPlate, RailJoint, ThermalGasComparison, ThermalOverflow, ThermometerTrial } from "./ThermalStudies";
import { useExperimentObservations } from "./useLessonTrial";
import "./lesson-workbenches.css";
import "./lesson-experiments.css";
import "./lesson-motion-scenes.css";
import "./lesson-demonstrations.css";
import "./study-figures.css";

const ink = "var(--resume-ink)";
const plum = "#77519a";
const ochre = "#9a5f22";
const teal = "#356e70";
const muted = "#8b7695";

function Diagram({ title, children, viewBox = "0 0 360 216" }) {
  return <svg viewBox={viewBox} role="img" aria-label={title} className="lesson-figure-svg">
    {children}
  </svg>;
}

function Meeting() {
  return <RunnerPositionGraph />;
}

function SignedArea() {
  const x = t => 50 + t * 47, y = v => 116 - v * 33;
  return <Diagram title="От 0 до 3 секунд скорость плюс 2 метра в секунду, затем до 5 секунд минус 1 метр в секунду. Площади равны плюс 6 и минус 2 метра.">
    <rect x={x(0)} y={y(2)} width={x(3) - x(0)} height={y(0) - y(2)} rx="4" fill="#e1d2f0" />
    <rect x={x(3)} y={y(0)} width={x(5) - x(3)} height={y(-1) - y(0)} rx="4" fill="#f4dfcb" />
    <Arrow from={[x(0), y(0)]} to={[324, y(0)]} color={muted} />
    <Arrow from={[x(0), 167]} to={[x(0), 33]} color={muted} />
    <path d={`M ${x(0)} ${y(2)} H ${x(3)} M ${x(3)} ${y(-1)} H ${x(5)}`} fill="none" stroke={plum} strokeWidth="3" />
    <path d={`M ${x(3)} ${y(2)} V ${y(-1)} M ${x(5)} ${y(0)} V ${y(-1)}`} fill="none" stroke={muted} strokeDasharray="4 5" />
    <text x="36" y="22">vₓ, м/с</text>
    <text x="328" y="138">t, с</text>
    <text x="36" y={y(2) + 4} textAnchor="end">2</text>
    <text x="36" y={y(-1) + 4} textAnchor="end">−1</text>
    <text x="37" y={y(0) + 5} textAnchor="end">0</text>
    <text x={x(3)} y="180" textAnchor="middle">3</text>
    <text x={x(5)} y="180" textAnchor="middle">5</text>
    <text x="118" y="89" fill={plum}>+6 м</text>
    <text x="210" y="139" fill={ochre}>−2 м</text>
  </Diagram>;
}

const ReversalArea = ({ figure }) => <SignedVelocityPlot {...figure.study} />;

function CatchUp() {
  return <RunnerPositionGraph pursuit />;
}

function TravelTimes() {
  return <div className="lesson-travel-times">
    <div><span>Первые 1200 м</span><span>300 с</span></div>
    <span className="lesson-travel-track" aria-hidden="true"><span /></span>
    <div><span>Следующие 1200 м</span><span>200 с</span></div>
    <span className="lesson-travel-track" aria-hidden="true"><span /></span>
  </div>;
}

function HorizontalThrow() {
  const scale = 3.6;
  const x = t => 61 + scale * 8 * t;
  const y = t => 37 + scale * 5 * t ** 2;
  const ground = y(3);
  return <div className="throw-profile">
    <Diagram title="Положения шара через 0, 1, 2 и 3 секунды. За каждую секунду он пролетает 8 метров вправо и опускается соответственно на 5, 15 и 25 метров. Масштаб одинаков по обеим осям." viewBox="0 0 221 239">
      <path className="throw-dimension" d={`M34 37v${ground - 37} M29 37h10 M29 ${ground}h10`} />
      <text x="25" y="119" transform="rotate(-90 25 119)" textAnchor="middle">45 м</text>
      <path className="throw-ground" d={`M50 ${ground}H199`} />
      {[0, 1, 2, 3].map(t => <g key={t}>
        <path className="throw-projection" d={`M${x(t)} ${y(t)}V${ground + 4}`} />
        <text x={x(t)} y={ground + 23} textAnchor="middle">{t * 8}</text>
      </g>)}
      <text x="194" y={ground + 23} textAnchor="middle">x, м</text>
      <path className="throw-trajectory" d={`M${x(0)} ${y(0)}Q${x(1.5)} ${y(0)} ${x(3)} ${ground}`} />
      <Arrow from={[x(0), y(0)]} to={[x(0) + 32, y(0)]} color={teal} />
      <text x="92" y="23" textAnchor="middle">8 м/с</text>
      <LessonProp name="orange-ball" x={x(0) - 6} y={y(0) - 6} width={12} height={12} />
      {[1, 2, 3].map(t => <g key={t}>
        <circle className="throw-sample" cx={x(t)} cy={y(t)} r="3.6" />
        <text x={x(t) + 14} y={y(t) + (t === 3 ? -5 : 3)}>{t} с</text>
      </g>)}
    </Diagram>
  </div>;
}

function Depth() {
  const depthId = useId();
  const [depth, setDepth] = useState(2);
  const pressure = 1000 * 10 * depth / 1000;
  const depthLabel = depth.toLocaleString("ru") + " м";
  const pressureLabel = pressure + " кПа";
  const surface = 36, level = surface + depth * 26;
  return <div className="lesson-depth lesson-figure-experiment" data-nodrag>
    <Figure title={`Слева узкий сосуд, справа широкий. Оба датчика на глубине ${depthLabel}, оба показывают ${pressureLabel} сверх атмосферного.`}>
      {/* Кромки воды заходят за стенки стекла, дно обоих сосудов на одной высоте. */}
      <Water shape={`M22 ${surface}H100V163H22Z M174 ${surface}H298L267 163H205Z`}
        x={22} y={surface} width={276} height={127} />
      <path d={`M22 ${surface}H100 M174 ${surface}H298`} className={stroke.line} stroke={palette.velocity} />
      <Prop name="pressure-vessel" x={61} y={90} height={160} />
      <Prop name="flared-vessel" x={236} y={90} height={160} />
      <path d={`M61 ${level}H236`} stroke={palette.muted} className={`${stroke.line} ${stroke.dash}`} />
      {depth > 0 && <path d={`M133 ${surface}V${level} M127 ${surface}H139 M127 ${level}H139`}
        stroke={palette.accent} className={stroke.line} />}
      {[61, 236].map(x => <circle key={x} cx={x} cy={level} r="6" fill={palette.warm} stroke={palette.force} className={stroke.solid} />)}
    </Figure>
    <p className="depth-reading-label">Давление сверх атмосферного</p>
    <dl className="depth-readings">
      <div><dt>Слева</dt><dd>{pressureLabel}</dd></div>
      <div><dt>Справа</dt><dd>{pressureLabel}</dd></div>
    </dl>
    <div className="lesson-reflection-control depth-control">
      <span id={depthId}>Глубина датчиков</span><output>{depthLabel}</output>
      <Slider className="lesson-reflection-slider" min={0} max={4} step={.5} value={[depth]}
        onValueChange={([value]) => setDepth(value)}
        thumbProps={{ "aria-labelledby": depthId, "aria-valuetext": `${depthLabel}, в обоих сосудах ${pressureLabel} сверх атмосферного` }} />
    </div>
  </div>;
}

function InclineChoice() {
  const [length, setLength] = useState(4);
  const height = 1, weight = 100;
  const work = weight * height;
  const force = work / length;
  const top = [270,58], base = 110;
  const footOf = length => top[0] - 52 * Math.sqrt(length ** 2 - height ** 2);
  const foot = footOf(length);
  const midpoint = [(foot + top[0]) / 2, (top[1] + base) / 2];
  const radians = Math.atan2(base-top[1],top[0]-foot);
  return <div className="incline-choice" data-nodrag>
    <Diagram title="Ящик равномерно тянут вверх по выбранному скату. Стрелка тяги начинается у крепления и направлена вдоль ската вверх." viewBox="0 0 328 124">
      <path d={`M${foot} ${base}L${top.join(" ")}V${base}Z`} fill="#eed7bc" />
      <path className="statics-guide" d="M29 110H302 M270 58H294" fill="none" stroke={muted} strokeWidth="1.4" />
      <path className="statics-guide" d={`M${footOf(length === 4 ? 2 : 4)} ${base}L${top.join(" ")}`} fill="none" stroke="#9b7b8e" strokeDasharray="5 4" strokeWidth="1.6" />
      <path className="statics-guide" d={`M${foot} ${base}L${top.join(" ")}`} fill="none" stroke="#835c47" strokeWidth="2.7" />
      <g transform={`translate(${midpoint.join(" ")}) rotate(${-radians*180/Math.PI})`}>
        <image href="/art/mechanics/study/pine-block-v1.webp" x="-23" y="-20" width="48" height="22"
          preserveAspectRatio="none" aria-hidden="true" />
        <g className="statics-vector"><Arrow from={[20,-9]} to={[20 + force * 1.1,-9]} color={plum} outline="#fff8ec" /></g>
      </g>
      <path className="statics-guide" d="M286 58v52m-4-52h8m-8 52h8" stroke={teal} strokeWidth="1.6" />
      <text x="296" y="90" fill="#345663">1 м</text>
    </Diagram>
    <RadioGroup className="lesson-experiment-options incline-options" aria-label="Длина ската" value={String(length)}
      onValueChange={value => setLength(Number(value))}>
      <RadioGroupItem value="2">Скат 2 м</RadioGroupItem><RadioGroupItem value="4">Скат 4 м</RadioGroupItem>
    </RadioGroup>
    <p className="incline-work" role="status"><span>{force} Н × {length} м</span><b>= {work} Дж</b></p>
  </div>;
}

function BrakeWork() {
  const x = distance => 60 + distance * 27;
  const y = energy => 155 - energy * 3;
  const stops = [
    { distance: 0, energy: 36 },
    { distance: 4, energy: 20 },
    { distance: 9, energy: 0 },
  ];
  return <div className="brake-work">
    <Diagram title="Кинетическая энергия линейно убывает с пройденным путём. Наклон −4 джоуля на метр. Точки отмечают старт, 4 метра и остановку." viewBox="0 -24 354 222">
      <Axes x={x(0)} y={y(0)} right={336} top={22} ylabel={<tspan dy="-6"><tspan fontStyle="italic">E</tspan>ₖ, Дж</tspan>} />
      <line className="energy-plot-line" x1={x(0)} y1={y(36)} x2={x(9)} y2={y(0)} stroke={plum} strokeWidth="2.8" />
      <path d={`M${x(0)} ${y(20)}H${x(4)}V${y(0)}`} stroke={muted} strokeDasharray="4 4" fill="none" />
      {stops.map(({ distance, energy }) => <circle key={distance} cx={x(distance)} cy={y(energy)} r="4"
        className="energy-plot-point" fill={distance === 4 ? ochre : plum} />)}
      <text x={x(0) - 12} y={y(36)+6} textAnchor="end">36</text>
      <text x={x(0) - 12} y={y(20)+6} textAnchor="end">20</text>
      <text x={x(4)} y="181" textAnchor="middle">4</text><text x={x(9)} y="181" textAnchor="middle">9</text>
      <text x="338" y="126" textAnchor="end"><tspan fontStyle="italic">s</tspan>, м</text>
    </Diagram>
    <dl className="brake-work-readings">
      {stops.map(({ distance, energy }) => <div key={distance}>
        <dt>{distance} м</dt><dd>{energy} Дж</dd>
      </div>)}
    </dl>
  </div>;
}

function BalanceEdge() {
  const cases = [
    { angle: 26, label: "Вернётся", line: "Линия силы левее края", color: teal },
    { angle: 67, label: "Опрокинется", line: "Линия силы правее края", color: ochre },
  ];
  const x = 95, y = 98;
  return <ul className="balance-pair">
    {cases.map(({ angle, label, line, color }) => {
      const radians = angle * Math.PI / 180;
      const center = [x - 34 * Math.cos(radians) + 25 * Math.sin(radians), y - 34 * Math.sin(radians) - 25 * Math.cos(radians)];
      return <li key={label}>
        <Diagram title="Точка на полу отмечает край опоры, стрелка идёт из центра тяжести." viewBox="0 0 148 119">
          <path className="statics-guide" d={`M10 ${y}H139`} stroke={muted} strokeWidth="1.8" />
          <LessonProp name="wood-crate" x={x - 68} y={y - 50} width={68} height={50} fit="none"
            transform={`rotate(${angle} ${x} ${y})`} />
          <circle className="statics-point" cx={x} cy={y} r="4" fill={ink} />
          <circle className="statics-point" cx={center[0]} cy={center[1]} r="3.6" fill={color} />
          <g className="statics-vector"><Arrow from={center} to={[center[0], 113]} color={color} outline="#fff8ec" /></g>
        </Diagram>
        <p>{line}</p><strong>{label}</strong>
      </li>;
    })}
  </ul>;
}

function Flux() {
  const [angle, setAngle] = useState(0);
  const rad = angle * Math.PI / 180;
  const cosine = Math.cos(rad);
  const sine = Math.sin(rad);
  const flux = angle === 90 ? 0 : 10 * cosine;
  const x = 180, y = 101;
  const normal = length => [x + length*cosine, y - length*sine];
  const rim = length => [x + length*sine, y + length*cosine];
  const [labelX, labelY] = normal(81);
  const [endX, endY] = normal(32);
  const fluxWidth = Math.abs(flux) * 12;
  const reading = (flux > 0 ? "+" : flux < 0 ? "−" : "") + Math.abs(flux).toLocaleString("ru", { maximumFractionDigits: 2 });
  return <div className="lesson-figure-experiment lesson-flux" data-nodrag>
    <Diagram title={`Виток виден с ребра. Между нормалью и полем ${angle}°. Поток ${reading} мВб на шкале от −10 до +10 мВб.`} viewBox="0 0 360 188">
      <g opacity=".62">
        {[51, 90, 129].map(height => <Arrow key={height} from={[31,height]} to={[327,height]} color={magneticField} />)}
      </g>
      <text className="magnetic-letter" x="323" y="37" textAnchor="end" fill={magneticField}>B</text>
      <path d={`M${rim(-54).join(" ")} L${rim(54).join(" ")}`} stroke="var(--magnetic-diagram-ink)" strokeWidth="4" strokeLinecap="round" />
      {angle > 0 && <g>
        <path d={`M${x} ${y}h46`} stroke={magneticField} strokeWidth="1.5" strokeDasharray="4 3" />
        <path d={`M${x+32} ${y} A32 32 0 0 0 ${endX} ${endY}`} stroke={magneticDirection} strokeWidth="1.8" fill="none" />
      </g>}
      <Arrow from={[x,y]} to={normal(65)} color={magneticForce} outline={magneticPaper} />
      <text className="magnetic-letter" x={labelX} y={labelY+5} textAnchor="middle" fill={magneticForce}>n</text>
      <rect className="flux-scale-track" x="60" y="168" width="240" height="12" rx="6" />
      <rect className="flux-scale-value" data-negative={flux < 0} x={flux < 0 ? x - fluxWidth : x} y="168" width={fluxWidth} height="12" rx="5" />
      <path d="M180 163v22" stroke="var(--magnetic-diagram-ink)" strokeWidth="1.5" />
    </Diagram>
    <div className="electrostatic-scale" aria-hidden="true"><span>−10</span><span>0</span><span>+10</span></div>
    <div className="lesson-reflection-control">
      <span>Угол между полем и нормалью</span><output>{angle}°</output>
      <Slider value={[angle]} min={0} max={180} step={15} onValueChange={([value]) => setAngle(value)}
        className="lesson-reflection-slider" thumbProps={{"aria-label":"Угол между полем и нормалью","aria-valuetext":`${angle}°`}} />
      <p className="lesson-ray-reading" aria-live="polite">Поток {reading} мВб</p>
    </div>
  </div>;
}

const magnetMotion = {
  approach: { action: "Подношу", center: 95, field: "left", reading: "Ближний торец катушки становится северным." },
  still: { action: "Держу", field: null, reading: "После затухания тока поле катушки исчезает." },
  recede: { action: "Отвожу", center: 59, field: "right", reading: "Ближний торец катушки становится южным." },
};

function MagnetCoil() {
  const [{ motion, target }, setMagnet] = useState({ motion: "approach", target: magnetMotion.approach.center });
  const center = useStudyValue(target, motion === "still" ? 0 : 490);
  const state = magnetMotion[motion];
  return <div className="lesson-figure-experiment" data-nodrag>
    <Figure title={`Северный полюс магнита обращён к замкнутой катушке. ${state.reading}`}>
      <path d="M162 94 Q145 101 145 116V130Q145 141 156 141H292Q303 141 303 130V112Q303 95 286 93"
        stroke={magneticDirection} className={stroke.bold} />
      <Prop name="coil" x={224} y={85} width={128} />
      <Prop name="bar-magnet" x={center} y={85} width={100} flip />
      <Label x={center - 24} y={93} text="S" anchor="middle" color={palette.paper} size="small" weight={700} halo={false} />
      <Label x={center + 24} y={93} text="N" anchor="middle" color={palette.paper} size="small" weight={700} halo={false} />
      <KitArrow from={[176, 39]} to={[272, 39]} color={magneticField} />
      <Label x={224} y={25} text="Поле магнита" anchor="middle" color={magneticField} halo={false} />
      {state.field && <>
        <KitArrow from={[motion === "approach" ? 46 : 102, 126]} to={[motion === "approach" ? 102 : 46, 126]} color={palette.velocity} />
        <Label x={74} y={166} text="Движение" anchor="middle" color={palette.velocity} halo={false} />
        <path className="coil-field-backplate" d="M195 85H249" strokeWidth="13" strokeLinecap="round" />
        <KitArrow from={state.field === "left" ? [246, 85] : [198, 85]}
          to={state.field === "left" ? [198, 85] : [246, 85]} color="var(--coil-field-arrow, #ffdf9e)" />
        <Label x={224} y={166} text="Поле катушки" anchor="middle" color={magneticForce} halo={false} />
      </>}
    </Figure>
    <RadioGroup value={motion} onValueChange={value => setMagnet({
      motion: value,
      target: magnetMotion[value].center ?? center,
    })} aria-label="Движение магнита"
      className="lesson-experiment-options lesson-readout-options magnet-controls">
      {Object.entries(magnetMotion).map(([value, state]) => <RadioGroupItem key={value} value={value}>{state.action}</RadioGroupItem>)}
    </RadioGroup>
    <p className="lesson-experiment-result" aria-live="polite">{state.reading}</p>
  </div>;
}

function MovingLoop() {
  const [speed, setSpeed] = useState(1);
  const [distance, setDistance] = useState(15);
  const distanceId = useId();
  const field = .5, width = .2;
  const flux = field * width * distance / 100;
  const movingAcross = speed > 0 && distance > 0 && distance < 30;
  const voltage = movingAcross ? field * width * speed : 0;
  const x = distance === 0 ? 85 : distance === 30 ? 187 : 91 + 3 * distance;
  const format = value => value.toLocaleString("ru", { maximumFractionDigits:2 });
  return <div className="moving-loop" data-nodrag>
    <Diagram title={`Рамка входит в однородное поле, направленное за экран. В поле ${distance} см длины рамки. Поток ${format(flux*1000)} мВб. Модуль ЭДС ${format(voltage)} В.`} viewBox="63 0 271 164">
      <path d="M181 14H316V129H181Z" className="loop-field-region" />
      <path d="M181 13V130" stroke={magneticField} strokeWidth="1.6" strokeDasharray="4 4" />
      {[203,227,251,275,299].map(x => [45,72,99].map(y =>
        <path key={x+"-"+y} d={`M${x-3} ${y-3}l6 6m0-6l-6 6`} stroke="var(--magnetic-cross-ink)" strokeWidth="1.65" />))}
      <rect className="loop-conductor" x={x} y="45" width="90" height="60" rx="5" stroke={magneticForce} strokeWidth="3" />
      <path d={`M${x} 109v5 M${x+90} 109v5`} stroke={magneticForce} strokeWidth="1.5" />
      {speed > 0 && <Arrow from={[x+16,34]} to={[x+74,34]} color={magneticForce} />}
      <text className="magnetic-letter" x="305" y="33" textAnchor="end" fill={magneticField}>B</text>
      <text className="induction-diagram-label" x="248" y="150" textAnchor="middle" fill={magneticField}>Область поля</text>
    </Diagram>
    <dl className="flux-readout" aria-live="polite">
      <div><dt>Поток через рамку</dt><dd>{format(flux*1000)} мВб</dd></div>
      <div><dt>Модуль ЭДС</dt><dd>{format(voltage)} В</dd></div>
    </dl>
    <p className="loop-task">Оставь 15 см рамки в поле и удвой скорость. Что изменится?</p>
    <RadioGroup className="lesson-experiment-options lesson-readout-options loop-speed" aria-label="Скорость рамки"
      value={String(speed)} onValueChange={value => setSpeed(Number(value))}>
      <RadioGroupItem value="0">Стоп</RadioGroupItem>
      <RadioGroupItem value="1">1 м/с</RadioGroupItem>
      <RadioGroupItem value="2">2 м/с</RadioGroupItem>
    </RadioGroup>
    <div className="lesson-reflection-control loop-position">
      <span id={distanceId}>Часть рамки в поле</span><output>{distance} см</output>
      <Slider className="lesson-reflection-slider" min={0} max={30} step={5} value={[distance]}
        onValueChange={([value]) => setDistance(value)} thumbProps={{ "aria-labelledby":distanceId,
          "aria-valuetext":distance + " см, ЭДС " + format(voltage) + " вольт" }} />
    </div>
  </div>;
}

function GasPiston() {
  return <div className="piston-reading">
    <p>Объём одной порции газа</p>
    <dl>
      <div><dt>До сжатия</dt><dd><span aria-hidden="true" /><Rich text="$V$" /></dd></div>
      <div><dt>После</dt><dd><span aria-hidden="true" /><Rich text="$V/2$" /></dd></div>
    </dl>
  </div>;
}

function IsochoricHeating() {
  return <div className="isochoric-reading">
    <p>Объём постоянный. Количество газа прежнее.</p>
    <Diagram title="График давления в зависимости от абсолютной температуры при постоянном объёме. При 300 кельвинах давление 80 килопаскалей, при 450 кельвинах 120 килопаскалей." viewBox="-2 -5 344 191">
    <Axes x={51} y={151} right={334} top={29} ylabel="p, кПа" />
    <text x="332" y="139" textAnchor="end">T, К</text>
    <path d="M51 151L201 87" fill="none" stroke={muted} strokeWidth="2.4" strokeDasharray="5 5" />
    <path d="M51 87H201V151 M51 55H276V151" fill="none" stroke={muted} strokeDasharray="4 5" />
    <Arrow from={[201,87]} to={[276,55]} color={plum} />
    <circle cx="201" cy="87" r="4.4" fill={ochre} /><circle cx="276" cy="55" r="4.4" fill={plum} />
    <text x="42" y="92" textAnchor="end">80</text><text x="42" y="60" textAnchor="end">120</text>
    <text x="201" y="175" textAnchor="middle">300</text><text x="276" y="175" textAnchor="middle">450</text>
    </Diagram>
  </div>;
}

function MixedCircuit() {
  return <Diagram title="Резистор 4 ома последовательно с парой параллельных резисторов 6 и 3 ома. Источник 12 вольт." viewBox="0 0 360 200">
    <g fill="none" stroke={ink} strokeWidth="2.5" strokeLinejoin="round">
      <path d="M34 106V55H89 M135 55H176V29H219 M268 29H309V147H188 M167 147H34V106 M176 55V87H219 M268 87H309V55" />
      <rect x="89" y="45" width="46" height="20" rx="2" fill="#f3e8f4" />
      <rect x="219" y="19" width="49" height="20" rx="2" fill="#fff0d8" />
      <rect x="219" y="77" width="49" height="20" rx="2" fill="#fff0d8" />
      <path d="M167 134V160 M188 140V154" />
    </g>
    <text x="112" y="36" textAnchor="middle">R₃ · 4 Ом</text>
    <text x="244" y="60" textAnchor="middle" fill={ochre}>R₁ · 6 Ом</text>
    <text x="244" y="120" textAnchor="middle" fill={ochre}>R₂ · 3 Ом</text>
    <text x="178" y="181" textAnchor="middle">12 В</text>
    <circle cx="176" cy="55" r="4" fill={plum} /><circle cx="309" cy="55" r="4" fill={plum} />
  </Diagram>;
}

function CircuitEquivalent({ figure }) {
  const { seriesOhms, equivalentOhms, voltage } = figure;
  return <Diagram title={`Резистор R₃ ${seriesOhms} Ом последовательно с эквивалентом ветвей R₁₂ ${equivalentOhms} Ом. Источник ${voltage} В.`}
    viewBox="0 0 360 157">
    <g className="circuit-path">
      <path d="M34 117V58H89 M145 58H207 M270 58H326V117H190 M167 117H34" />
      <rect x="89" y="47" width="56" height="22" rx="2" fill="#f3e8f4" />
      <rect x="207" y="47" width="63" height="22" rx="2" fill="#fff0d8" />
      <path d="M167 103V131 M190 109V125" />
    </g>
    <text x="117" y="31" textAnchor="middle">R₃ · {seriesOhms} Ом</text>
    <text x="238" y="31" textAnchor="middle" fill={ochre}>R₁₂ · {equivalentOhms} Ом</text>
    <text x="178" y="151" textAnchor="middle">{voltage} В</text>
  </Diagram>;
}

function PointField() {
  return <div className="point-field">
    <Diagram title="От положительного точечного заряда поле направлено наружу по радиусам." viewBox="0 0 360 190">
      {[0,45,90,135,180,225,270,315].map(angle => {
        const rad = angle * Math.PI / 180;
        const point = distance => [180 + distance * Math.cos(rad), 95 + distance * Math.sin(rad)];
        return <Arrow key={angle} from={point(39)} to={point(78)} color="var(--electric-sum)" />;
      })}
      <circle className="electric-charge electric-charge-warm" cx="180" cy="95" r="25" />
      <text x="180" y="103" textAnchor="middle" className="electric-sign">+</text>
    </Diagram>
    <p>Положительный источник</p>
  </div>;
}

function ProbeCharge() {
  const [sign, setSign] = useState("positive");
  const positive = sign === "positive";
  const direction = positive ? "вправо" : "влево";
  const start = positive ? 206 : 154;
  const end = positive ? 282 : 78;
  return <div className="lesson-figure-experiment electrostatic-probe" data-nodrag>
    <Diagram title={"Поле направлено вправо. Сила на " + (positive ? "положительный" : "отрицательный") + " заряд направлена " + direction + "."} viewBox="0 0 320 160">
      <rect className="electric-area" x="4" y="5" width="312" height="146" rx="18" />
      <Arrow from={[22,42]} to={[85,42]} color="var(--electric-field)" />
      <Arrow from={[121,42]} to={[184,42]} color="var(--electric-field)" />
      <Arrow from={[220,42]} to={[283,42]} color="var(--electric-field)" />
      <text x="301" y="49" textAnchor="middle" fill="var(--electric-ink)" fontSize="22">E</text>
      <circle cx="160" cy="103" r="21" className={"electric-charge " + (positive ? "electric-charge-warm" : "electric-charge-cool")} />
      <text x="160" y="110" textAnchor="middle" className="electric-sign">{positive ? "+" : "−"}</text>
      <Arrow from={[start - 20,103]} to={[end - 20,103]} color="var(--electric-sum)" />
      <text x={(start + end) / 2 - 20} y="133" textAnchor="middle" fill="var(--electric-ink)" fontSize="22">F</text>
    </Diagram>
    <RadioGroup value={sign} onValueChange={setSign}
      className="lesson-experiment-options probe-charge-options" aria-label="Знак пробного заряда">
      <RadioGroupItem value="positive">+2 мкКл</RadioGroupItem>
      <RadioGroupItem value="negative">−2 мкКл</RadioGroupItem>
    </RadioGroup>
    <p className="lesson-experiment-result" aria-live="polite">Сила 4 мН {direction}</p>
  </div>;
}

function FieldAddition() {
  const [step, setStep] = useState("left");
  const showLower = step !== "left";
  const showSum = step === "sum";
  const [horizontal, vertical] = fieldComponents;
  const reading = showSum ? "Суммарное поле " + Math.hypot(horizontal, vertical) + " Н/Кл, вправо и вверх."
    : showLower ? "От нижнего заряда поле в P направлено вверх." : "От левого заряда поле в P направлено вправо.";

  return <section className="field-addition" aria-label="Поле двух зарядов в точке P" data-nodrag>
    <dl className="field-number-pair">
      <div><dt>E₁ слева</dt><dd>{horizontal} Н/Кл</dd></div>
      <div><dt>E₂ снизу</dt><dd>{showLower ? vertical + " Н/Кл" : "—"}</dd></div>
    </dl>
    <FieldSumDiagram showSources showLower={showLower} showSum={showSum} />
    <RadioGroup className="lesson-experiment-options field-addition-steps" value={step} onValueChange={setStep}
      aria-label="Построение поля">
      <RadioGroupItem value="left">Левый</RadioGroupItem>
      <RadioGroupItem value="both">Оба</RadioGroupItem>
      <RadioGroupItem value="sum">Сумма</RadioGroupItem>
    </RadioGroup>
    <p className="field-addition-result" role="status">{reading}</p>
  </section>;
}

function Potential() {
  const a = [89,74], b = [272,144];
  return <Diagram title="Однородное поле направлено вправо. Прямой и обходной пути соединяют одни и те же точки 1 и 2." viewBox="0 0 360 210">
    <path d="M89 53V172 M272 53V172" stroke={muted} strokeDasharray="4 5" />
    <Arrow from={[123,34]} to={[235,34]} color={teal} />
    <text x="253" y="39" fill={teal}>E</text>
    <path d="M89 74 C179 22 258 70 272 144" fill="none" stroke={ochre} strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" />
    <path d="M89 74L272 144" fill="none" stroke={plum} strokeWidth="3" />
    {[a,b].map(([x,y],i) => <g key={x}>
      <circle cx={x} cy={y} r="13" fill="#fcf8fc" stroke={plum} strokeWidth="2" />
      <text x={x} y={y + 5} textAnchor="middle" fill={plum} fontWeight="650">{i + 1}</text>
    </g>)}
    <text x="89" y="196" textAnchor="middle">φ₁</text>
    <text x="272" y="196" textAnchor="middle">φ₂</text>
  </Diagram>;
}

const routePaths = {
  direct: { label: "Напрямую", points: [[55,125],[165,125],[275,125]] },
  detour: { label: "В обход", points: [[55,125],[55,56],[165,56],[275,56],[275,125]] },
};
const routeObservation = route => `potential-routes:${route}`;
const routePotentials = [90, 60, 30];
const routeCharge = 2;
const fieldColor = "var(--electrostatic-field)";
const motionColor = "var(--electrostatic-motion)";
const plateGaps = [1, 1.25, 1.5, 1.75, 2];

function PotentialScale() {
  return <div className="electrostatic-scale" aria-hidden="true">
    {routePotentials.map(value => <span key={value}>{value} В</span>)}
  </div>;
}

function PotentialRoutes({ experimentJournal }) {
  const [route, setRoute] = useState("direct");
  const [step, setStep] = useState(0);
  const { points } = routePaths[route];
  const position = useStudyValue(step, step ? 330 : 0);
  const arrived = position === points.length - 1;
  const observed = useExperimentObservations(experimentJournal, arrived ? routeObservation(route) : null);
  const [start, middle, finish] = routePaths.direct.points;
  // Движение строго вдоль отрезков даже при быстром повторном нажатии.
  const previous = Math.floor(position);
  const next = points[Math.ceil(position)];
  const dot = points[previous].map((x, i) => x + (next[i] - x) * (position - previous));
  const potential = Math.round(routePotentials[0] + (routePotentials[1] - routePotentials[0]) * (dot[0] - start[0]) / (middle[0] - start[0]));
  const work = routeCharge * (routePotentials[0] - potential);
  const totalWork = routeCharge * (routePotentials[0] - routePotentials.at(-1));
  return <div className="potential-route-experiment" data-nodrag>
    <div className="potential-route-plot">
      <Diagram title={`Линии потенциала 90, 60 и 30 вольт слева направо. Поле направлено вправо. Заряд на линии ${potential} вольт. Работа поля от старта ${work} микроджоулей.`} viewBox="0 0 330 148">
        <path className="electrostatic-guides" d="M55 32V145 M165 32V145 M275 32V145" strokeDasharray="2 5" />
        <Arrow from={[110,18]} to={[211,18]} color={fieldColor} />
        <text className="electrostatic-field-letter" x="225" y="25">E</text>
        {Object.entries(routePaths).map(([key, { points: path }]) => <polyline key={key}
          className="potential-route-line" data-current={key === route}
          points={path.map(pair => pair.join(",")).join(" ")} fill="none"
          strokeLinejoin="round" />)}
        {position > 0 && <polyline points={[...points.slice(0, Math.ceil(position)), dot].map(pair => pair.join(",")).join(" ")}
          fill="none" stroke={motionColor} strokeWidth="4" strokeLinejoin="round" />}
        {points.slice(1, -1).map(([x,y]) => <circle key={x + "-" + y} cx={x} cy={y} r="3" fill={motionColor} />)}
        <circle cx={start[0]} cy={start[1]} r="4" fill="var(--electrostatic-ink)" />
        <circle cx={finish[0]} cy={finish[1]} r="5" fill="var(--electrostatic-paper)" stroke={motionColor} strokeWidth="1.7" />
        <circle className="electrostatic-charge-marker" cx={dot[0]} cy={dot[1]} r="8" />
      </Diagram>
      <PotentialScale />
      <dl className="potential-road-readings" aria-live={position === step ? "polite" : "off"}>
        <div><dt>Потенциал в точке</dt><dd>{potential} В</dd></div>
        <div><dt>Работа поля от старта</dt><dd>{work} мкДж</dd></div>
      </dl>
    </div>
    <div className="potential-route-actions">
      <div className="potential-route-control">
        <RadioGroup value={route} onValueChange={value => { setRoute(value); setStep(0); }}
          className="lesson-experiment-options electrostatic-motion-options" aria-label="Маршрут заряда">
          {Object.entries(routePaths).map(([key, path]) => <RadioGroupItem key={key} value={key}>{path.label}</RadioGroupItem>)}
        </RadioGroup>
        <Button type="button" variant="secondary" className="potential-route-go" onClick={() => setStep(arrived ? 0 : Math.min(points.length - 1, step + 1))}>
          <span aria-hidden={!arrived}>На старт</span><span aria-hidden={arrived}>К следующей точке</span>
        </Button>
      </div>
      <div className="potential-route-comparison">
        <p>Работа поля до финиша</p>
        <dl>
          {Object.entries(routePaths).map(([key, path]) => <div key={key}>
            <dt>{path.label}</dt>
            <dd>{(arrived && key === route) || observed.includes(routeObservation(key))
              ? `${totalWork} мкДж`
              : <><span aria-hidden="true">—</span><span className="sr-only">Путь ещё не пройден</span></>}</dd>
          </div>)}
        </dl>
      </div>
    </div>
  </div>;
}

const potentialDestinations = {
  left: { x: 60, y: 119, potential: routePotentials[0] },
  up: { x: 180, y: 54, potential: routePotentials[1] },
  right: { x: 300, y: 119, potential: routePotentials[2] },
};

function EquipotentialMove({ figure }) {
  const initialDestination = figure.study?.initialDestination;
  const [destination, setDestination] = useState(() => Object.hasOwn(potentialDestinations, initialDestination)
    ? initialDestination : "up");
  const {x, y, potential} = potentialDestinations[destination];
  const work = routeCharge * (routePotentials[1] - potential);
  const workLabel = work > 0 ? `+${work}` : String(work).replace("-", "−");
  const start = [180, 119];
  const tip = [x + 9 * Math.sign(start[0] - x), y + 9 * Math.sign(start[1] - y)];
  return <div className="lesson-figure-experiment" data-nodrag>
    <Diagram title={`Линии потенциала 90, 60 и 30 вольт слева направо. Старт 60 вольт, финиш ${potential} вольт. Работа поля ${workLabel} микроджоулей.`} viewBox="0 0 360 151">
      <rect x="32" y="31" width="296" height="119" rx="14" fill="var(--electrostatic-region)" />
      <path className="electrostatic-guides" d="M60 34V148 M180 34V148 M300 34V148" strokeDasharray="2 5" />
      <Arrow from={[116,18]} to={[223,18]} color={fieldColor} />
      <text className="electrostatic-field-letter" x="238" y="25">E</text>
      <Arrow from={start} to={tip} color={motionColor} />
      <circle cx={start[0]} cy={start[1]} r="5" fill="var(--electrostatic-ink)" />
      <circle className="electrostatic-charge-marker" cx={x} cy={y} r="6" />
    </Diagram>
    <PotentialScale />
    <RadioGroup value={destination} onValueChange={setDestination}
      className="lesson-experiment-options electrostatic-motion-options" aria-label="Куда перенести заряд">
      <RadioGroupItem value="left">Влево</RadioGroupItem>
      <RadioGroupItem value="up">Вверх</RadioGroupItem>
      <RadioGroupItem value="right">Вправо</RadioGroupItem>
    </RadioGroup>
    <p className="lesson-experiment-result" aria-live="polite">Работа поля {workLabel} мкДж</p>
  </div>;
}

function PlateGap() {
  const [isolatedCharge, setIsolatedCharge] = useState(null);
  const [gap, setGap] = useState(1);
  const connected = isolatedCharge === null;
  const capacitance = 2 / gap;
  const charge = isolatedCharge ?? 6 * capacitance;
  const voltage = charge / capacitance;
  const left = 180 - 32 * gap, right = 180 + 32 * gap;
  const markCount = Math.round(charge / 2);
  const signs = Array.from({length:markCount}, (_,i) => 86 + (i - (markCount - 1) / 2) * 14);
  const label = value => Number(value.toFixed(2)).toLocaleString("ru");
  const gapLabel = label(gap);
  const fixed = connected ? "Источник удерживает 6 В." : "На каждой пластине сохраняется заряд по модулю " + label(charge) + " нКл.";
  return <div className="lesson-figure-experiment" data-nodrag>
    <Diagram title={`Левая пластина положительная, правая отрицательная. Зазор ${gapLabel} миллиметра. ${fixed}`} viewBox="55 20 250 158">
      <rect x={left} y="38" width={right-left} height="94" fill="var(--electrostatic-region)" />
      <path d={`M${left} 34V137 M${right} 34V137`} stroke="var(--electrostatic-ink)" strokeWidth="5.5" strokeLinecap="round" />
      {signs.map(y => <g key={y}>
        <path className="electrostatic-plus" d={`M${left-19} ${y}h8 M${left-15} ${y-4}v8`} />
        <path className="electrostatic-minus" d={`M${right+11} ${y}h8`} />
      </g>)}
      <path d={connected
        ? `M${left} 137 V158 H173 M187 158 H${right} V137`
        : `M${left} 137 V158 H162 M198 158 H${right} V137`}
        stroke="var(--electrostatic-guide)" strokeWidth="2" fill="none" />
      {connected && <path d="M173 147V169 M187 151V165" stroke={fieldColor} strokeWidth="3.4" strokeLinecap="round" />}
      {!connected && <><circle cx="162" cy="158" r="3" fill="var(--electrostatic-ink)" /><circle cx="198" cy="158" r="3" fill="var(--electrostatic-ink)" /></>}
    </Diagram>
    <RadioGroup value={connected ? "connected" : "isolated"}
      onValueChange={value => {
        if (value === "isolated") setIsolatedCharge(charge);
        if (value === "connected") setIsolatedCharge(null);
      }}
      className="lesson-experiment-options electrostatic-motion-options" aria-label="Подключение конденсатора">
      <RadioGroupItem value="connected">Подключён</RadioGroupItem>
      <RadioGroupItem value="isolated">Отключён</RadioGroupItem>
    </RadioGroup>
    <div className="lesson-reflection-control">
      <span>Зазор</span><output>{gapLabel} мм</output>
      <div className="plate-gap-track">
        <Slider value={[gap]} min={plateGaps[0]} max={plateGaps.at(-1)} step={plateGaps[1] - plateGaps[0]}
          onValueChange={([value]) => setGap(value)} className="lesson-reflection-slider"
          thumbProps={{"aria-label":"Зазор между пластинами","aria-valuetext":gapLabel+" мм"}} />
        <span className="plate-gap-ticks" aria-hidden="true">{plateGaps.map(value => <i key={value} />)}</span>
      </div>
    </div>
    <dl className="lesson-capacitor-values" aria-live="polite">
      <div><dt>Ёмкость</dt><dd>{label(capacitance)} нФ</dd></div>
      <div><dt>Заряд</dt><dd>{label(charge)} нКл</dd></div>
      <div><dt>Напряжение</dt><dd>{label(voltage)} В</dd></div>
    </dl>
  </div>;
}

function Axes({ x = 52, y = 163, right = 328, top = 28, xlabel, ylabel, color = ink }) {
  return <>
    <Arrow from={[x,y]} to={[right,y]} color={color} />
    <Arrow from={[x,y]} to={[x,top]} color={color} />
    <text x={x - 8} y={top - 8} textAnchor="middle">{ylabel}</text>
    <text x={right} y={y + 24} textAnchor="end">{xlabel}</text>
    <text x={x - 9} y={y + 15} textAnchor="end">0</text>
  </>;
}

function CoulombForces() {
  const [separation, setSeparation] = useState("10");
  const [rightSign, setRightSign] = useState("positive");
  const distanceCm = Number(separation);
  const attracts = rightSign === "negative";
  const forceAtTenCentimetres = 9e9 * 20e-9 * 10e-9 / 0.1 ** 2;
  const ratio = (10 / distanceCm) ** 2;
  const force = forceAtTenCentimetres * ratio;
  const reading = (force * 1e6).toLocaleString("ru", { maximumFractionDigits: 1 }) + " мкН";
  const gap = distanceCm * 12;
  const arrowLength = 40 * ratio;
  const direction = attracts ? 1 : -1;
  const leftX = 160 - gap / 2, rightX = 160 + gap / 2;
  const axisY = 58;
  const radius = 14;
  const distanceText = distanceCm + " см";
  const interaction = attracts ? "Притяжение" : "Отталкивание";
  const charges = [
    { x:leftX, sign:"+", magnitude:20, tint:"warm", direction },
    { x:rightX, sign:attracts ? "−" : "+", magnitude:10, tint:attracts ? "cool" : "warm", direction:-direction },
  ];

  return <div className="coulomb-pair lesson-figure-experiment" data-nodrag>
    <div className="coulomb-stage">
      <Diagram title={"Расстояние " + distanceText + ". Сила на каждый заряд " + reading + ". " + interaction + "."} viewBox="0 0 320 124">
        <path d="M13 58H307" className="electric-guide" />
        {charges.map(charge => {
          const edgeX = charge.x + charge.direction * radius;
          return <g key={charge.magnitude}>
            <text x={charge.x} y="24" textAnchor="middle" className="coulomb-reference">{charge.sign}{charge.magnitude} нКл</text>
            <path d={"M" + charge.x + " " + (axisY + radius) + "V112"} className="electric-guide" />
            <Arrow from={[edgeX,axisY]} to={[edgeX + charge.direction * arrowLength,axisY]} color="var(--electric-sum)" />
            <circle cx={charge.x} cy={axisY} r={radius} className={"electric-charge electric-charge-" + charge.tint} />
            <text x={charge.x} y={axisY + 7} textAnchor="middle" className="electric-sign">{charge.sign}</text>
          </g>;
        })}
        <path d={"M" + leftX + " 109V119M" + leftX + " 114H" + rightX + "M" + rightX + " 109V119"} className="electric-dimension" />
      </Diagram>
      <p className="electric-dimension-reading">{distanceText}</p>
      <div className="coulomb-reading" role="status"><span>{interaction}</span><b>{reading} на каждый заряд</b></div>
    </div>
    <div className="coulomb-controls">
      <span>Расстояние</span>
      <RadioGroup value={separation} onValueChange={setSeparation} aria-label="Расстояние между зарядами">
        <RadioGroupItem value="10">10 см</RadioGroupItem><RadioGroupItem value="20">20 см</RadioGroupItem>
      </RadioGroup>
      <span>Правый заряд</span>
      <RadioGroup value={rightSign} onValueChange={setRightSign} aria-label="Правый заряд">
        <RadioGroupItem value="positive">+10 нКл</RadioGroupItem><RadioGroupItem value="negative">−10 нКл</RadioGroupItem>
      </RadioGroup>
    </div>
  </div>;
}

const ohmResistors = [
  { value: 4, tone: "lilac", color: plum },
  { value: 8, tone: "apricot", color: ochre },
];
const ohmVoltages = [2, 4, 6];
const ohmX = voltage => 44 + 41 * voltage;
const ohmY = current => 158 - 81 * current;
const ohmText = number => number.toLocaleString("ru", { maximumFractionDigits: 2 });

function OhmSlope() {
  const [resistor, setResistor] = useState(ohmResistors[0]);
  const [voltage, setVoltage] = useState(ohmVoltages[0]);
  const [previousVoltage, setPreviousVoltage] = useState(null);
  const current = voltage / resistor.value;
  const [x, y] = [ohmX(voltage), ohmY(current)];
  const oldCurrent = previousVoltage === null ? null : previousVoltage / resistor.value;
  return <div className="ohm-slope" data-nodrag data-tone={resistor.tone}>
    <div className="ohm-settings">
      <span className="ohm-control-label">Сменный резистор</span>
      <ToggleGroup type="single" className="ohm-specimens" value={String(resistor.value)} aria-label="Резистор"
        onValueChange={value => {
          if (!value) return;
          setResistor(ohmResistors.find(item => String(item.value) === value));
          setPreviousVoltage(null);
        }}>
        {ohmResistors.map(({ value, tone }) => <ToggleGroupItem key={value} value={String(value)} data-tone={tone}>
          <img src={`/art/electricity/study/resistor-${value}.webp`} width="384" height="114" alt="" decoding="async" draggable="false" />
          <span>{value} Ом</span>
        </ToggleGroupItem>)}
      </ToggleGroup>
      <span className="ohm-control-label">Напряжение источника</span>
      <ToggleGroup type="single" className="ohm-voltage lesson-experiment-options" value={String(voltage)} aria-label="Напряжение источника"
        onValueChange={value => {
          if (!value) return;
          setPreviousVoltage(voltage);
          setVoltage(Number(value));
        }}>
        {ohmVoltages.map(value => <ToggleGroupItem key={value} value={String(value)}>{value} В</ToggleGroupItem>)}
      </ToggleGroup>
      <div className="ohm-current" role="status" aria-atomic="true">
        <span>Сила тока</span><strong>{ohmText(current)} <small>А</small></strong>
      </div>
    </div>
    <div className="ohm-plot">
      <Diagram title={`График тока от напряжения. Для резистора ${resistor.value} Ом при ${voltage} В ток ${ohmText(current)} А.`}
        viewBox="0 0 324 208">
        <Axes x={44} y={158} right={308} top={27} ylabel="I, А" />
        <text x="308" y="201" textAnchor="end">U, В</text>
        {[0.5, 1, 1.5].map(value => <g key={value}>
          <path d={`M40 ${ohmY(value)}H44`} stroke={ink} />
          <text x="33" y={ohmY(value) + 5} textAnchor="end">{ohmText(value)}</text>
        </g>)}
        {ohmVoltages.map(value => <g key={value}>
          <path d={`M${ohmX(value)} 158v5`} stroke={ink} />
          <text x={ohmX(value)} y="180" textAnchor="middle">{value}</text>
        </g>)}
        {ohmResistors.map(item => <path key={item.value} d={`M44 158L${ohmX(6)} ${ohmY(6 / item.value)}`}
          stroke={item.color} strokeWidth={item === resistor ? 3.5 : 2} opacity={item === resistor ? 1 : 0.62}
          strokeDasharray={item === resistor ? undefined : "5 4"} strokeLinecap="round" />)}
        {oldCurrent !== null && <g aria-hidden="true" className="ohm-previous">
          <path d={`M${ohmX(previousVoltage)} ${ohmY(oldCurrent)}H${x}V${y}`} stroke={resistor.color}
            strokeDasharray="3 4" strokeOpacity=".55" fill="none" />
          <circle cx={ohmX(previousVoltage)} cy={ohmY(oldCurrent)} r="4" fill="#fffbf5" stroke={resistor.color} strokeWidth="1.8" />
        </g>}
        <g key={`${resistor.value}-${voltage}`} className="ohm-point">
          <path d={`M44 ${y}H${x}V158`} stroke={resistor.color} strokeDasharray="3 4" strokeOpacity=".62" fill="none" />
          <circle cx={x} cy={y} r="5.2" fill={resistor.color} stroke="#fffbf5" strokeWidth="1.6" />
        </g>
      </Diagram>
      <p className="ohm-previous-reading">{oldCurrent !== null && <>
        <span className="ohm-reference-mark" aria-hidden="true" style={{ color: resistor.color }} />
        Было при {previousVoltage} В · {ohmText(oldCurrent)} А
      </>}</p>
    </div>
  </div>;
}

function OhmSlopeComparison() {
  return <Diagram title="График зависимости тока от напряжения. Прямые А и Б выходят из начала координат. При одинаковом напряжении точка на А выше точки на Б."
    viewBox="0 0 324 182">
    <Axes x={40} y={145} right={309} top={24} xlabel="U" ylabel="I" />
    <path d="M40 145L273 41" stroke={ochre} strokeWidth="3" strokeLinecap="round" />
    <path d="M40 145L273 96" stroke={plum} strokeWidth="3" strokeLinecap="round" />
    <text x="285" y="47" fill={ochre}>А</text>
    <text x="285" y="102" fill={plum}>Б</text>
  </Diagram>;
}

const carriers = [[51,86], [113,99], [201,81], [265,95], [337,86], [409,99]];
const carrierX = (x, p) => x - 1.44 * p;
const throughSection = p => carriers.filter(([x]) => x > 160 && carrierX(x, p) <= 160).length;

function ChargeThroughSection() {
  const clip = useId();
  return <Observation name="Дрейф электронов" initial={0} duration={3400} stops={[0, 30, 55, 75, 100]}
    reading={p => "Электронов через сечение · " + throughSection(p)}>
    {p => <Figure title="В металлическом проводе электроны дрейфуют влево через отмеченное сечение. Условное направление тока вправо.">
      <clipPath id={clip}><rect x="14" y="55" width="294" height="70" rx="8" /></clipPath>
      <g clipPath={`url(#${clip})`}><Prop name="copper-wire" x={308} y={90.5} width={616} anchor="right" /></g>
      <ellipse cx="160" cy="90" rx="11" ry="29" fill={palette.warm} opacity=".45" />
      <path d="M160 61a11 29 0 0 1 0 58" stroke={palette.paper} className={stroke.bold} />
      <path d="M160 61a11 29 0 0 0 0 58" stroke={palette.paper} className={`${stroke.line} ${stroke.dash}`} />
      <g clipPath={`url(#${clip})`}>
        {carriers.map(([x, y]) => <g key={x} transform={`translate(${carrierX(x, p)} ${y})`}
          opacity={Math.max(0, Math.min(1, (carrierX(x, p) - 27) / 12, (292 - carrierX(x, p)) / 12))}>
          <circle r="12" fill={palette.paper} stroke={palette.accent} className={stroke.solid} />
          <path d="M-5 0H5" stroke={palette.accent} className={stroke.bold} />
        </g>)}
      </g>
      <KitArrow from={[110,32]} to={[24,32]} />
      <Label x={127} y={38} text="Дрейф электронов" color={palette.accent} size="small" halo={false} />
      <KitArrow from={[24,148]} to={[110,148]} kind="velocity" />
      <Label x={127} y={154} text="Ток" color={palette.velocity} size="small" halo={false} />
    </Figure>}
  </Observation>;
}

function CopperWires() {
  const samples = [
    { label: "Исходный провод", y: 52, length: 104, radius: 12, resistance: "R" },
    { label: "Вдвое длиннее", y: 126, length: 208, radius: 12, resistance: "2R" },
    { label: "Вдвое больше сечение", y: 200, length: 104, radius: 12 * Math.SQRT2, resistance: "R/2" },
  ];
  const start = 27;
  return <Diagram title="Три провода из одной меди. У первого сопротивление R. У второго длина вдвое больше при том же сечении, сопротивление 2R. У третьего сечение вдвое больше при той же длине, сопротивление R пополам." viewBox="0 0 360 230">
    {samples.map(({label, y, length, radius, resistance}) => <g key={label}>
      <text x={start} y={y - 26}>{label}</text>
      {/* Длина меняется обрезкой слева, масштаб торца зависит только от радиуса. */}
      <svg x={start} y={y - radius} width={length} height={2 * radius} overflow="hidden">
        <Prop name="copper-wire" x={length} y={radius} height={2 * radius} anchor="right" />
      </svg>
      <text x="320" y={y + 6} textAnchor="end" fill={plum} fontWeight="650">{resistance}</text>
    </g>)}
  </Diagram>;
}

function Branch() {
  return <Diagram title="На развилке ток делится между двумя параллельно подключёнными лампами. После соединения ветвей токи складываются." viewBox="0 0 360 211">
    <g stroke={ink} strokeWidth="2.6" fill="none" strokeLinejoin="round">
      <path d="M27 105H87V55H163 M193 55H271V155H193 M163 155H87V105 M271 105H332" />
      <circle cx="178" cy="55" r="15" fill="#fff4e7" /><circle cx="178" cy="155" r="15" fill="#fff4e7" />
      <path d="M169 46l18 18m0-18l-18 18 M169 146l18 18m0-18l-18 18" strokeWidth="1.7" />
    </g>
    <g fill={plum}><circle cx="87" cy="105" r="5" /><circle cx="271" cy="105" r="5" /></g>
    <Arrow from={[30,105]} to={[64,105]} color={plum} />
    <Arrow from={[100,55]} to={[137,55]} color={teal} />
    <Arrow from={[100,155]} to={[137,155]} color={ochre} />
    <Arrow from={[288,105]} to={[322,105]} color={plum} />
    <text x="44" y="91" textAnchor="middle" fill={plum}>I</text>
    <text x="307" y="91" textAnchor="middle" fill={plum}>I</text>
    <text x="116" y="38" textAnchor="middle" fill={teal}>I₁</text>
    <text x="116" y="180" textAnchor="middle" fill={ochre}>I₂</text>
    <text x="180" y="202" textAnchor="middle">I = I₁ + I₂</text>
  </Diagram>;
}

function LampCircuit({ figure }) {
  const [closed, setClosed] = useState(true);
  const [view, setView] = useState("bench");
  const switchId = useId();
  const parallel = figure.kind === "branch-break";
  const voltage = 6, resistance = 6;
  const readings = parallel ? circuitState(voltage, resistance, resistance, true, closed) : null;
  const control = <CircuitBranchSwitch id={switchId} closed={closed} onChange={setClosed}
    label={parallel ? undefined : "Рубильник"} />;
  return <div className="circuit-workbench">
    <CircuitViews view={view} onChange={setView} />
    <CircuitBench lamps parallel={parallel} closed={closed} voltage={voltage} view={view} switchId={switchId}
      values={readings && [readings.current, readings.i1, readings.i2]} />
    {parallel ? control : <div className="circuit-series-actions">
      <p role="status">{closed ? "Через обе лампы есть замкнутый путь." : "Разрыв прервал единственный путь тока через обе лампы."}</p>
      {control}
    </div>}
  </div>;
}

function SourceCircuit() {
  return <Diagram title="Эквивалентная схема батареи. Внутри выделенной области источник ЭДС и внутреннее сопротивление r. Снаружи сопротивление нагрузки R." viewBox="0 0 360 210">
    <rect x="50" y="43" width="129" height="132" rx="17" fill="#f0dff0" stroke={muted} strokeDasharray="5 5" />
    <g stroke={ink} strokeWidth="2.8" fill="none" strokeLinejoin="round">
      <path d="M113 78V67H256V92 M256 131V155H113V131 M113 106V112" />
      <rect x="106" y="78" width="14" height="28" rx="2" />
      <path d="M99 112H127 M105 126H121 M113 126V131" />
      <rect x="246" y="92" width="20" height="39" rx="2" />
    </g>
    <text x="134" y="101">r</text><text x="134" y="123">ℰ</text>
    <text x="279" y="116">R</text>
    <Arrow from={[197,67]} to={[230,67]} color={plum} />
    <text x="211" y="54" textAnchor="middle" fill={plum}>I</text>
    <text x="114" y="199" textAnchor="middle">Батарея</text>
    <text x="257" y="199" textAnchor="middle">Нагрузка</text>
  </Diagram>;
}

function BatteryInterior({ emf, resistance, drop }) {
  return <Diagram title={`Модель между клеммами батареи. ЭДС ${emf} В и внутреннее сопротивление ${resistance} Ом соединены последовательно. Падение внутри ${drop} В.`}
    viewBox="0 0 320 112">
    <rect x="32" y="7" width="256" height="99" rx="15" fill="#f3e8f4" stroke={muted} strokeDasharray="4 4" />
    <path d="M22 59H99 M122 59H169 M231 59H298 M99 42V76 M122 49V69" stroke={ink} strokeWidth="2.5" fill="none" />
    <rect x="169" y="48" width="62" height="22" rx="2" fill="#fff0d8" stroke={ochre} strokeWidth="2.3" />
    <circle cx="22" cy="59" r="4" fill="#a44d5a" /><circle cx="298" cy="59" r="4" fill="#35768a" />
    <text x="110" y="31" textAnchor="middle">ℰ = {emf} В</text>
    <text x="201" y="31" textAnchor="middle" fill={ochre}>r = {resistance} Ом</text>
    <text x="201" y="92" textAnchor="middle" fill={ochre}>Ir = {drop} В</text>
  </Diagram>;
}

function Meters() {
  const [instrument, setInstrument] = useState("ammeter");
  const [view, setView] = useState("bench");
  const measuringCurrent = instrument === "ammeter";
  const volts = 6, resistance = 12;
  const current = (volts / resistance).toLocaleString("ru") + " А";
  const voltage = volts + " В";
  const reading = measuringCurrent ? `Через амперметр и резистор течёт ${current}` : `Между выводами резистора ${voltage}`;
  const currentPath = "M167 139H48V46H116 M152 46H204 M276 46H314V139H193";
  const voltagePath = "M192 46V106H223 M257 106H287V46";
  return <div className="circuit-workbench circuit-meter-study" data-nodrag>
    <CircuitViews view={view} onChange={setView} />
    {view === "bench" ? <div className="circuit-stage circuit-meter-station" data-selected={instrument} data-view="bench">
      <img src="/art/electricity/study/meters-board.webp" width="1500" height="750" decoding="async" draggable="false"
        srcSet="/art/electricity/study/meters-board-mobile.webp 720w, /art/electricity/study/meters-board.webp 1500w"
        sizes="(max-width: 660px) 88vw, 820px"
        alt="Амперметр включён в провод между источником и резистором. Два провода вольтметра идут к двум клеммам резистора." />
      <svg viewBox="0 0 1774 887" className="circuit-meter-guides" aria-hidden="true">
        <g className="circuit-meter-amps">
          <path className="circuit-meter-leads" d="M305 242C337 229 377 233 414 232 M814 230C864 228 893 240 927 245S997 241 1025 234" />
          <path d="M359 223l14 9-14 9 M911 235l14 9-14 9" />
          <circle cx="448" cy="217" r="29" /><circle cx="784" cy="217" r="29" />
        </g>
        <g className="circuit-meter-volts">
          <path className="circuit-meter-leads" d="M1054 243C1054 282 1026 293 1001 311S952 360 952 395C952 423 967 454 993 479 M1347 244C1347 274 1370 294 1384 325C1408 374 1405 425 1351 478" />
          <circle cx="1058" cy="220" r="31" /><circle cx="1344" cy="220" r="31" />
        </g>
      </svg>
      <span className="circuit-hardware-label" style={{left:"8%", top:"67%"}}>{voltage}</span>
      <span className="circuit-hardware-label" style={{left:"67.7%", top:"25%"}}>{resistance} Ом</span>
      <Button type="button" variant="ghost" className="circuit-meter-screen" aria-pressed={measuringCurrent}
        aria-label={`Амперметр, ${current}`} style={{left:"34.75%", top:"23.45%"}} onClick={() => setInstrument("ammeter")}>
        <span>{current}</span>
      </Button>
      <Button type="button" variant="ghost" className="circuit-meter-screen" aria-pressed={!measuringCurrent}
        aria-label={`Вольтметр, ${voltage}`} style={{left:"66%", top:"56.6%"}} onClick={() => setInstrument("voltmeter")}>
        <span>{voltage}</span>
      </Button>
    </div> : <div className="circuit-stage circuit-stage-diagram" data-view="diagram">
      <Diagram title={`${reading}. Амперметр в общей ветви, вольтметр между выводами резистора.`} viewBox="0 0 360 180">
        <path d={measuringCurrent ? currentPath : voltagePath} stroke={measuringCurrent ? "#dcc6ed" : "#b8dcd9"}
          strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={currentPath} stroke={measuringCurrent ? plum : ink} strokeWidth="2.6" fill="none" strokeLinejoin="round" />
        <path d={voltagePath} stroke={measuringCurrent ? muted : teal} strokeWidth="2.6" fill="none" />
        <path d="M167 122V156 M193 130V148" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        <rect x="204" y="36" width="72" height="20" rx="3" fill="#e9cfa7" stroke={ochre} strokeWidth="2.2" />
        <circle cx="134" cy="46" r="18" fill={measuringCurrent ? "#dac2eb" : "#f6f3f7"} stroke={plum} strokeWidth="2.3" />
        <circle cx="240" cy="106" r="17" fill={measuringCurrent ? "#f6f3f7" : "#afd6d4"} stroke={teal} strokeWidth="2.3" />
        <circle cx="192" cy="46" r="4.3" fill={ink} /><circle cx="287" cy="46" r="4.3" fill={ink} />
        <text x="134" y="52" textAnchor="middle" fill={plum}>A</text>
        <text x="240" y="112" textAnchor="middle" fill={teal}>V</text>
        <text x="240" y="27" textAnchor="middle" fill={ochre}>{resistance} Ом</text>
        <text x="180" y="169" textAnchor="middle">{voltage}</text>
        {measuringCurrent && <Arrow from={[63,46]} to={[99,46]} color={plum} />}
      </Diagram>
    </div>}
    <ToggleGroup type="single" value={instrument} onValueChange={value => value && setInstrument(value)}
      className="lesson-experiment-options" aria-label="Прибор">
      <ToggleGroupItem value="ammeter">Амперметр</ToggleGroupItem>
      <ToggleGroupItem value="voltmeter">Вольтметр</ToggleGroupItem>
    </ToggleGroup>
    <p className="lesson-experiment-result" aria-live="polite">{reading}</p>
  </div>;
}

function BatteryUnderLoad() {
  const [load, setLoad] = useState("open");
  const emf = 12;
  const internalResistance = 2;
  const current = load === "open" ? 0 : emf / (Number(load) + internalResistance);
  const drop = current * internalResistance;
  const terminal = emf - drop;
  return <div className="lesson-figure-experiment lesson-battery-drop" data-nodrag>
    <div className="battery-stage">
      <picture>
        <source media="(max-width: 740px)" srcSet="/art/electricity/study/battery-voltmeter-mobile.webp" />
        <img src="/art/electricity/study/battery-voltmeter.webp" width="1774" height="887" decoding="async" draggable="false"
          alt="Вольтметр подключён красным и синим проводами к клеммам батареи. Внизу два зажима для нагрузки." />
      </picture>
      <span className="battery-screen" aria-hidden="true">{terminal} В</span>
      {load !== "open" && <img src="/art/electricity/study/resistor-8.webp" className="battery-load"
        width="384" height="114" alt="" draggable="false" />}
    </div>
    <ToggleGroup type="single" value={load} onValueChange={value => value && setLoad(value)}
      className="lesson-experiment-options" aria-label="Нагрузка батареи">
      <ToggleGroupItem value="open">Без нагрузки</ToggleGroupItem>
      <ToggleGroupItem value="10">10 Ом</ToggleGroupItem>
      <ToggleGroupItem value="4">4 Ом</ToggleGroupItem>
      <ToggleGroupItem value="2">2 Ом</ToggleGroupItem>
    </ToggleGroup>
    <div className="battery-observation" aria-live="polite" aria-atomic="true">
      <p className="battery-current">Ток в цепи <b>{current} А</b></p>
      <div className="battery-emf"><span>ЭДС источника</span> <b>{emf} В</b> <span className="battery-sum">= <i>U</i> + <i>Ir</i></span></div>
      <div className="battery-band" aria-hidden="true"><span style={{ "--terminal-share": terminal / emf }} /></div>
      <dl className="battery-readout">
        <div><dt><i>U</i> · на клеммах</dt><dd>{terminal} В</dd></div>
        <div><dt aria-label="Ir · падение напряжения внутри"><i>Ir</i> · внутри</dt><dd>{drop} В</dd></div>
      </dl>
    </div>
    <Collapsible className="battery-model">
      <CollapsibleTrigger asChild><Button type="button" variant="ghost">
        Модель источника <ChevronDown aria-hidden="true" />
      </Button></CollapsibleTrigger>
      <CollapsibleContent><BatteryInterior emf={emf} resistance={internalResistance} drop={drop} /></CollapsibleContent>
    </Collapsible>
  </div>;
}

function TerminalVoltage() {
  const x = 50, y = 192;
  const at = (current, voltage) => [x + current * 72, y - voltage * 12];
  const first = at(1,10), second = at(2,8), start = at(0,12);
  return <Diagram title="График напряжения на клеммах от тока. При 1 ампере напряжение 10 вольт, при 2 амперах 8 вольт. Линия пересекает ось напряжения при 12 вольтах." viewBox="0 -8 288 234">
    <Axes x={x} y={y} right={274} top={24} xlabel="I, А" ylabel="U, В" />
    <path d={`M${first[0]} ${first[1]} H${x} M${first[0]} ${first[1]} V${y} M${second[0]} ${second[1]} H${x} M${second[0]} ${second[1]} V${y}`}
      fill="none" stroke={muted} strokeDasharray="4 5" />
    <path d={`M${start.join(' ')} L${first.join(' ')}`} fill="none" stroke={plum} strokeWidth="2.7" strokeDasharray="5 5" />
    <path d={`M${first.join(' ')} L${at(2.85,6.3).join(' ')}`} fill="none" stroke={plum} strokeWidth="3.2" />
    {[start,first,second].map(([cx,cy],i) => <g key={cx}>
      <circle cx={cx} cy={cy} r="4.6" fill={i===0 ? plum : ochre} />
      <text x="40" y={cy+5} textAnchor="end">{12-2*i}</text>
      {i>0 && <text x={cx} y={y+23} textAnchor="middle">{i}</text>}
    </g>)}
    <text x="66" y={start[1]-5} fill={plum}>ЭДС</text>
  </Diagram>;
}

function PowerBars() {
  return <Figure title="При одинаковом требуемом нагреве чайник 2 киловатта работает вдвое меньше времени, чем чайник 1 киловатт. Без потерь энергия одинакова.">
    <path d="M88 15V135H305" className={stroke.line} stroke={palette.guide} />
    {[1, 2].map((kw, index) => {
      const y = 27 + 54 * index, width = 176 / kw;
      const ink = index ? palette.force : palette.accent;
      return <g key={kw}>
        <Label x={74} y={y + 22} text={`${kw} кВт`} anchor="end" halo={false} />
        <rect x={88} y={y} width={width} height={32} rx={7} className={stroke.solid}
          fill={index ? palette.warm : palette.accentSoft} stroke={ink} />
        <Label x={88 + width + 12} y={y + 22} text={index ? "$t/2$" : "$t$"} color={ink} halo={false} />
      </g>;
    })}
    <Label x={305} y={164} text="Время нагрева" anchor="end" halo={false} />
  </Figure>;
}

function DielectricEnergy() {
  const states = [{ label: "Воздух", voltage: 100, energy: 10 }, { label: "Диэлектрик", voltage: 50, energy: 5 }];
  return <div className="dielectric-energy-comparison">
    {states.map(({ label, voltage, energy }, index) => <section key={label} aria-label={label}>
      <p>{label}</p>
      <Diagram title={`Обкладки с ${index ? "диэлектриком" : "воздушным зазором"}. Слева плюс, справа минус.`} viewBox="0 0 104 72">
        {index === 1 && <rect className="dielectric-energy-insert" x="30" y="11" width="44" height="49" />}
        <path d="M30 8V64 M74 8V64" stroke="var(--electrostatic-ink)" strokeWidth="4" strokeLinecap="round" />
        <path className="electrostatic-plus" d="M12 36h10 M17 31v10" />
        <path className="electrostatic-minus" d="M82 36h10" />
      </Diagram>
      <dl>
        <div><dt className="sr-only">Напряжение</dt><dd>{voltage} В</dd></div>
        <div><dt className="sr-only">Энергия</dt><dd>{energy} мДж</dd></div>
      </dl>
      <span className="dielectric-energy-meter" aria-hidden="true"><span style={{ width: `${energy * 10}%` }} /></span>
    </section>)}
  </div>;
}

function WorkSigns() {
  const center = [180,92];
  const forces = [
    { name: "Опора", direction: "↑", sign: "0", work: "нулевая работа", end: [180,18], color: teal },
    { name: "Тяга", direction: "→", sign: "+", work: "положительная работа", end: [303,92], color: plum },
    { name: "Тяжесть", direction: "↓", sign: "0", work: "нулевая работа", end: [180,166], color: teal },
    { name: "Трение", direction: "←", sign: "−", work: "отрицательная работа", end: [57,92], color: ochre },
  ];
  return <div className="work-signs">
    <p className="work-signs-motion">Ящик скользит вправо</p>
    <Diagram title="Ящик движется вправо. Тяга направлена вправо, трение влево, реакция опоры вверх, тяжесть вниз." viewBox="0 0 360 181">
      <path d="M29 117H331" stroke={muted} strokeWidth="2" strokeLinecap="round" />
      <LessonProp name="wood-crate" x={145} y={64} width={70} height={54} fit="none" />
      {forces.map(({name, end, color}) => <g key={name} className="energy-vector">
        <Arrow from={center} to={end} color={color} outline="#fff7e9" />
      </g>)}
      <circle cx={center[0]} cy={center[1]} r="3" fill={ink} className="energy-plot-point" />
    </Diagram>
    <dl className="work-signs-readings">
      {forces.map(({name, direction, sign, work, color}) => <div key={name} style={{"--work-ink":color}}>
        <dt><span aria-hidden="true">{direction}&nbsp;</span>{name}</dt>
        <dd><span aria-hidden="true">{sign}</span><span className="sr-only">{work}</span></dd>
      </div>)}
    </dl>
  </div>;
}

function KineticComparison() {
  const mass = 1;
  const speeds = [2,4];
  const max = mass * speeds.at(-1) ** 2 / 2;
  return <div className="kinetic-comparison">
    <p className="kinetic-mass">Тележка массой 1 кг</p>
    <dl className="kinetic-lanes">
      {speeds.map(speed => {
        const energy = mass * speed ** 2 / 2;
        return <div className="kinetic-lane" key={speed}>
          <dt>{speed} м/с</dt>
          <dd>
            <Figure className="kinetic-cart" title={`Тележка движется вправо со скоростью ${speed} м/с`}>
              <Ground from={[16,140]} to={[304,140]} hatch={false} color={palette.guide} />
              {/* Низ колёс на 170-й строке растра из 176, ниже остаётся тень. */}
              <Prop name="red-cart" x={160} y={140 + 6 * 176 / 475} width={176} anchor="bottom" />
              <KitArrow from={[64,43]} to={[64+48*speed,43]} />
            </Figure>
            <strong>{energy} Дж</strong>
            <span className="kinetic-energy-track" aria-hidden="true">
              <span style={{width:`${100*energy/max}%`}} />
            </span>
          </dd>
        </div>;
      })}
    </dl>
  </div>;
}

const magneticField = "var(--magnetic-field-ink)";
const magneticDirection = "var(--magnetic-direction-ink)";
const magneticForce = "var(--magnetic-force-ink)";
const magneticPaper = "var(--magnetic-paper)";

function IntoPage({ columns = [52,103,154,205,256,307] }) {
  return <g stroke="var(--magnetic-cross-ink)" strokeWidth="1.5" opacity=".78">
    {columns.flatMap(x => [49,87,125,163].map(y =>
      <path key={`${x}-${y}`} d={`M${x-3} ${y-3}l6 6m0-6-6 6`} />
    ))}
  </g>;
}

function FieldIntoScreen() {
  return <p className="magnetic-plot-key">× — поле в экран</p>;
}

function CompassTurn({ figure }) {
  const [turned, setTurned] = useState(false);
  return <div className="compass-turn" data-nodrag>
    <div className="compass-artwork">
      {[figure.initial, figure.turned].map((art, index) => {
        const visible = Number(turned) === index;
        return <div key={art.src} data-visible={visible} aria-hidden={!visible}>
          <LessonArtwork art={art} sizes="(max-width:740px) calc(100vw - 76px), 470px" />
        </div>;
      })}
    </div>
    <div className="compass-turn-controls">
      <p className="compass-reading" role="status">
        <span aria-hidden="true">Стрелка {turned ? "←" : "→"}</span>
        <span className="sr-only">Красный конец стрелки смотрит {turned ? "влево" : "вправо"}.</span>
      </p>
      <Button type="button" variant="ghost" className="lesson-back" onClick={() => setTurned(value => !value)}>
        Развернуть магнит
      </Button>
    </div>
  </div>;
}

function Ampere() {
  const [current, setCurrent] = useState("right");
  const rightward = current === "right";
  const reading = current === "off" ? "Тока нет. Сила равна нулю." : `Сила направлена ${rightward ? "вверх" : "вниз"}.`;
  return <div className="lesson-figure-experiment" data-nodrag>
    <Diagram title={`Поле направлено в экран. ${reading}`} viewBox="0 18 360 175">
      <IntoPage />
      <path d="M29 106H331" fill="none" stroke="var(--magnetic-diagram-ink)" strokeWidth="4" strokeLinecap="round" />
      {current !== "off" && <>
        <Arrow from={rightward ? [207,106] : [287,106]} to={rightward ? [287,106] : [207,106]} color={magneticDirection} outline={magneticPaper} />
        <Arrow from={[169,106]} to={[169,rightward ? 38 : 174]} color={magneticForce} outline={magneticPaper} />
        <text className="magnetic-letter" x="184" y={rightward ? 49 : 176} fill={magneticForce}>F</text>
        <text className="magnetic-letter" x="230" y="93" fill={magneticDirection}>I</text>
      </>}
    </Diagram>
    <FieldIntoScreen />
    <RadioGroup value={current} onValueChange={setCurrent}
      aria-label="Ток в проводе" className="lesson-experiment-options lesson-readout-options magnetic-options">
      <RadioGroupItem value="right">Вправо</RadioGroupItem>
      <RadioGroupItem value="left">Влево</RadioGroupItem>
      <RadioGroupItem value="off">Нет тока</RadioGroupItem>
    </RadioGroup>
    <p className="lesson-experiment-result" aria-live="polite">{reading}</p>
  </div>;
}

function Lorentz() {
  const [charge, setCharge] = useState("positive");
  const positive = charge === "positive";
  const centerY = positive ? 64 : 152;
  const arcEnd = positive ? 20 : 196;
  const reading = `Начальная скорость вправо. Сила ${positive ? "вверх" : "вниз"}.`;
  return <div className="lesson-figure-experiment" data-nodrag>
    <Diagram title={`Поле направлено в экран. Заряд ${positive ? "положительный" : "отрицательный"}. ${reading}`} viewBox="0 9 360 196">
      <IntoPage columns={[31,91,211,271,331]} />
      <circle cx="151" cy={centerY} r="44" fill="none" stroke={magneticField} strokeWidth="1.8" strokeDasharray="4 5" />
      <path d={`M151 108 A44 44 0 0 ${positive ? 0 : 1} 151 ${arcEnd}`} fill="none" stroke={magneticField} strokeWidth="3" strokeLinecap="round" />
      <circle cx="151" cy={centerY} r="3" fill={magneticForce} />
      <Arrow from={[151,108]} to={[266,108]} color={magneticDirection} outline={magneticPaper} />
      <Arrow from={[151,108]} to={[151,centerY]} color={magneticForce} outline={magneticPaper} />
      <circle className="magnetic-particle" cx="151" cy="108" r="7" />
      <g key={charge} transform={`translate(151 ${centerY}) scale(1 ${positive ? 1 : -1})`}>
        <circle className="lorentz-trace" cy="44" r="5" fill={magneticForce} />
      </g>
      <text className="magnetic-letter" x="265" y="93" fill={magneticDirection}>v</text>
      <text className="magnetic-letter" x="136" y={positive ? 77 : 148} textAnchor="end" fill={magneticForce}>F</text>
      <text className="magnetic-letter" x="130" y="112" textAnchor="end">{positive ? "+q" : "−q"}</text>
    </Diagram>
    <FieldIntoScreen />
    <RadioGroup value={charge} onValueChange={setCharge}
      aria-label="Знак заряда частицы" className="lesson-experiment-options lesson-readout-options magnetic-options">
      <RadioGroupItem value="positive">Заряд +</RadioGroupItem>
      <RadioGroupItem value="negative">Заряд −</RadioGroupItem>
    </RadioGroup>
    <p className="lesson-experiment-result" aria-live="polite">{reading}</p>
  </div>;
}

function WireProjection() {
  const [angle, setAngle] = useState("30");
  const direction = Number(angle) * Math.PI / 180;
  const sine = Math.sin(direction);
  const x = 69 + 100 * Math.cos(direction), y = 121 - 100 * sine;
  const projectionX = x + 14;
  const length = (25 * sine).toLocaleString("ru", { maximumFractionDigits:1 });
  const force = (.4 * .25 * 3 * sine).toLocaleString("ru", { maximumFractionDigits:2 });
  return <div className="wire-projection" data-nodrag>
    <Diagram title={`Провод 25 см. При угле ${angle}° поперечная проекция ${length} см, модуль силы Ампера ${force} Н.`} viewBox="0 0 280 160">
      {angle !== "0" && <>
        <path d={`M69 121H${projectionX} M${x} ${y}H${projectionX}`} fill="none" stroke="var(--magnetic-guide-ink)" strokeWidth="1.4" />
        <path d={`M${projectionX} ${y}V121`} stroke={magneticDirection} strokeWidth="2.4" strokeDasharray="4 4" fill="none" />
      </>}
      <Arrow from={[36,142]} to={[230,142]} color={magneticField} />
      <Arrow from={[69,121]} to={[x,y]} color={magneticForce} />
      <text className="magnetic-letter" x="244" y="149" fill={magneticField}>B</text>
      <text className="magnetic-letter" x={69 + (x - 69) / 2 - 18 * sine} y={121 + (y - 121) / 2 - 9} fill={magneticForce}>I</text>
      {angle === "30" && <path d="M105 121 A36 36 0 0 0 100.2 103" stroke={magneticDirection} strokeWidth="1.8" fill="none" />}
    </Diagram>
    <RadioGroup value={angle} onValueChange={setAngle}
      className="lesson-experiment-options lesson-readout-options wire-angles" aria-label="Угол между током и полем">
      {["0","30","90"].map(item => <RadioGroupItem key={item} value={item}>{item}°</RadioGroupItem>)}
    </RadioGroup>
    <dl className="wire-readout" aria-live="polite">
      <div><dt>Проекция</dt><dd>{length} см</dd></div><div><dt>Сила Ампера</dt><dd>{force} Н</dd></div>
    </dl>
  </div>;
}

function SpiralInField() {
  const [speed, setSpeed] = useState("4");
  const [time, setTime] = useState(.25);
  const timeId = useId();
  const radius = 2, period = 1;
  const pitch = Number(speed) * period;
  const phase = t => 2 * Math.PI * t / period;
  const sideAt = t => [29 + 28 * pitch * t / period, 57 - 13 * radius * Math.cos(phase(t))];
  const endAt = t => [60 - 13 * radius * Math.sin(phase(t)), 57 - 13 * radius * Math.cos(phase(t))];
  const [x,y] = sideAt(time);
  const [u,v] = endAt(time);
  const elapsed = time.toLocaleString("ru") + " с";
  return <div className="helix-viewer" data-nodrag>
    <div className="helix-views">
      <div className="helix-side">
        <h3>Сбоку</h3>
        <Diagram title={"Вид сбоку. За оборот частица сдвигается вдоль поля на " + pitch + " см."} viewBox="0 0 278 106">
          <Arrow from={[16,57]} to={[264,57]} color={magneticField} />
          <text className="magnetic-letter" x="273" y="80" textAnchor="end" fill={magneticField}>B</text>
          <polyline points={curve(48,sideAt)} stroke="var(--magnetic-guide-ink)" strokeWidth="1.9" strokeDasharray="4 4" fill="none" />
          <polyline points={curve(36,t => sideAt(t*time))} stroke={magneticForce} strokeWidth="3" fill="none" strokeLinecap="round" />
          {pitch > 0 && <g>
            <path d={"M29 91v8m0-4H" + sideAt(1)[0] + "m0-4v8"} fill="none" stroke={magneticDirection} strokeWidth="1.5" />
          </g>}
          <circle className="magnetic-particle" cx={x} cy={y} r="5" />
        </Diagram>
      </div>
      <div className="helix-end">
        <h3>С торца</h3>
        <Diagram title={"Вид вдоль поля. Проекция остаётся окружностью радиусом " + radius + " см."} viewBox="22 0 76 106">
          <circle cx="60" cy="57" r={13*radius} fill="none" stroke="var(--magnetic-guide-ink)" strokeWidth="1.9" strokeDasharray="4 4" />
          <path d="M41 57h38M60 38v38" stroke="var(--magnetic-guide-ink)" strokeWidth="1.2" />
          <polyline points={curve(36,t => endAt(t*time))} stroke={magneticForce} strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle className="magnetic-particle" cx={u} cy={v} r="5" />
        </Diagram>
      </div>
    </div>
    <div className="helix-data" role="status">Радиус <b>{radius} см</b> <span aria-hidden="true">·</span> Шаг <b>{pitch} см</b></div>
    <p className="helix-setting">Скорость вдоль поля, см/с</p>
    <RadioGroup value={speed} onValueChange={setSpeed}
      className="lesson-experiment-options lesson-readout-options helix-options" aria-label="Скорость вдоль поля">
      {[0,4,8].map(value => <RadioGroupItem key={value} value={String(value)} aria-label={`${value} см/с`}>{value}</RadioGroupItem>)}
    </RadioGroup>
    <div className="lesson-reflection-control helix-clock">
      <span id={timeId}>Время от старта</span><output>{elapsed}</output>
      <Slider className="lesson-reflection-slider" min={0} max={1} step={.25} value={[time]}
        onValueChange={([value]) => setTime(value)}
        thumbProps={{ "aria-labelledby":timeId, "aria-valuetext":elapsed + ", сдвиг вдоль поля " + (pitch*time).toLocaleString("ru") + " см" }} />
    </div>
  </div>;
}

function curve(count, point) {
  return Array.from({ length: count + 1 }, (_,i) => point(i / count).map(x => x.toFixed(1)).join(",")).join(" ");
}

function Inductor() {
  const path = curve(40, t => [52 + 257*t, 163 - 111*(1-Math.exp(-4.6*t))]);
  return <Diagram title="В цепи с источником постоянного напряжения, резистором и катушкой ток растёт от нуля до установившегося значения. В начале наклон больше." viewBox="0 0 360 202">
    <Axes xlabel="t" ylabel="I" color="var(--magnetic-diagram-ink)" />
    <path d="M52 52H309" stroke="var(--magnetic-guide-ink)" strokeDasharray="4 5" />
    <text className="induction-diagram-label" x="307" y="44" textAnchor="end">Установившийся ток</text>
    <polyline points={path} fill="none" stroke={magneticForce} strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="52" cy="163" r="4" fill={magneticDirection} />
  </Diagram>;
}

function InducedSlope() {
  return <Diagram title="Ток растёт по прямой с 2 до 8 А за 0,3 с. Приращение тока 6 А." viewBox="0 0 360 205">
    <Axes x={51} y={154} right={331} top={31} xlabel="t, с" ylabel="I, А" color="var(--magnetic-diagram-ink)" />
    <path className="induced-slope-area" d="M51 127H269V46Z" />
    <path d="M51 46H269V154 M51 127H269" fill="none" stroke="var(--magnetic-guide-ink)" strokeWidth="1.5" strokeDasharray="4 4" />
    <path d="M51 127L269 46" stroke={magneticForce} strokeWidth="3" fill="none" />
    <circle cx="51" cy="127" r="4" fill={magneticForce} />
    <circle cx="269" cy="46" r="4" fill={magneticForce} />
    <text x="39" y="132" textAnchor="end">2</text>
    <text x="39" y="51" textAnchor="end">8</text>
    <text x="269" y="179" textAnchor="middle">0,3</text>
    <path d="M283 46h6v81h-6" stroke={magneticDirection} strokeWidth="1.6" fill="none" />
    <text x="299" y="91" fill={magneticDirection}>6 А</text>
  </Diagram>;
}

function EqualHeating() {
  const [eighth, setEighth] = useState(8);
  const timeId = useId();
  const fraction = eighth / 8;
  const x = 44, y = 142, span = 245, top = 42;
  const oscillation = curve(112, t => [x + span*t, y - (y-top)*Math.sin(2*Math.PI*t)**2]);
  const average = (top + y) / 2;
  const cursor = x + span * fraction;
  const heated = curve(112, t => [x + span*t*fraction, y - (y-top)*Math.sin(2*Math.PI*t*fraction)**2]);
  const steadyHeat = 16 * fraction;
  // Integral of 32 sin²(2πt) W from 0 to fraction seconds for a one-second period.
  const varyingHeat = steadyHeat - 4 * Math.sin(4 * Math.PI * fraction) / Math.PI;
  const amount = n => n.toLocaleString("ru", { maximumFractionDigits:2 });
  const timeLabel = fraction.toLocaleString("ru") + " с";
  return <div className="equal-heating" data-nodrag>
    <Diagram title={`График мощности. За ${timeLabel} переменный ток дал ${amount(varyingHeat)} Дж, постоянный ${amount(steadyHeat)} Дж.`} viewBox="0 0 320 176">
      <polygon className="heat-oscillating-area" points={`${x},${y} ${heated} ${cursor},${y}`} />
      <rect className="heat-constant-area" x={x} y={average} width={cursor-x} height={y-average} />
      <Axes x={x} y={y} right={308} top={29} ylabel="P, Вт" color="var(--magnetic-diagram-ink)" />
      <path d={`M${x} ${top}H${x+span}`} stroke="var(--magnetic-guide-ink)" strokeDasharray="4 4" opacity=".65" />
      <polyline points={oscillation} stroke={magneticForce} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d={`M${x} ${average}H${x+span}`} stroke={magneticField} strokeWidth="2.7" strokeDasharray="6 4" />
      <path d={`M${cursor} 30V${y}`} stroke="var(--magnetic-guide-ink)" strokeDasharray="3 4" strokeWidth="1.8" />
      <text x="33" y={top+5} textAnchor="end">32</text>
      <text x="33" y={average+5} textAnchor="end" fill={magneticField}>16</text>
      <text x={x+span} y={y+24} textAnchor="middle">1 с</text>
      <text x="312" y={y-10} textAnchor="end">t</text>
    </Diagram>
    <dl className="heat-readout">
      <div><dt>Переменный ток</dt><dd>{amount(varyingHeat)} Дж</dd></div>
      <div><dt>Постоянный ток</dt><dd>{amount(steadyHeat)} Дж</dd></div>
    </dl>
    <div className="lesson-reflection-control heat-window">
      <span id={timeId}>От начала периода</span><output>{timeLabel}</output>
      <Slider className="lesson-reflection-slider" min={0} max={8} step={1} value={[eighth]}
        onValueChange={([value]) => setEighth(value)}
        thumbProps={{ "aria-labelledby":timeId, "aria-valuetext":`${timeLabel}. Переменный ${amount(varyingHeat)} Дж, постоянный ${amount(steadyHeat)} Дж` }} />
    </div>
  </div>;
}

function WaveFields() {
  const x = 46, length = 266;
  const samples = [0.125, 0.375, 0.625, 0.875];
  return <div>
    <Diagram title="Снимок волны в один момент, два вида сбоку. Волна идёт вправо. Электрическое поле колеблется вдоль оси y, магнитное вдоль оси z. Их максимумы приходятся на одни и те же положения по оси x." viewBox="0 0 360 235">
      {[{ name:"Поле E", axis:"y", y:78, color:magneticForce }, { name:"Поле B", axis:"z", y:193, color:magneticField }].map(({name,axis,y,color}) =>
        <g key={axis}>
          <text x="95" y={y-49} fill={color}>{name}</text>
          <Arrow from={[x,y]} to={[330,y]} color="var(--magnetic-diagram-ink)" />
          <Arrow from={[x,y+30]} to={[x,y-31]} color="var(--magnetic-guide-ink)" />
          <text x="23" y={y-25} fill="var(--magnetic-guide-ink)">{axis}</text>
          <text x="340" y={y+6}>x</text>
          <polyline points={curve(100, t => [x + length*t, y - 31*Math.sin(4*Math.PI*t)])} fill="none" stroke={color} strokeWidth="2.8" />
          {samples.map(t => <Arrow key={t} from={[x+length*t,y]} to={[x+length*t,y-31*Math.sin(4*Math.PI*t)]} color={color} />)}
        </g>
      )}
      <path d={`M${x+length/8} 112V156 M${x+5*length/8} 112V156`} stroke="var(--magnetic-guide-ink)" strokeDasharray="4 4" fill="none" />
    </Diagram>
    <p className="magnetic-plot-key">Волна идёт вправо →</p>
  </div>;
}

function WaveCrossing() {
  const boundary = 166, centerY = 101;
  const crestsBefore = [61,121], crestsAfter = [176,216,256,296];
  const spatialWave = (start, stop, wavelength, amplitude) => curve(100, t => {
    const x = start + (stop-start)*t;
    return [x, centerY - amplitude*Math.sin(2*Math.PI*(x-boundary)/wavelength)];
  });
  return <Diagram title="На снимке длина волны слева от границы 600 нм, справа 400 нм. Частота по обе стороны одна и та же." viewBox="0 0 360 188">
    <rect className="wave-medium" x={boundary} y="10" width="175" height="169" rx="12" />
    <path d={`M${boundary} 12V177`} stroke="var(--magnetic-guide-ink)" strokeDasharray="5 5" />
    <path d={`M21 ${centerY}H335`} stroke="var(--magnetic-guide-ink)" strokeWidth="1.25" />
    <text x="88" y="34" textAnchor="middle">Вакуум</text><text x="253" y="34" textAnchor="middle">Среда</text>
    <polyline points={spatialWave(24,boundary,60,24)} fill="none" stroke={magneticForce} strokeWidth="3" />
    <polyline points={spatialWave(boundary,330,40,18)} fill="none" stroke={magneticField} strokeWidth="3" />
    {crestsBefore.map(x => <circle key={x} cx={x} cy={centerY-24} r="3.7" fill={magneticForce} />)}
    {crestsAfter.map(x => <circle key={x} cx={x} cy={centerY-18} r="3.7" fill={magneticField} />)}
    <path d="M61 131v9h60v-9 M216 131v9h40v-9" stroke="var(--magnetic-guide-ink)" strokeWidth="1.6" fill="none" />
    <text x="91" y="164" fill={magneticForce} textAnchor="middle">600 нм</text>
    <text x="236" y="164" fill={magneticField} textAnchor="middle">400 нм</text>
  </Diagram>;
}

const electricShare = p => Math.cos(2 * Math.PI * p / 100) ** 2;
const energyDisplay = new Intl.NumberFormat("ru", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const timeDisplay = new Intl.NumberFormat("ru", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const lcReading = p => {
  const electric = Math.round(200 * electricShare(p));
  return [electric, 200 - electric].map(v => energyDisplay.format(v / 10).padStart(4, "\u2007")).join(" + ") + " = 20 мДж";
};

function LcEnergies() {
  return <Observation name="Доля периода контура" duration={5600} initial={12.5} step={.5}
    stops={[0,12.5,25,37.5,50,62.5,75,87.5,100]} reading={p => `Время ${timeDisplay.format(p / 100)} T\n${lcReading(p)}`}>
    {p => <Diagram title="Энергии идеального контура за период. В начальный момент энергия электрического поля максимальна, через четверть периода максимальна магнитная, сумма постоянна." viewBox="0 0 360 225">
      <Axes xlabel="t" ylabel="W" />
      <path d="M52 53H305" stroke={muted} strokeDasharray="4 5" />
      {[.25,.5,.75,1].map(t => <path key={t} d={`M${52+250*t} 57V163`} stroke="#d1c0de" strokeDasharray="3 5" />)}
      <path d={`M${52+2.5*p} 48V163`} stroke={muted} strokeDasharray="3 3" />
      {[plum, teal].map((color, i) => {
        const y = phase => 163 - 110 * (i === 0 ? electricShare(phase) : 1 - electricShare(phase));
        return <g key={color}>
          <polyline points={curve(80, t => [52 + 250*t, y(t * 100)])} fill="none" stroke={color} strokeWidth="2.8" />
          <circle cx={52 + 2.5*p} cy={y(p)} r={i ? 4.5 : 7} fill={color} stroke="white" strokeWidth="1.5" />
        </g>;
      })}
      <text x="114.5" y="184" textAnchor="middle">T/4</text>
      <text x="177" y="184" textAnchor="middle">T/2</text>
      <text x="302" y="184" textAnchor="middle">T</text>
      <text x="28" y="214" fill={plum}>Электрическая</text>
      <text x="211" y="214" fill={teal}>Магнитная</text>
    </Diagram>}
  </Observation>;
}

const contourMoments = [
  { label: "0", charge: 1, current: 0, electric: 100, magnetic: 0 },
  { label: "T/8", charge: Math.SQRT1_2, current: Math.SQRT1_2, electric: 50, magnetic: 50 },
  { label: "T/4", charge: 0, current: 1, electric: 0, magnetic: 100 },
  { label: "T/2", charge: -1, current: 0, electric: 100, magnetic: 0 },
  { label: "3T/4", charge: 0, current: -1, electric: 0, magnetic: 100 },
];

function ContourMoments() {
  const [moment, setMoment] = useState(0);
  const {label,charge,current,electric,magnetic} = contourMoments[moment];
  const upper = charge > 0 ? "+" : "−";
  const lower = charge > 0 ? "−" : "+";
  const format = value => Math.abs(value) === Math.SQRT1_2 ? "≈0,71" : String(value).replace("-","−");
  const coil = "M264 53c-26 0-26 16 0 16c-26 0-26 16 0 16c-26 0-26 16 0 16c-26 0-26 16 0 16";
  return <div className="lesson-figure-experiment lesson-contour" data-nodrag>
    <RadioGroup value={String(moment)} onValueChange={value => setMoment(Number(value))}
      aria-label="Момент периода" className="lesson-experiment-options lesson-readout-options">
      {contourMoments.map(({label},index) => <RadioGroupItem key={label} value={String(index)}>{label}</RadioGroupItem>)}
    </RadioGroup>
    <Diagram title={`Контур в момент ${label}. Энергия электрического поля ${electric} процентов. Энергия магнитного поля ${magnetic} процентов.`} viewBox="0 18 360 129">
      <path d="M104 73V39H264V53 M104 99V133H264V117 M80 73H128 M80 99H128" fill="none" stroke="var(--magnetic-diagram-ink)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d={coil} fill="none" stroke="var(--magnetic-diagram-ink)" strokeWidth="2.6" strokeLinecap="round" />
      {charge !== 0 && <g fill={magneticForce} fontSize="22" fontWeight="650" textAnchor="middle">
        <text x="70" y="78">{upper}</text><text x="70" y="104">{lower}</text>
      </g>}
      {current !== 0 && <Arrow from={current > 0 ? [143,39] : [219,39]} to={current > 0 ? [219,39] : [143,39]} color={magneticDirection} outline={magneticPaper} />}
    </Diagram>
    <div className="contour-parts" aria-hidden="true"><span>Пластины</span><span>Катушка</span></div>
    <div aria-live="polite" aria-atomic="true">
      <dl className="lesson-contour-readings">
        <div><dt>Заряд q/qₘ</dt><dd>{format(charge)}</dd></div>
        <div><dt>Ток i/Iₘ</dt><dd>{format(current)}</dd></div>
      </dl>
      <p className="contour-energy-title">Доли энергии контура</p>
      <div className="lesson-contour-energy" aria-hidden="true"><span style={{width:`${electric}%`}} /></div>
      <ul className="lesson-contour-legend">
        <li><span>Электрическое поле</span><strong>{electric}%</strong></li>
        <li><span>Магнитное поле</span><strong>{magnetic}%</strong></li>
      </ul>
    </div>
  </div>;
}

// На логарифмической шкале видимый участок занимает около 2,5 % ширины.
// Его края, как и отметки примеров, ставим по длине волны в метрах.
const spectrumPosition = metres => `${-Math.log10(metres) / 12 * 100}%`;
const spectrumExamples = [
  { band: "Радиоволны", metres: 1, reading: "1 м" },
  { band: "Инфракрасное", metres: 1e-5, reading: "10 мкм" },
  { band: "Видимый свет", metres: 550e-9, reading: "550 нм" },
  { band: "Ультрафиолет", metres: 100e-9, reading: "100 нм" },
  { band: "Рентген", metres: 1e-10, reading: "0,1 нм" },
  { band: "Гамма-лучи", metres: 1e-12, reading: "1 пм" },
];

function Spectrum() {
  return <div className="spectrum-study">
    <p>Примеры длин волн в вакууме</p>
    <ol>
      {spectrumExamples.map(({ band, metres, reading }) => <li key={band}>
        <span>{band}</span><b>{reading}</b>
        <div className="spectrum-track" aria-hidden="true">
          <i style={{ left: spectrumPosition(metres) }} />
        </div>
      </li>)}
    </ol>
    <div className="spectrum-scale" aria-hidden="true">
      {["1 м", "1 мм", "1 мкм", "1 нм", "1 пм"].map(tick => <span key={tick}>{tick}</span>)}
    </div>
    <div className="spectrum-detail" style={{ "--red-edge": spectrumPosition(760e-9), "--violet-edge": spectrumPosition(380e-9) }}>
      <div className="spectrum-light" aria-hidden="true" />
      <div><span>760 нм</span><strong>Видимый свет</strong><span>380 нм</span></div>
    </div>
  </div>;
}

const waterCriticalAngle = Math.asin(3/4) * 180 / Math.PI;
const waterCriticalStep = Math.ceil(waterCriticalAngle);
const maxWaterIncidence = 75;

function Refraction() {
  const [step, setStep] = useState(30);
  // Insert the exact critical angle between the neighbouring integer settings.
  const atCritical = step === waterCriticalStep;
  const reflectedOnly = step > waterCriticalStep;
  const angle = atCritical ? waterCriticalAngle : step - Number(reflectedOnly);
  const radians = angle * Math.PI / 180;
  const sine = (4/3) * Math.sin(radians);
  const beta = atCritical ? Math.PI / 2 : reflectedOnly ? null : Math.asin(sine);
  const angleText = angle.toLocaleString("ru", {maximumFractionDigits:1}) + "°";
  const reading = atCritical ? "Предельный угол. Луч вдоль границы, 90°."
    : reflectedOnly ? "Полное внутреннее отражение."
    : angle === 0 ? "Угол преломления 0°. Отражённый луч идёт обратно."
    : `Угол преломления ${(beta * 180 / Math.PI).toLocaleString("ru",{maximumFractionDigits:1})}°.`;
  const middle = [180,96];
  const ray = (a, ySign, xSign, length) => [180 + xSign*length*Math.sin(a), 96 + ySign*length*Math.cos(a)];
  return <div className="lesson-reflection" data-nodrag>
    <Diagram title={`Луч из воды. Угол падения ${angleText}. ${reading}`} viewBox="0 0 360 192">
      <rect x="16" y="96" width="328" height="85" rx="12" fill="#cce2ed" />
      <path d="M16 96H344" stroke="#73899c" strokeWidth="1.5" />
      <path d="M180 18V174" stroke={muted} strokeDasharray="4 5" />
      <text x="169" y="36" textAnchor="end">Нормаль</text>
      <text x="22" y="81">Воздух</text><text x="22" y="122">Вода</text>
      {angle >= 12 && <path d={`M180 124A28 28 0 0 1 ${ray(radians,1,-1,28).join(" ")}`}
        fill="none" stroke={ochre} strokeWidth="1.5" />}
      <Arrow from={ray(radians,1,-1,75)} to={middle} color={ochre} />
      <g opacity={reflectedOnly || atCritical || angle === 0 ? 1 : .65}>
        <Arrow from={middle} to={ray(radians,1,1,84)} color={plum} dashed={angle === 0} />
      </g>
      {beta !== null && <Arrow from={middle} to={ray(beta,-1,1,atCritical ? 113 : 84)} color={teal} />}
      <circle cx="180" cy="96" r="3.4" fill={ink} />
    </Diagram>
    <div className="lesson-reflection-control">
      <p className="lesson-ray-reading" aria-live="polite">{reading}</p>
      <span>Угол падения</span><output>{angleText}</output>
      <Slider value={[step]} onValueChange={([value]) => setStep(value)} min={0} max={maxWaterIncidence + 1} step={1}
        className="lesson-reflection-slider" thumbProps={{"aria-label":"Угол падения из воды",
          "aria-valuemax":maxWaterIncidence,"aria-valuenow":Number(angle.toFixed(1)),"aria-valuetext":angleText}} />
      <Button type="button" variant="outline" className="lesson-critical-angle" onClick={() => setStep(waterCriticalStep)}>Выставить предельный угол</Button>
    </div>
  </div>;
}

function SphericalMirror() {
  const [type,setType] = useState("concave");
  const [distance,setDistance] = useState(40);
  const focal = type === "concave" ? 15 : -15;
  const imageState = lensState(focal,distance);
  const {atFocus,b,magnification} = imageState;
  const signedAmount = value => (value < 0 ? "−" : "+") + Math.abs(value).toLocaleString("ru", {maximumFractionDigits:1});
  const position = b > 0 ? "Действительное перед зеркалом" : "Мнимое за зеркалом";
  const orientation = magnification < 0 ? "Перевёрнутое" : "Прямое";
  const size = Math.abs(magnification);
  const sizeDescription = size > 1 ? "увеличенное" : size === 1 ? "того же размера" : "уменьшенное";
  return <div className="lesson-figure-experiment lesson-mirror-experiment" data-nodrag>
    <div className="mirror-setting">
      <ToggleGroup type="single" value={type} onValueChange={value => { if (value) setType(value); }}
        aria-label="Вид зеркала" className="lesson-experiment-options">
        <ToggleGroupItem value="concave">Вогнутое</ToggleGroupItem>
        <ToggleGroupItem value="convex">Выпуклое</ToggleGroupItem>
      </ToggleGroup>
      <span className="mirror-focal">Фокусное расстояние <b>{signedAmount(focal)} см</b></span>
    </div>
    <div className="mirror-setting mirror-setting-distance">
      <span>До зеркала <i>a</i></span>
      <ToggleGroup type="single" value={String(distance)} onValueChange={value => { if(value) setDistance(Number(value)); }}
        aria-label="От предмета до зеркала" className="lesson-experiment-options">
        {[40,15,10].map(value => <ToggleGroupItem key={value} value={String(value)}>{value} см</ToggleGroupItem>)}
      </ToggleGroup>
    </div>
    <MirrorPlate focal={focal} distance={distance} imageState={imageState} comparison />
    <div className="mirror-readout" role="status">
      {atFocus ? <p>Отражённые лучи параллельны. Изображение на конечном расстоянии не образуется.</p> : <>
        <p>{position}</p>
        <p className="mirror-image-description">{orientation}, {sizeDescription}</p>
        <dl>
          <div><dt>Расстояние b</dt><dd>{signedAmount(b)} см</dd></div>
          <div><dt>Увеличение m</dt><dd>{signedAmount(magnification)}</dd></div>
        </dl>
      </>}
    </div>
  </div>;
}

const shadowStations = [
  { id: "center", label: "Центр", y: 104 },
  { id: "edge", label: "У края", y: 155 },
  { id: "outside", label: "Снаружи", y: 191 },
];

const shadowReadings = {
  dark: "Преграда закрывает источник целиком. Здесь тень.",
  partial: "Видна часть источника. Здесь полутень.",
  lit: "Источник виден целиком. Эта точка освещена.",
};

function ShadowEdges() {
  const [source, setSource] = useState("wide");
  const [stationId, setStationId] = useState("edge");
  const station = shadowStations.find(item => item.id === stationId);
  const extended = source === "wide";
  const light = 52, blocker = 176, screen = 310, center = 104, edge = 29;
  const sourceEnds = extended ? [center-18,center+18] : [center,center];
  const project = (start, through) => through + (through-start)*(screen-blocker)/(blocker-light);
  const outerTop = project(sourceEnds[1],center-edge);
  const outerBottom = project(sourceEnds[0],center+edge);
  const innerTop = project(sourceEnds[0],center-edge);
  const innerBottom = project(sourceEnds[1],center+edge);
  const fraction = (blocker-light)/(screen-light);
  const fromScreen = y => (y - fraction * station.y) / (1 - fraction);
  // Project the edges of the obstacle back onto the source from the chosen point.
  const [occlusionStart, occlusionEnd] = [fromScreen(center-edge), fromScreen(center+edge)];
  const [top, bottom] = sourceEnds;
  const visible = [[top, Math.min(bottom, occlusionStart)], [Math.max(top, occlusionEnd), bottom]]
    .filter(([start, end]) => end > start);
  const span = visible.reduce((sum, [start, end]) => sum + end - start, 0);
  const outcome = extended ? (span === 0 ? "dark" : span < bottom-top ? "partial" : "lit")
    : (center >= occlusionStart && center <= occlusionEnd ? "dark" : "lit");
  const sample = visible[0];
  const beamStart = sample ? (sample[0]+sample[1])/2 : center;
  const beamEnd = outcome === "dark" ? [blocker, beamStart + fraction * (station.y - beamStart)] : [screen, station.y];
  return <div className="lesson-shadow" data-nodrag>
    <Diagram title={`${station.label}. ${shadowReadings[outcome]}`} viewBox="0 0 360 232">
      {extended ? <g>
        {/* Светящееся окно: x=87…135, y=153…249 на исходнике 256×384. */}
        <Prop name="panel-light" x={light - 111 * .375} y={top - 153 * .375} width={96} anchor="top-left" />
        <path d={`M${light} ${top}V${bottom}`} stroke="#ad96ad" strokeWidth="18" />
        {visible.map(([start, end]) => <path key={start} d={`M${light} ${start}V${end}`} stroke="#f1bd64" strokeWidth="18" />)}
      </g> : <OpticalLamp x={light} y={center} height={54} />}
      <path d={`M${blocker} ${center-edge} L${screen} ${innerTop} V${innerBottom} L${blocker} ${center+edge}Z`} fill="#bea9cd" />
      {extended && <path d={`M${blocker} ${center-edge}L${screen} ${outerTop}V${innerTop}Z M${blocker} ${center+edge}L${screen} ${outerBottom}V${innerBottom}Z`} fill="#e7d6df" />}
      <path d={`M${light} ${bottom}L${screen} ${outerTop} M${light} ${top}L${screen} ${outerBottom}`} stroke={ochre} strokeOpacity=".62" strokeWidth="1.5" fill="none" />
      {extended && <path d={`M${light} ${top}L${screen} ${innerTop} M${light} ${bottom}L${screen} ${innerBottom}`} stroke={ochre} strokeOpacity=".62" strokeWidth="1.5" fill="none" />}
      <path d={`M${screen} 13V198`} stroke="#ecd49d" strokeWidth="9" strokeLinecap="round" />
      <path d={`M${screen} ${outerTop}V${outerBottom}`} stroke="#b08fbc" strokeWidth="9" />
      <path d={`M${screen} ${innerTop}V${innerBottom}`} stroke="#59446d" strokeWidth="9" />
      <Prop name="shadow-screen" x={blocker} y={center} height={2*edge} />
      <g className="lesson-shadow-beam"><Arrow from={[light, beamStart]} to={beamEnd} color={teal} outline="#fdf6eb" /></g>
      {shadowStations.map(item => <circle key={item.id} cx={screen} cy={item.y}
        r={item.id === stationId ? 5 : 3} fill="#fff8ec" stroke={item.id === stationId ? teal : plum} strokeWidth={item.id === stationId ? 2.6 : 1.25} />)}
      <text x={light + 6} y="220" textAnchor="middle">Источник</text>
      <text x={blocker + 6} y="220" textAnchor="middle">Преграда</text>
      <text x={screen} y="220" textAnchor="middle">Экран</text>
    </Diagram>
    <div className="lesson-shadow-controls">
      <span>Источник света</span>
      <ToggleGroup type="single" value={source} onValueChange={value => { if (value) setSource(value); }}
        aria-label="Источник света" className="lesson-experiment-options lesson-shadow-options">
        <ToggleGroupItem value="point">Точечный</ToggleGroupItem>
        <ToggleGroupItem value="wide">Широкий</ToggleGroupItem>
      </ToggleGroup>
      <span>Точка на экране</span>
      <ToggleGroup type="single" value={stationId} onValueChange={value => { if (value) setStationId(value); }}
        aria-label="Точка на экране" className="lesson-experiment-options lesson-shadow-options">
        {shadowStations.map(item => <ToggleGroupItem key={item.id} value={item.id}>{item.label}</ToggleGroupItem>)}
      </ToggleGroup>
      <p className="lesson-experiment-result" data-lighting={outcome} aria-live="polite">{shadowReadings[outcome]}</p>
    </div>
  </div>;
}

function MirrorStep() {
  const mirror = 160, scale = 66, height = 84;
  return <Figure sheet="square" tone="lilac" className="lesson-figure-svg"
    title="За секунду человек подходит к зеркалу на полметра, изображение тоже приближается на полметра. Расстояние между ними уменьшается на метр.">
    <rect x={mirror} width="154" y="5" height="273" rx="12" fill="#ebe7f6" />
    <Prop name="mirror-edge" x={mirror} y={5} height={273} anchor="top" />
    <Label x={mirror} y={313} anchor="middle" text="Зеркало" size="small" halo={false} />
    {[{distance:1.5,y:114,label:"В начале",gap:"3 м"},{distance:1,y:262,label:"Через 1 с",gap:"2 м"}].map(({distance,y,label,gap}) => {
      const left = mirror-distance*scale, right = mirror+distance*scale;
      return <g key={distance}>
        <Label x={78} y={y-height-9} anchor="middle" text={label} size="small" halo={false} />
        <Prop name="student-profile" x={left} y={y} height={height} anchor="bottom" />
        <g opacity=".78">
          <Prop name="student-profile" x={right} y={y} height={height} anchor="bottom" flip />
          <rect x={right-25} y={y-height-6} width={50} height={height+10} rx="13"
            className={stroke.hair + " " + stroke.dash} stroke={palette.velocity} />
        </g>
        <path d={`M${left} ${y+8}v12H${right}v-12`} stroke={palette.muted} className={stroke.hair} />
        <rect x={mirror-31} y={y+6} width="62" height="29" rx="8" fill="#f3ecf6" />
        <Label x={mirror} y={y+27} anchor="middle" text={gap} color={palette.accent} halo={false} />
      </g>;
    })}
  </Figure>;
}

function LensConstruction({ solved = false, diverging = false, construction = 2 }) {
  const lens = solved ? 166 : 180;
  const axis = 103, object = solved ? 112 : 53, height = solved ? 24 : 36;
  const focal = solved ? 36 : diverging ? -56 : 56;
  const distance = lens - object;
  const {b:imageDistance,magnification} = lensState(focal,distance);
  const image = lens + imageDistance;
  const tip = axis - height*magnification;
  const upper = axis-height;
  const farEnd = 303;
  const nearEnd = lens+54;
  const afterImage = image+28;
  const imageTitle = solved
    ? "Предмет в 30 сантиметрах перед линзой. Экран в 60 сантиметрах за линзой. Изображение перевёрнуто и вдвое выше предмета."
    : diverging ? "Продолжения преломлённых лучей сходятся слева от рассеивающей линзы. Изображение мнимое, прямое и уменьшенное."
      : "Лучи сходятся справа от собирающей линзы на перевёрнутом действительном изображении.";
  const title = ["Луч проходит через центр линзы без отклонения.",
    "Второй луч идёт параллельно оси и преломляется в линзе. Найди пересечение.", imageTitle][construction];
  const end = diverging ? farEnd : solved ? image : afterImage;
  return <Figure title={title} sheet="standard" className="lesson-figure-svg">
    <path d={`M20 ${axis}H306`} stroke={palette.guide} className={`${stroke.hair} ${stroke.dash}`} />
    <Prop name={diverging ? "concave-lens" : "convex-lens"} x={lens} y={axis} height={158} />
    {solved && <path d={`M${image} 45V170`} stroke={palette.guide} className={stroke.bold} />}
    <KitArrow from={[object,upper]} to={[lens,axis]} color={palette.accent} kind="ray" />
    <path d={`M${lens} ${axis}L${end} ${axis + height*(end-lens)/distance}`} stroke={palette.accent} className={stroke.line} />
    {construction >= 1 && <>
      <path d={`M${object} ${upper}H${lens}`} stroke={palette.ray} className={stroke.line} />
      <KitArrow from={[lens,upper]} to={diverging ? [nearEnd,upper + height*(nearEnd-lens)/focal]
        : [end,upper + height*(end-lens)/focal]} kind="ray" />
      {diverging && <path d={`M${lens} ${upper}L${lens+focal} ${axis}`} stroke={palette.velocity} className={`${stroke.line} ${stroke.dash}`} />}
    </>}
    <KitArrow from={[object,axis]} to={[object,upper]} />
    {construction >= 2 && <KitArrow from={[image,axis]} to={[image,tip]} kind="velocity" dashed={diverging} />}
    <circle cx={lens} cy={axis} r="2.4" fill={palette.ink} />
    {[-1,1].map(side => {
      const x = lens + side * Math.abs(focal);
      return <g key={side}>
        <circle cx={x} cy={axis} r="3.5" fill={palette.ink} />
        <Label x={x} y={side < 0 ? 132 : 84} anchor="middle" text="$F$" size="small" halo={false} />
      </g>;
    })}
    <Label x={solved ? 88 : object} y={167} anchor="middle" color={palette.accent} text="Предмет" size="small" halo={false} />
    {solved ? <>
      <Label x={image} y={31} anchor="middle" color={palette.velocity} text="Экран" size="small" halo={false} />
      <path d={`M${object} 187H${image} M${object} 181V193 M${lens} 181V193 M${image} 181V193`} stroke={palette.guide} className={stroke.hair} />
      <Label x={(object+lens)/2} y={207} anchor="middle" text="30 см" size="small" halo={false} />
      <Label x={(lens+image)/2} y={207} anchor="middle" text="60 см" size="small" halo={false} />
    </> : construction >= 2 && !diverging && <circle cx={image} cy={tip} r="2" fill={palette.velocity} />}
  </Figure>;
}

function LensRays() {
  const [type,setType] = useState("converging");
  const [step,setStep] = useState(0);
  const diverging = type === "diverging";
  let reading;
  if (step === 0) reading = "Луч через центр линзы идёт прямо.";
  else if (step === 1) reading = diverging
    ? "Пунктир проходит через ближний фокус. Где он пересекает центральный луч?"
    : "Второй луч проходит через дальний фокус. Найди, где он встретит первый луч.";
  else reading = diverging ? "Мнимое изображение прямое, со стороны предмета."
    : "Действительное изображение перевёрнуто, за линзой.";
  return <div className="lesson-figure-experiment lens-build" data-nodrag>
    <ToggleGroup type="single" value={type} onValueChange={value => { if(value) setType(value); }}
      aria-label="Линза на схеме" className="lesson-experiment-options lens-type-options">
      <ToggleGroupItem value="converging">Собирающая</ToggleGroupItem>
      <ToggleGroupItem value="diverging">Рассеивающая</ToggleGroupItem>
    </ToggleGroup>
    <LensConstruction diverging={diverging} construction={step} />
    <ToggleGroup type="single" value={String(step)} onValueChange={value => { if(value !== "") setStep(Number(value)); }}
      aria-label="Шаг построения" className="lesson-experiment-options lens-build-stages">
      <ToggleGroupItem value="0" aria-label="Первый луч">1 луч</ToggleGroupItem>
      <ToggleGroupItem value="1">Два луча</ToggleGroupItem>
      <ToggleGroupItem value="2" aria-label="Изображение">Итог</ToggleGroupItem>
    </ToggleGroup>
    <p className="lesson-experiment-result" aria-live="polite">
      {reading}
    </p>
  </div>;
}

const loadRatios = [.25, .5, 1, 2, 3, 4, 6];

function LoadPower() {
  const [selected, setSelected] = useState(2);
  const ratio = loadRatios[selected];
  const x = 45, bottom = 143, scale = 97;
  const toX = ratio => x + 47 * ratio;
  const toY = value => bottom - scale * value;
  const normalizedPower = value => 4 * value / (1 + value)**2;
  const efficiency = value => value / (1 + value);
  const power = curve(120, t => {
    const ratio = 6 * t;
    return [toX(ratio), toY(normalizedPower(ratio))];
  });
  const efficiencyCurve = curve(120, t => {
    const ratio = 6 * t;
    return [toX(ratio), toY(efficiency(ratio))];
  });
  const percentage = value => `${Math.round(value*100)}%`;
  const powerText = percentage(normalizedPower(ratio));
  const efficiencyText = percentage(efficiency(ratio));
  const ratioText = ratio.toLocaleString("ru");
  return <div className="lesson-figure-experiment" data-nodrag>
    <Diagram title={`Отношение сопротивлений ${ratioText}. Мощность нагрузки ${powerText} от максимума, КПД ${efficiencyText}.`} viewBox="0 0 360 190">
      <Axes x={x} y={bottom} right={339} top={28} xlabel="R / r" />
      <path d={`M${x} ${toY(1)}H${toX(6)} M${x} ${toY(.5)}H${toX(6)}`} stroke={muted} strokeDasharray="3 5" opacity=".65" fill="none" />
      <path d={`M${toX(ratio)} 38V${bottom}`} stroke={muted} strokeWidth="1.6" strokeDasharray="4 4" fill="none" />
      <polyline points={power} stroke={ochre} strokeWidth="3" fill="none" />
      <polyline points={efficiencyCurve} stroke={teal} strokeWidth="3" fill="none" />
      <circle cx={toX(ratio)} cy={toY(normalizedPower(ratio))} r="5" fill={ochre} stroke="#fffdf9" strokeWidth="1.4" />
      <circle cx={toX(ratio)} cy={toY(efficiency(ratio))} r="5" fill={teal} stroke="#fffdf9" strokeWidth="1.4" />
      <text x={x-7} y={toY(1)+5} textAnchor="end">1</text>
      <text x={x-7} y={toY(.5)+5} textAnchor="end">½</text>
      <text x={toX(1)} y="165" textAnchor="middle">1</text>
      <text x="117" y="35" fill={ochre}>P / Pₘₐₓ</text>
      <text x="297" y="46" fill={teal}>КПД</text>
    </Diagram>
    <div className="lesson-reflection-control">
      <span>Отношение R/r</span><output>{ratioText}</output>
      <Slider value={[selected]} min={0} max={loadRatios.length-1} step={1} onValueChange={([value]) => setSelected(value)}
        className="lesson-reflection-slider" thumbProps={{"aria-label":"Отношение сопротивлений","aria-valuetext":ratioText}} />
    </div>
    <dl className="load-readout" aria-live="polite">
      <div><dt>От максимума мощности</dt><dd>{powerText}</dd></div>
      <div><dt>КПД источника</dt><dd>{efficiencyText}</dd></div>
    </dl>
  </div>;
}

function GratingOrders() {
  const center = 128;
  const grating = 164;
  const screen = 34;
  const toX = sine => center + (grating - screen) * sine / Math.sqrt(1 - sine * sine);
  const positions = [-.5, -.25, 0, .25, .5];
  return <Diagram title="Пять направлений главных максимумов от решётки. Центральный порядок прямо по оси. Второй порядок виден слева и справа под углами 30 градусов к оси." viewBox="0 0 258 222">
    <path d="M37 34H219" stroke={muted} strokeWidth="2.6" strokeLinecap="round" />
    {positions.map((sine, index) => {
      const secondOrder = Math.abs(sine) === .5;
      const color = secondOrder ? plum : muted;
      return <g key={sine}>
        <path d={`M${center} ${grating}L${toX(sine)} ${screen}`} stroke={color} strokeWidth={secondOrder ? 2.7 : 1.6} />
        <circle cx={toX(sine)} cy={screen} r={secondOrder ? 4.5 : 3} fill={color} />
        <text x={toX(sine)} y="23" textAnchor="middle" fontWeight={secondOrder ? 720 : 550} fill={secondOrder ? plum : ink}>{["−2", "−1", "0", "+1", "+2"][index]}</text>
      </g>;
    })}
    <path d="M128 117A47 47 0 0 1 151.5 123.3" fill="none" stroke={ochre} strokeWidth="2" />
    <text x="170" y="123" fill={ochre}>30°</text>
    <path d="M37 164H172" stroke={ink} strokeWidth="2" strokeDasharray="7 8" />
    <Arrow from={[128,215]} to={[128,172]} color={teal} />
    <text x="251" y="63" textAnchor="end" fill="#685176">Экран</text>
    <text x="252" y="171" textAnchor="end">Решётка</text>
    <text x="14" y="215" fill={teal}>Свет</text>
  </Diagram>;
}

function PhotonEnergyShare() {
  const energyInOneSecond = 12;
  return <div className="photon-energy-share">
    <p>Теперь сравни пучки одинаковой мощности. За секунду каждый передаёт <strong>{energyInOneSecond} эВ</strong>.</p>
    <dl>{[2, 3].map(energy => {
      const count = energyInOneSecond / energy;
      return <div key={energy}>
        <dt>Фотон {energy} эВ</dt><dd>{count} {count === 4 ? "фотона" : "фотонов"}</dd>
        <dd className="photon-energy-band" aria-hidden="true">
          {Array.from({length: count}, (_, index) => <span key={index} />)}
        </dd>
      </div>;
    })}</dl>
    <p>Цветной отрезок показывает энергию одного фотона. У фотона большей частоты отрезок длиннее.</p>
  </div>;
}

function PhotonMomentum() {
  const [surface,setSurface] = useState("absorber");
  const mirror = surface === "mirror";
  const reading = mirror ? "Зеркало получает импульс 2p вправо." : "Поглотитель получает импульс p вправо.";
  return <div className="lesson-figure-experiment" data-nodrag>
    <ToggleGroup type="single" value={surface} onValueChange={value => { if (value) setSurface(value); }}
      aria-label="Поверхность" className="lesson-experiment-options">
      <ToggleGroupItem value="absorber">Поглотитель</ToggleGroupItem>
      <ToggleGroupItem value="mirror">Зеркало</ToggleGroupItem>
    </ToggleGroup>
    <div className="photon-momentum-reading">
      <Diagram title={`Фотон падает перпендикулярно поверхности слева. ${reading}`} viewBox="0 0 260 162">
        {mirror ? <OpticalInstrument kind="plane" x={115} y={61} aperture={103} /> :
          <image className="photon-absorber" href="/art/optics/study/photo-cathode.webp" x="114.65" y="9" width="23" height="125" />}
        <Arrow from={[63,44]} to={[115,44]} color={ochre} />
        {mirror && <Arrow from={[115,82]} to={[63,82]} color={teal} />}
        <Arrow from={[115,153]} to={[mirror ? 219 : 167,153]} color={plum} />
      </Diagram>
      <dl className="photon-impact" aria-live="polite" aria-label="Проекции импульса на ось вправо">
        <div><dt>Фотон до</dt><dd>+p</dd></div>
        <div><dt>Фотон после</dt><dd>{mirror ? "−p" : "0"}</dd></div>
        <div><dt>Получила поверхность</dt><dd>{mirror ? "p − (−p) = 2p" : "p − 0 = p"}</dd></div>
      </dl>
    </div>
  </div>;
}

function PhotoThreshold() {
  const [work,setWork] = useState(photoWorkFunctions[0]);
  const threshold = work/photoPlanck;
  const otherWork = photoWorkFunctions.find(value => value !== work);
  const toX = f => 43+(f-3)*39;
  const bottom = 146, limit = 10;
  const readThreshold = threshold.toLocaleString("ru",{maximumFractionDigits:2});
  const line = (value,color,active) => {
    const start = toX(value/photoPlanck);
    const end = bottom-57*(photoPlanck*limit-value);
    return <g>
      <path d={`M${start} ${bottom} L${toX(limit)} ${end}`} stroke={color} strokeWidth={active ? 3.2 : 2}
        strokeDasharray={active ? undefined : "5 5"} strokeLinecap="round" fill="none" />
      {active && <circle cx={start} cy={bottom} r="5" fill={ochre} />}
    </g>;
  };
  return <div className="lesson-figure-experiment" data-nodrag>
    <p className="photo-axis-y">Максимальная энергия, эВ</p>
    <Diagram title={`Пороговая частота выбранного металла ${readThreshold} на десять в четырнадцатой степени герц.`} viewBox="0 14 360 170">
      <path d={`M43 39H${toX(threshold)}V${bottom}H43Z`} fill="#e4d9ee" />
      <Arrow from={[43,bottom]} to={[332,bottom]} color={ink} />
      <Arrow from={[43,bottom]} to={[43,28]} color={ink} />
      <text x="34" y="151" textAnchor="end">0</text>
      <text x="34" y="94" textAnchor="end">1</text>
      <path d="M43 89H314" stroke={muted} strokeDasharray="3 4" fill="none" opacity=".65" />
      {[4,6,8,10].map(f => <g key={f}>
        <path d={`M${toX(f)} 146v5`} stroke={muted} />
        <text x={toX(f)} y="171" textAnchor="middle">{f}</text>
      </g>)}
      {line(otherWork,teal,false)}
      {line(work,plum,true)}
    </Diagram>
    <p className="photo-axis-x">Частота, 10¹⁴ Гц</p>
    <ToggleGroup type="single" value={String(work)} onValueChange={value => { if (value) setWork(Number(value)); }}
      aria-label="Работа выхода" className="lesson-experiment-options">
      {photoWorkFunctions.map(value => <ToggleGroupItem key={value} value={String(value)}>{value.toLocaleString("ru")} эВ</ToggleGroupItem>)}
    </ToggleGroup>
    <p className="lesson-experiment-result" aria-live="polite">Порог {readThreshold} · 10¹⁴ Гц</p>
  </div>;
}

function PolarizedPaper() {
  return <div className="polarized-paper">
    <Diagram title="Отрицательно заряженный шарик смещает связанные заряды в бумаге. Ближе к шарику оказываются положительные стороны молекул, дальше отрицательные. Бумага остаётся нейтральной." viewBox="0 0 360 162">
      <LessonProp name="polarized-balloon-v1" x={0} y={30} width={154} height={112} />
      <text x="75" y="94" textAnchor="middle" className="polarized-balloon-sign">−</text>
      <path d="M190 51L316 57L320 138L181 129Z" className="electric-paper-sheet" />
      {[76,107].map(y => [222,280].map(x => <g className="electric-dipoles" key={x+"-"+y}>
        <line x1={x - 11.5} y1={y} x2={x + 11.5} y2={y} className="electric-dimension" />
        <circle cx={x - 11.5} cy={y} r="10" className="electric-charge electric-charge-warm" />
        <circle cx={x + 11.5} cy={y} r="10" className="electric-charge electric-charge-cool" />
        <text x={x - 11.5} y={y + 6} textAnchor="middle" className="electric-sign">+</text>
        <text x={x + 11.5} y={y + 6} textAnchor="middle" className="electric-sign">−</text>
      </g>))}
    </Diagram>
    <div className="polarized-paper-labels"><span>Шарик</span><span>Бумага</span></div>
  </div>;
}

const hydrogenLevels = [
  {n:3, wavelength:656, color:"#ff8c82", tint:"#f7ddd5"},
  {n:4, wavelength:486, color:"#88e6df", tint:"#d7f0e9"},
  {n:5, wavelength:434, color:"#93acff", tint:"#e5e9fc"},
  {n:6, wavelength:410, color:"#cd9dff", tint:"#eedff8"},
];
const hydrogenEnergy = n => -13.6 / n ** 2;

function AtomLevels() {
  const [selected,setSelected] = useState("3");
  const chosen = hydrogenLevels.find(item => item.n === Number(selected));
  const X = wavelength => (wavelength - 400) / 280 * 100;
  const Y = energy => 30 - energy * 44;
  const originY = Y(hydrogenEnergy(chosen.n));
  const targetY = Y(hydrogenEnergy(2));
  const energy = (hydrogenEnergy(chosen.n) - hydrogenEnergy(2)).toLocaleString("ru",{minimumFractionDigits:2,maximumFractionDigits:2});
  return <div className="hydrogen-bench" style={{"--photon":chosen.color,"--photon-wash":chosen.tint}} data-nodrag>
    <ToggleGroup type="single" value={selected} onValueChange={value => { if (value) setSelected(value); }}
      aria-label="Переход водорода" className="hydrogen-controls">
      {hydrogenLevels.map(({n,tint}) => <ToggleGroupItem key={n} value={String(n)} style={{"--line-tint":tint}}>{n} → 2</ToggleGroupItem>)}
    </ToggleGroup>
    <div className="hydrogen-readout">
      <Diagram title={`Энергетические уровни водорода. Переход с уровня ${chosen.n} на уровень 2.`} viewBox="0 0 300 196">
        <path d="M38 184V29" stroke={muted} strokeWidth="1.5" />
        <text x="49" y="20">E, эВ</text>
        {[0,-1,-2,-3].map(e => <g key={e}>
          <path d={`M33 ${Y(e)}H43`} stroke={muted} strokeWidth="1.5" />
          <text x="27" y={Y(e)+5} textAnchor="end">{e === 0 ? "0" : "−" + Math.abs(e)}</text>
        </g>)}
        <path d={`M49 ${targetY}H227`} stroke={plum} strokeWidth="2.6" />
        <text x="237" y={targetY+5}>n = 2</text>
        {hydrogenLevels.map(({n}) => <path key={n} d={`M49 ${Y(hydrogenEnergy(n))}H227`} stroke={muted} strokeWidth="1.4" />)}
        <path d={`M49 ${originY}H227`} stroke={plum} strokeWidth="2.6" />
        <text x="237" y={originY+5}>n = {chosen.n}</text>
        <g className="hydrogen-transition">
          <Arrow from={[156,originY+2]} to={[156,targetY-3]} color="#724577" outline="#f7eff8" />
        </g>
      </Diagram>
      <div className="hydrogen-spectrum">
        <div className="hydrogen-lines" aria-hidden="true">
          {hydrogenLevels.map(line => <i key={line.n} data-selected={line.n === chosen.n || undefined}
            style={{left:`${X(line.wavelength)}%`,"--line":line.color}} />)}
        </div>
        <div className="hydrogen-scale" aria-hidden="true"><span>400 нм</span><span>680 нм</span></div>
        <div className="hydrogen-measure" role="status">
          <p><b>{chosen.wavelength} нм</b><span>Длина волны</span></p>
          <p><b>{energy} эВ</b><span>Энергия фотона</span></p>
        </div>
      </div>
    </div>
  </div>;
}

function StoppingEnergy() {
  const electronEnergy = 3.2;
  const [volts,setVolts] = useState(0);
  const remaining = Math.max(0,electronEnergy-1.6*volts);
  const stopped = volts >= 2;
  const x = 42, length = 275, bottom = 141, up = value => bottom-value*30;
  const ending = stopped ? x+length*2/volts : x+length;
  const voltage = volts.toLocaleString("ru");
  const reading = stopped ? "Фототок исчез. Запирающее напряжение 2 В."
    : `Электрон долетает. Остаток энергии ${remaining.toLocaleString("ru",{maximumFractionDigits:2})} · 10⁻¹⁹ Дж.`;
  return <div className="lesson-figure-experiment" data-nodrag>
    <p className="photo-axis-y">Кинетическая энергия, 10⁻¹⁹ Дж</p>
    <Diagram title={`Тормозящее напряжение ${voltage} вольта. ${reading}`} viewBox="0 13 360 167">
      <path d={`M${x} ${bottom}H${x+length} M${x} 27V${bottom}`} stroke={muted} strokeWidth="1.5" fill="none" />
      <path d={`M${x} ${up(electronEnergy)}H${x+length}`} stroke={muted} strokeDasharray="4 4" fill="none" />
      <text x="31" y={up(electronEnergy)+5} textAnchor="end">3,2</text>
      <text x="31" y={bottom+5} textAnchor="end">0</text>
      <path d={`M${ending} ${up(remaining)}V${bottom}`} stroke={teal} strokeWidth="1.6" strokeDasharray="4 4" fill="none" />
      <Arrow from={[x,up(electronEnergy)]} to={[ending,up(remaining)]} color={plum} />
      <circle cx={ending} cy={up(remaining)} r="4.4" fill={teal} />
      <text x={x} y="167" textAnchor="middle">Старт</text>
      <text x="332" y="167" textAnchor="end">Коллектор</text>
    </Diagram>
    <p className="photo-axis-x">Положение между электродами</p>
    <div className="lesson-reflection-control">
      <span>Тормозящее напряжение</span><output>{voltage} В</output>
      <Slider value={[volts]} min={0} max={3} step={.5} onValueChange={([value]) => setVolts(value)}
        className="lesson-reflection-slider" thumbProps={{"aria-label":"Тормозящее напряжение","aria-valuetext":`${voltage} В`}} />
      <p className="lesson-ray-reading" aria-live="polite">{reading}</p>
    </div>
  </div>;
}

function Reflection() {
  const [angle, setAngle] = useState(35);
  const radians = angle * Math.PI / 180;
  const contact = [180, 158];
  const endpoint = (radius, side) => [contact[0] + side * radius * Math.sin(radians), contact[1] - radius * Math.cos(radians)];
  const [lx, ly] = endpoint(47, -1), [rx, ry] = endpoint(47, 1);
  return <div className="lesson-reflection" data-nodrag>
    <Diagram title={`Луч падает под углом ${angle} градусов к нормали и отражается под тем же углом.`} viewBox="0 -20 360 235">
      <LessonProp name="mirror-edge" x={170} y={16} width={16} height={304} fit="none" transform="rotate(90 180 168)" />
      <path d="M 28 158 H 332" stroke={plum} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="180" x2="180" y1="21" y2="158" stroke={muted} strokeWidth="1.5" strokeDasharray="5 5" />
      <path d="M 180 144 H 194 V 158" fill="none" stroke={muted} strokeWidth="1.4" />
      <Arrow from={endpoint(132, -1)} to={contact} color={ochre} />
      <Arrow from={contact} to={endpoint(angle ? 132 : 119, 1)} color={teal} dashed={angle === 0} />
      {angle > 0 && <g fill="none" strokeWidth="1.6">
        <path d={`M ${lx} ${ly} A 47 47 0 0 1 180 111`} stroke={ochre} />
        <path d={`M 180 111 A 47 47 0 0 1 ${rx} ${ry}`} stroke={teal} />
      </g>}
      <text x="180" y="9" textAnchor="middle" fill={ink}>Нормаль</text>
      <text x="180" y="198" textAnchor="middle" fill={ink}>Зеркало</text>
    </Diagram>
    <div className="lesson-reflection-control">
      <dl className="lesson-mirror-angles">
        <div><dt>Падение</dt><dd>{angle}°</dd></div>
        <div><dt>Отражение</dt><dd>{angle}°</dd></div>
      </dl>
      <Slider value={[angle]} min={0} max={70} step={5} onValueChange={([value]) => setAngle(value)}
        className="lesson-reflection-slider" thumbProps={{ "aria-label": "Угол падения", "aria-valuetext": `${angle}°` }} />
    </div>
  </div>;
}

const figures = {
  route: PlatformWalk,
  "walk-plots": PlatformWalk,
  meeting: Meeting,
  "right-triangle": RightTriangle,
  "projection-axis": ProjectionAxis,
  "lift-braking": ({ figure }) => <LiftForceComparison {...figure.study} />,
  "elevator-scale": ElevatorScale,
  "falling-support": FallingSupport,
  "gravity-distance": GravityDistance,
  "unit-cube": UnitCube,
  "signed-area": SignedArea,
  "reversal-area": ReversalArea,
  "stop-timeline": StopTimeline,
  "return-ride": ReturnRide,
  "river-crossing": RiverCrossing,
  "position-slope": PositionSlope,
  "catch-up": CatchUp,
  "travel-times": TravelTimes,
  "trial-readings": TrialReadings,
  "cup-scale": CupScale,
  "rounding-scale": RoundingScale,
  "water-readings": WaterReadings,
  "cat-displacement": CatDisplacement,
  "velocity-turn": VelocityTurn,
  "train-speeds": TrainSpeeds,
  "tangent-release": TangentRelease,
  "radio-delay": RadioDelay,
  "muon-path": MuonPath,
  "platform-departure": PlatformDeparture,
  "acceleration-area": AccelerationArea,
  "train-distance": TrainDistance,
  projectile: DropComparison,
  "train-frames": TrainFrameScene,
  "bicycle-gap": BicycleGapScene,
  "toss-height": TossHeight,
  "ball-pass": BallPass,
  "ball-angle": BallAngle,
  "horizontal-throw": HorizontalThrow,
  cycle: HarmonicTrack,
  tangent: CircularMotionStudy,
  "rotation-arc": RotationArc,
  "record-paths": RecordPaths,
  "moment-lever": MomentLever,
  spanner: Spanner,
  "moving-pulley": MovingPulley,
  "plumb-whale": BalanceMobile,
  lever: LeverReading,
  "wave-pulse": WavePulse,
  "heat-engine": EngineHeatFlow,
  "gas-energy-budget": GasEnergyBudget,
  "heat-or-compression": HeatOrCompression,
  "isobaric-energy": IsobaricEnergy,
  "kelvin-scale": KelvinScale,
  "thermal-cycle": ThermalCycle,
  "rail-joint": RailJoint,
  "expansion-plate": ExpansionPlate,
  "thermometer-trial": ThermometerTrial,
  "thermal-gas-speed": ThermalGasComparison,
  "thermal-overflow": ThermalOverflow,
  depth: Depth,
  vessels: Vessels,
  "hydraulic-lift": HydraulicLift,
  "pool-pressure": PoolPressure,
  "brake-work": BrakeWork,
  "oscillation-budget": OscillationBudget,
  "pendulum-lengths": PendulumStudy,
  "swing-response": SwingResponse,
  "energy-exchange": EnergyExchangePlot,
  "floating-block": FloatingBlock,
  "floating-fraction": FloatingFraction,
  "balance-edge": BalanceEdge,
  "bending-strip": BendingStrip,
  "tyre-mark": TyreMark,
  "static-friction": StaticFriction,
  "friction-ramp": FrictionRamp,
  "rope-pull": RopeTrial,
  "crate-forces": CrateForces,
  "spring-marks": SpringMarks,
  "third-law": GravityPair,
  "cart-run": CartRun,
  "cube-inertia": CubeInertia,
  "steel-sections": SteelSections,
  "push-and-coast": PushAndCoast,
  "braking-train": BrakingTrain,
  "coupled-blocks": CoupledBlocks,
  "book-forces": BookForces,
  "standing-string": StandingString,
  "crest-intervals": CrestIntervals,
  "sound-density": SoundDensity,
  collisions: CollisionBench,
  accommodation: AccommodationScene,
  "impact-pulse": ImpactPulse,
  "pendulum-impact": PendulumImpact,
  flux: Flux,
  "magnet-coil": MagnetCoil,
  melting: Melting,
  "heat-capacity": HeatCapacity,
  "ice-balance": IceBalance,
  "dew-point": DewPoint,
  "cooling-jar": CoolingJar,
  "condensate-mass": MassComparison,
  "ice-remaining": MassComparison,
  "gas-work": GasWork,
  "gas-work-ramp": GasWorkRamp,
  "isochoric-heating": IsochoricHeating,
  "heating-stages": HeatingStages,
  "gas-coordinates": GasCoordinates,
  "gas-state-instrument": GasStateInstrument,
  "mixed-circuit": MixedCircuit,
  "circuit-equivalent": CircuitEquivalent,
  echo: Echo,
  "gas-piston": GasPiston,
  "gas-molecules": GasMolecules,
  "gas-mixing": GasMixing,
  "gas-readings": GasReadings,
  "wall-collision": WallCollision,
  "wall-pressure-trial": WallPressureTrial,
  "reaction-ledger": ReactionLedger,
  "point-field": PointField,
  "probe-charge": ProbeCharge,
  "field-addition": FieldAddition,
  "orbit-comparison": OrbitComparison,
  "roller-blind": RollerBlind,
  "power-lifts": PowerLifts,
  "vapor-balance": VaporBalance,
  "process-boundary": ProcessBoundary,
  "refraction-fronts": RefractionFronts,
  "potential-routes": PotentialRoutes,
  "suspended-charge": ElectricForceBalance,
  "polarized-paper": PolarizedPaper,
  potential: Potential,
  "equipotential-move": EquipotentialMove,
  "plate-gap": PlateGap,
  "ohm-slope": OhmSlope,
  "ohm-slope-comparison": OhmSlopeComparison,
  "branch-break": LampCircuit,
  "series-lamps": LampCircuit,
  "coulomb-forces": CoulombForces,
  "charge-through-section": ChargeThroughSection,
  "copper-wires": CopperWires,
  branch: Branch,
  meters: Meters,
  "source-circuit": SourceCircuit,
  "battery-under-load": BatteryUnderLoad,
  "terminal-voltage": TerminalVoltage,
  "power-bars": PowerBars,
  "dielectric-energy": DielectricEnergy,
  "work-signs": WorkSigns,
  "kinetic-comparison": KineticComparison,
  "incline-choice": InclineChoice,
  "braking-distances": BrakingDistances,
  "load-power": LoadPower,
  "compass-turn": CompassTurn,
  ampere: Ampere,
  "wire-projection": WireProjection,
  lorentz: Lorentz,
  "spiral-in-field": SpiralInField,
  "moving-loop": MovingLoop,
  inductor: Inductor,
  "inductor-trace": InductorTrace,
  "induced-slope": InducedSlope,
  "lc-generator": LcGenerator,
  "lc-transformer": LcTransformer,
  "lc-power-line": LcPowerLine,
  "lc-periods": LcPeriods,
  "lc-damping": LcDamping,
  "lc-resonance": LcResonance,
  "lc-energies": LcEnergies,
  "contour-moments": ContourMoments,
  "equal-heating": EqualHeating,
  "wave-fields": WaveFields,
  "wave-crossing": WaveCrossing,
  spectrum: Spectrum,
  refraction: Refraction,
  "spherical-mirror": SphericalMirror,
  "mirror-concave": () => <MirrorPlate focal={15} distance={40} imageState={lensState(15,40)} />,
  "mirror-step": MirrorStep,
  "shadow-edges": ShadowEdges,
  "lens-rays": LensRays,
  "lens-screen": () => <LensConstruction solved />,
  "eye-focus": EyeCorrection,
  "interference-phase": InterferencePhase,
  "grating-orders": GratingOrders,
  "slit-width": SlitWidth,
  "light-clock": LightClock,
  "particle-energy": ParticleEnergy,
  "photon-count": PhotonCount,
  "photon-energy-share": PhotonEnergyShare,
  "photon-momentum": PhotonMomentum,
  "photo-threshold": PhotoThreshold,
  "photo-current": PhotoEmission,
  "stopping-energy": StoppingEnergy,
  "atom-levels": AtomLevels,
  "gold-foil": ScatteringBench,
  "hydrogen-isotopes": HydrogenIsotopes,
  "mass-difference": MassDifference,
  "nuclear-balance": NuclearBalance,
  "reaction-energy-change": ReactionEnergyChange,
  "decay-products": DecayProducts,
  "half-life": HalfLife,
  "half-life-steps": HalfLifeSteps,
  reflection: Reflection,
};

export const lessonFigureKinds = Object.keys(figures);
const warnedKinds = new Set();

export function LessonFigure({ figure, heading, experimentJournal }) {
  const Drawing = figures[figure?.kind];
  if (!Drawing) {
    if (process.env.NODE_ENV !== "production" && !warnedKinds.has(figure?.kind)) {
      warnedKinds.add(figure?.kind);
      console.warn(`LessonFigure: unknown figure kind ${JSON.stringify(figure?.kind)}`);
    }
    return null;
  }
  return <figure className="lesson-figure" data-figure={figure.kind}>
    <Drawing figure={figure} heading={heading} experimentJournal={experimentJournal} />
    {figure.caption && <figcaption>{figure.kind === "mirror-concave" && <h3>Ход лучей</h3>}<Rich text={figure.caption} /></figcaption>}
  </figure>;
}
