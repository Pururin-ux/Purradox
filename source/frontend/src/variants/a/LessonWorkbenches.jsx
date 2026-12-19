import { useCallback, useId, useMemo, useRef, useState } from "react";
import { Focus, MoveUpLeft, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { collisionState, rlStep } from "@/lib/studyModels";
import { useTouchPress } from "@/lib/useTouchPress";
import { LessonArtwork, LessonProp } from "./LessonArt";
import { PhysicsArrow } from "./PhysicsArrow";
import { useExperimentObservations, useLessonTrial } from "./useLessonTrial";

const decimal = (value, digits) => value.toFixed(digits).replace(".", ",");
const impactAt = 0.5;
const trackDuration = 1.75;
const cartWidth = 112;
// The painted bumper faces are inset from the edges of the cart images.
const coupledSpacing = 110.55;
const firstCartStart = 100;
const trackScale = 55;
const initialSpeed = 2;
const cartMass = 0.5;
const secondCartStart = firstCartStart + impactAt * initialSpeed * trackScale + coupledSpacing;
const impactModes = [
  { id: "elastic", label: "Упругий", afterLabel: "После упругого", restitution: 1 },
  { id: "sticky", label: "Со сцепкой", afterLabel: "После сцепки", restitution: 0 },
].map(mode => ({ ...mode, result: collisionState(cartMass, cartMass, initialSpeed, 0, mode.restitution) }));
const afterImpact = time => time >= impactAt;

function RailCart({ elementRef, x, velocity, name }) {
  return <g ref={elementRef} transform={`translate(${x} 91)`}>
    <LessonProp name={name} x={-cartWidth / 2} y={-14} width={cartWidth} height={42} fit="xMidYMin meet" />
    {velocity > 0 && <g className="impact-speed-vector">
      <PhysicsArrow from={[-18, -34]} to={[-18 + velocity * 36, -34]} color="#ffe1a9" />
    </g>}
  </g>;
}

export function CollisionBench({ experimentJournal }) {
  const title = useId();
  const [mode, setMode] = useState("elastic");
  const redCart = useRef(null), purpleCart = useRef(null);
  const { v1, v2, momentum, finalMomentum, initialEnergy, finalEnergy } = impactModes.find(item => item.id === mode).result;
  const drawFrame = useCallback(time => {
    const travel = Math.max(0, time - impactAt) * trackScale;
    const left = firstCartStart + Math.min(time, impactAt) * initialSpeed * trackScale + v1 * travel;
    const right = secondCartStart + v2 * travel;
    redCart.current.setAttribute("transform", `translate(${left} 91)`);
    purpleCart.current.setAttribute("transform", `translate(${right} 91)`);
  }, [v1, v2]);
  const { time, playing, complete, launch, seek } = useLessonTrial(trackDuration, { drawFrame, readAt: afterImpact });
  const press = useTouchPress(playing);
  const after = afterImpact(time);
  const observed = useExperimentObservations(experimentJournal, after ? mode : null);

  function selectMode(value) {
    if (!value || value === mode) return;
    seek(0);
    setMode(value);
  }

  const velocities = [after ? v1 : initialSpeed, after ? v2 : 0];

  return <section className="impact-bench" aria-labelledby={title} data-nodrag>
    <header className="impact-head">
      <div><h3 id={title}>Скорости тележек</h3><p>Тележки по 0,50 кг. Трением пренебрегаем.</p></div>
      <ToggleGroup className="impact-options" type="single" value={mode} onValueChange={selectMode} aria-label="Вид столкновения">
        {impactModes.map(item => <ToggleGroupItem key={item.id} value={item.id}>{item.label}</ToggleGroupItem>)}
      </ToggleGroup>
    </header>
    <div className="impact-stage">
      <svg className="impact-rail" viewBox="0 0 520 156" role="img"
        aria-label={`Коралловая: ${velocities[0]} м/с. Фиолетовая: ${velocities[1]} м/с. Направление вправо.`}>
        <LessonProp name="impact-rail" x={0} y={0} width={520} height={156} />
        <RailCart elementRef={redCart} x={firstCartStart} velocity={velocities[0]} name="red-cart" />
        <RailCart elementRef={purpleCart} x={secondCartStart} velocity={velocities[1]} name="purple-cart" />
      </svg>
    </div>
    <div className="impact-velocities" aria-hidden="true">
      <span><i />Коралловая <b>{velocities[0]} м/с</b></span>
      <span><i />Фиолетовая <b>{velocities[1]} м/с</b></span>
    </div>
    <div className="impact-run">
      <Button type="button" className="impact-launch" onClick={launch} aria-disabled={playing || undefined} {...press}>
        {complete ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
        {playing ? "Опыт идёт" : complete ? "Ещё раз" : "Запустить"}
      </Button>
      <p>{impactModes.every(item => observed.includes(item.id)) ? "Импульс пары один и тот же. При сцепке энергия движения уменьшилась вдвое." : "В таблице останутся результаты обоих ударов."}</p>
    </div>
    <table className="impact-ledger">
      <caption>Импульс <var>Pₓ</var> и кинетическая энергия <var>Eₖ</var> пары</caption>
      <thead><tr>
        <th scope="col">Момент</th>
        <th scope="col" aria-label="Импульс, килограмм-метры в секунду"><var>Pₓ</var> <small>кг·м/с</small></th>
        <th scope="col" aria-label="Кинетическая энергия, джоули"><var>Eₖ</var> <small>Дж</small></th>
      </tr></thead>
      <tbody>
        <tr><th scope="row">До удара</th><td>{decimal(momentum, 2)}</td><td>{decimal(initialEnergy, 2)}</td></tr>
        {impactModes.map(item => {
          const shown = observed.includes(item.id) || (item.id === mode && after);
          return <tr key={item.id} data-observed={shown || undefined}>
            <th scope="row">{item.afterLabel}</th>
            <td>{shown ? decimal(item.result.finalMomentum, 2) : "—"}</td>
            <td>{shown ? decimal(item.result.finalEnergy, 2) : "—"}</td>
          </tr>;
        })}
      </tbody>
    </table>
    <span className="sr-only" role="status">{after ? `После удара. Коралловая ${v1} м/с, фиолетовая ${v2} м/с. Импульс: ${decimal(finalMomentum, 2)} килограмм-метра в секунду. Кинетическая энергия: ${decimal(finalEnergy, 2)} джоуля.` : ""}</span>
  </section>;
}

const U = 6, R = 3, tMax = 120, traceHeight = 58;
const plotSize = 360;
const traces = [0.6, 1.2].map(inductance => Array.from({ length: tMax + 1 }, (_, tick) => rlStep(U, R, inductance, tick / 100)));
const ticks = [0, 60, 120];
const plots = [
  { key: "current", title: "Ток", unit: "А", max: U / R },
  { key: "emfMagnitude", title: "Модуль ЭДС", unit: "В", max: U },
];
const traceX = tick => tick * plotSize / tMax;
const traceY = (value, max) => 5 + traceHeight * (1 - value / max);

function TraceLane({ name, unit, kind, max, samples, pick }) {
  const value = samples[pick][kind];
  const path = useMemo(() => samples.map((sample, i) =>
    `${i ? "L" : "M"}${traceX(i)} ${traceY(sample[kind], max).toFixed(2)}`).join(" "), [samples, kind, max]);
  return <div className="coil-lane" data-lane={kind}>
    <div className="coil-lane-label"><span><i aria-hidden="true" />{name}, {unit}</span><b className="coil-reading">{decimal(value, 2)} {unit}</b></div>
    <div className="coil-plot-row" aria-hidden="true">
      <div className="coil-axis-range"><span>{max}</span><span>0</span></div>
      <div className="coil-plot">
        <svg viewBox={`0 0 ${plotSize} ${traceHeight + 10}`} preserveAspectRatio="none">
          <path d={ticks.map(tick => `M${traceX(tick)} 5V${traceHeight + 5}`).join(" ")} className="coil-gridline" />
          <path d={[0, 0.5, 1].map(fraction => `M0 ${traceY(fraction * max, max)}H${plotSize}`).join(" ")} className="coil-gridline" />
          <path d={path} className="coil-curve" />
          <path d={`M${traceX(pick)} 2V${traceHeight + 8}`} className="coil-cursor" />
        </svg>
        <i className="coil-dot" style={{left:`${pick / tMax * 100}%`,top:`${traceY(value, max) / (traceHeight + 10) * 100}%`}} />
      </div>
    </div>
  </div>;
}

export function InductorTrace() {
  const title = useId(), timeLabel = useId();
  const [coil, setCoil] = useState("0.6");
  const [tick, setTick] = useState(20);
  const samples = traces[coil === "0.6" ? 0 : 1];
  const sample = samples[tick];
  const time = decimal(tick / 100, 2);
  return <section className="coil-bench" aria-labelledby={title} data-nodrag>
    <header className="coil-header">
      <div><h3 id={title}>После замыкания</h3><p>Источник 6 В и резистор 3 Ом</p></div>
      <img src="/art/lesson-plates/coil.webp" className="coil-prop" width="91" height="46" alt="" />
    </header>
    <div className="coil-screen">
      {plots.map(plot => <TraceLane key={plot.key} name={plot.title} unit={plot.unit} kind={plot.key}
        max={plot.max} samples={samples} pick={tick} />)}
      <div className="coil-time-scale" aria-hidden="true"><span>0</span><span>0,6</span><span>1,2 с</span></div>
    </div>
    <div className="coil-control">
      <div>
        <div className="coil-time-label"><span id={timeLabel}>С момента замыкания</span><b>{time} с</b></div>
        <Slider className="coil-slider" min={0} max={tMax} step={1} value={[tick]} onValueChange={([value]) => setTick(value)}
          thumbProps={{"aria-labelledby":timeLabel,"aria-valuetext":`${time} с, ток ${decimal(sample.current, 2)} А, модуль ЭДС ${decimal(sample.emfMagnitude, 2)} В`}} />
      </div>
      <RadioGroup className="coil-options" value={coil} onValueChange={setCoil} aria-label="Индуктивность катушки">
        <RadioGroupItem value="0.6">0,6 Гн</RadioGroupItem>
        <RadioGroupItem value="1.2">1,2 Гн</RadioGroupItem>
      </RadioGroup>
    </div>
    <p className="coil-instruction">Оставь время прежним и поменяй катушку. С какой ток растёт медленнее?</p>
  </section>;
}

export function AccommodationScene({ figure }) {
  const [lookFar, setLookFar] = useState(false);
  const pictureSizes = "(max-width: 740px) calc(100vw - 76px), 675px";
  return <div className="focus-bench" data-far={lookFar} data-nodrag>
    <div className="focus-picture">
      <LessonArtwork art={figure.near} sizes={pictureSizes} decorative={lookFar} />
      <LessonArtwork art={figure.near} className="focus-near-detail" sizes={pictureSizes} decorative />
      <LessonArtwork art={figure.far} className="focus-far" sizes={pictureSizes} decorative={!lookFar} />
    </div>
    <div className="focus-footer">
      <div className="focus-observation" role="status">
        <b>{lookFar ? "Взгляд вдаль" : "Взгляд вблизи"}</b>
        <span>{lookFar ? "Огонёк отчётливый, края треугольника расплылись." : "Треугольник резкий, огонёк за окном расплывается."}</span>
      </div>
      <Button type="button" className="focus-action" onClick={() => setLookFar(previous => !previous)}>
        {lookFar ? <Focus aria-hidden="true" /> : <MoveUpLeft aria-hidden="true" />}
        {lookFar ? "Взглянуть на карточку" : "Посмотреть в окно"}
      </Button>
    </div>
  </div>;
}
