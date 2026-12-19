import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, Play, Pause, RotateCcw, StepForward } from "lucide-react";
import { Link } from "react-router-dom";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Rich } from "@/components/shared/Tex";
import { T as MOTION_DURATION, useClock } from "@/components/shared/MotionModel";
import { trackUnique } from "@/lib/game";
import { gasState, circuitState, lensState, motionState, motionTrack, waveState } from "@/lib/studyModels";
import { LensBench, projectLensImage } from "./LensBench";
import { CircuitBench, CircuitBranchSwitch, CircuitViews } from "./CircuitBench";
import { IsothermPlot } from "./GasProcesses";
import { LessonProp } from "./LessonArt";
import "./instrument-stage.css";
import "./study-labs.css";
import "./study-figures.css";

const numberFormat = new Intl.NumberFormat("ru", { maximumFractionDigits: 4 });
const n = (v, digits = 1) => numberFormat.format(Number(v.toFixed(digits)) || 0);
const Control = memo(function Control({ label, value, unit, min, max, step = 1, dir, onChange, onCommit }) {
  const id = useId();
  const reading = `${n(value, 2)} ${unit}`;
  return <div className="lab-control">
    <label id={id}>{label}<output>{reading}</output></label>
    <Slider thumbProps={{"aria-labelledby":id,"aria-valuetext":reading}} value={[value]} min={min} max={max} step={step} dir={dir}
      onValueChange={([next]) => onChange(next)} onValueCommit={onCommit} />
  </div>;
});
function Readout({ title, value, unit }) { return <div><dt>{title}</dt><dd>{value}<span>{unit}</span></dd></div>; }
const gasCompression = { temperature: 300, from: 20 };

function Gas({ changed }) {
  const [temperature, setTemperature] = useState(gasCompression.temperature);
  const [volume, setVolume] = useState(gasCompression.from);
  const pressure = gasState(temperature, volume).pressureKpa;
  const before = gasState(gasCompression.temperature, gasCompression.from).pressureKpa;

  return <>
    <IsothermPlot temperature={temperature} volume={volume} reference={gasCompression} />
    <dl className="lab-readouts gas-law-readouts">
      <div><dt>В начале <span>{gasCompression.from} л, {gasCompression.temperature} К</span></dt><dd>{n(before)} <span>кПа</span></dd></div>
      <div><dt>Сейчас <span>{volume} л, {temperature} К</span></dt><dd>{n(pressure)} <span>кПа</span></dd></div>
    </dl>
    <div className="lab-controls">
      <Control label="Объём" value={volume} unit="л" min={5} max={30} onChange={setVolume} onCommit={changed} />
      <Control label="Температура" value={temperature} unit="К" min={200} max={500} step={10} onChange={setTemperature} onCommit={changed} />
    </div>
    <p className="lab-caption">{temperature === gasCompression.temperature
      ? volume === gasCompression.from ? "На каждой кривой температура газа постоянна."
        : "Точки на одной кривой. При постоянной температуре произведение давления на объём сохраняется."
      : volume === gasCompression.from ? "Объём прежний. Отношение давлений равно отношению температур в кельвинах."
        : "Изменились и объём, и температура. Давление определяется отношением температуры в кельвинах к объёму."}
      {" "}В цилиндре 1 моль идеального газа. В расчёте R = 8,31 Дж/(моль·К).</p>
  </>;
}
function Circuit({ changed, initial }) {
  const [mode, setMode] = useState("parallel");
  const [view, setView] = useState("bench");
  const [closed, setClosed] = useState(false);
  const [voltage, setVoltage] = useState(initial?.voltage ?? 12);
  const [r1, setR1] = useState(initial?.r1 ?? 4);
  const [r2, setR2] = useState(initial?.r2 ?? 8);
  const switchId = useId();
  const parallel = mode === "parallel";
  const reading = circuitState(voltage, r1, r2, parallel, closed);

  return <div className="circuit-workbench">
    {parallel && <CircuitViews view={view} onChange={setView} />}
    <CircuitBench parallel={parallel} closed={closed} voltage={voltage} r1={r1} r2={r2}
      switchId={switchId} view={view} values={[reading.current, reading.i1, reading.i2].map(value => n(value, 2))} />
    {parallel && <CircuitBranchSwitch id={switchId} closed={closed}
      onChange={value => { setClosed(value); changed(); }} />}
    <p className="lab-caption" role="status">{!parallel
      ? <>В цепи один путь. Через оба резистора идёт одинаковый ток {n(reading.current, 2)} А, а напряжения на них в сумме дают {voltage} В.</>
      : closed
        ? <>Ток до развилки {n(reading.current, 2)} А складывается из токов двух ветвей. Напряжение на каждом резисторе равно {voltage} В.</>
        : <>Вторая ветвь разомкнута. Весь ток {n(reading.current, 2)} А проходит через первый резистор.</>}</p>
    <details className="instrument-settings" data-nodrag>
      <summary>Параметры цепи</summary>
      <ToggleGroup type="single" className="lab-modes" value={mode} aria-label="Соединение резисторов"
        onValueChange={value => { if (value) { setMode(value); changed(); } }}>
        <ToggleGroupItem value="parallel">Параллельно</ToggleGroupItem>
        <ToggleGroupItem value="series">Последовательно</ToggleGroupItem>
      </ToggleGroup>
      <div className="lab-controls">
        <Control label="Напряжение источника" value={voltage} unit="В" min={2} max={24} onChange={setVoltage} onCommit={changed} />
        <Control label="Сопротивление R₁" value={r1} unit="Ом" min={2} max={20} onChange={setR1} onCommit={changed} />
        <Control label="Сопротивление R₂" value={r2} unit="Ом" min={2} max={20} onChange={setR2} onCommit={changed} />
      </div>
      <dl className="lab-readouts">
        <Readout title="Сопротивление цепи" value={n(reading.resistance, 2)} unit="Ом" />
        <Readout title="Напряжения U₁ / U₂" value={n(reading.u1, 2) + " / " + n(reading.u2, 2)} unit="В" />
      </dl>
    </details>
  </div>;
}
const lensObservations = {
  parallel: ["Лучи параллельны", "При расстоянии до предмета, равном фокусному, пятна на листе остаются порознь по всей скамье."],
  virtual: ["Мнимое изображение", "Пунктир сходится у прямой стрелки со стороны предмета."],
  virtualOutside: ["Мнимое изображение за краем рисунка", "Слева сходятся продолжения лучей. Подвинь предмет ближе к линзе, чтобы увидеть пересечение."],
  sharp: ["Резкое изображение", "Лучи сходятся на листе у вершины перевёрнутой стрелки."],
  nearestMark: ["Почти резкое изображение", "Лист на ближайшем делении шкалы. Точное расстояние до изображения дробное."],
  out: ["Изображение дальше шкалы", "Лучи встретятся за концом скамьи. Передвинь предмет дальше от линзы, чтобы вернуть изображение на шкалу."],
  belowPaper: ["Вершина изображения ниже листа", "Даже на расчётном расстоянии лист слишком короток для всей стрелки."],
  further: ["Экран перед изображением", "Лучи ещё не сошлись. Если отодвинуть экран до точки их встречи, пятно станет резким."],
  nearer: ["Экран за изображением", "Лучи уже пересеклись и снова разошлись. Резкое изображение находится ближе к линзе."],
};
const screenObservations = ["sharp", "nearestMark", "further", "nearer"];

function Lens({ changed, initial }) {
  const [mode, setMode] = useState("converging");
  const [focus, setFocus] = useState(initial?.focal ?? 20);
  const [distance, setDistance] = useState(initial?.distance ?? 40);
  const screenLimit = 100;
  const [screen, setScreen] = useState(() => {
    const position = Math.round(lensState(focus, distance).b);
    return position >= 10 && position <= screenLimit ? position : 40;
  });
  const focal = mode === "converging" ? focus : -focus;
  const image = lensState(focal, distance);
  const projected = projectLensImage(image);
  const screenAtImage = image.b > 0 && Math.round(image.b) === screen;
  const sharp = screenAtImage && projected.onPaper;
  let phase;
  if (image.atFocus) phase = "parallel";
  else if (image.b < 0) phase = projected.onBench ? "virtual" : "virtualOutside";
  else if (Math.round(image.b) > screenLimit) phase = "out";
  else if (!projected.onPaper) phase = "belowPaper";
  else if (sharp) phase = Math.abs(image.b - screen) < 1e-6 ? "sharp" : "nearestMark";
  else phase = screen < image.b ? "further" : "nearer";
  const [settledPhase, setSettledPhase] = useState(phase);
  // Hold feedback near the image plane so it does not flash during adjustment.
  // A different optical regime is signalled as soon as the rays change.
  useEffect(() => {
    const timer = setTimeout(() => setSettledPhase(phase), 135);
    return () => clearTimeout(timer);
  }, [phase]);
  const observation = screenObservations.includes(phase) && screenObservations.includes(settledPhase)
    ? settledPhase : phase;
  const [verdict, explanation] = lensObservations[observation];
  const markBelowPaper = phase === "belowPaper" && projected.onBench;

  return <div className="lens-workbench">
    <LensBench focal={focal} distance={distance} screen={screen} image={image} projected={projected} sharp={sharp} markBelowPaper={markBelowPaper}
      description={`${verdict}. ${explanation}`} />
    {markBelowPaper && <div className="lens-miss-key">
      <span>Край листа</span>
      <span>Вершина</span>
    </div>}
    <div className="lab-controls lens-positions">
      <Control label="Предмет от линзы" value={distance} unit="см" min={5} max={90} dir="rtl"
        onChange={setDistance} onCommit={changed} />
      <Control label="Экран от линзы" value={screen} unit="см" min={10} max={screenLimit}
        onChange={setScreen} onCommit={changed} />
    </div>
    <div className="lens-observation" data-sharp={["sharp", "nearestMark"].includes(observation)} data-at-focus={image.atFocus}>
      <p className="lens-verdict" role="status">{verdict}</p>
      <span className="lens-reading" aria-label="Расстояние до изображения">
        b = {image.atFocus ? "∞" : n(image.b, 1) + " см"}
      </span>
      <p>{explanation}</p>
    </div>
    <details className="instrument-settings" data-nodrag>
      <summary>{mode === "diverging" ? "Рассеивающая линза" : "Собирающая линза"} · {focal < 0 ? "−" : "+"}{focus} см</summary>
      <ToggleGroup type="single" className="lab-modes" value={mode} aria-label="Вид линзы"
        onValueChange={value => { if (value) { setMode(value); changed(); } }}>
        <ToggleGroupItem value="converging">Собирающая</ToggleGroupItem>
        <ToggleGroupItem value="diverging">Рассеивающая</ToggleGroupItem>
      </ToggleGroup>
      <Control label="Модуль фокусного расстояния" value={focus} unit="см" min={10} max={30}
        onChange={setFocus} onCommit={changed} />
      <dl className="lab-readouts"><Readout title="Увеличение m"
        value={image.atFocus ? "—" : n(image.magnification, 2)} unit="" /></dl>
    </details>
  </div>;
}
function Wave({ changed }) {
  const reduce = useReducedMotion();
  const [speed,setSpeed] = useState(20), [frequency,setFrequency] = useState(1), [amplitude,setAmplitude] = useState(.4);
  const [running, setRunning] = useState(false);
  const [quarter, setQuarter] = useState(0);
  const time = useRef(0);
  const wave = useRef(null), point = useRef(null);
  const clip = useId();
  const s = waveState(speed, frequency);
  const periodWidth = s.wavelength * 14;
  const line = useMemo(() => {
    // Include a full period to the left so translation never reveals an edge.
    const span = 560 + periodWidth;
    const steps = Math.ceil(24 * span / periodWidth);
    return Array.from({ length: steps + 1 }, (_, index) => {
      const x = index / steps * span - periodWidth;
      const y = 150 - amplitude * 110 * Math.sin(2 * Math.PI * x / periodWidth);
      return `${index ? "L" : "M"}${(50 + x).toFixed(2)},${y.toFixed(2)}`;
    }).join(" ");
  }, [amplitude, periodWidth]);

  const displacement = useCallback(phase => amplitude * Math.sin(2 * Math.PI * (140 / periodWidth - phase)), [amplitude, periodWidth]);
  const paint = useCallback(phase => {
    const curve = wave.current, marker = point.current;
    if (!curve || !marker) return;
    curve.setAttribute("transform", `translate(${phase * periodWidth} 0)`);
    marker.setAttribute("transform", `translate(0 ${150 - 110 * displacement(phase)})`);
  }, [displacement, periodWidth]);
  useLayoutEffect(() => {
    paint(reduce ? quarter / 4 : time.current * frequency % 1);
  }, [paint, frequency, quarter, reduce]);
  useEffect(() => {
    if (!running || reduce) return undefined;
    let frame, previous;
    const tick = now => {
      time.current += Math.min((now - (previous ?? now)) / 1000, .05);
      previous = now;
      paint(time.current * frequency % 1);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, reduce, frequency, paint]);

  const sample = displacement(quarter / 4);

  return <>
    <div className="lab-visual lab-wave-visual">
      <div className="lab-wave-legend" aria-hidden="true">
        <span><i />Лента на верёвке</span><span>Волна вправо →</span>
      </div>
      <svg viewBox="0 47 640 230" className="lab-wave-plot" role="img"
        aria-label={`Поперечная волна длиной ${n(s.wavelength, 2)} м. Лента поднимается и опускается у отметки 10 м.`}>
        <defs><clipPath id={clip}><rect x="50" y="54" width="560" height="187" /></clipPath></defs>
        <path className="lab-axis" d="M50 150H610" />
        <path className="lab-medium-track" d="M190 56V253" />
        <g clipPath={`url(#${clip})`}><path ref={wave} className="lab-curve" d={line} /></g>
        <g ref={point} className="lab-wave-sample" transform="translate(0 150)">
          <LessonProp name="wave-ribbon" x={178} y={-8} width={22} height={50} />
          <circle className="lab-point" cx="190" r="6" />
        </g>
      </svg>
      <div className="lab-wave-ticks" aria-hidden="true"><span>0</span><span>20</span><span>40 м</span></div>
      <dl className="lab-wave-readouts">
        <div><dt>Длина волны λ</dt><dd>{n(s.wavelength, 2)} <span>м</span></dd></div>
        <div><dt>Период T</dt><dd>{n(s.period, 2)} <span>с</span></dd></div>
      </dl>
    </div>
    <div className="lab-playback lab-wave-playback">
      {reduce
        ? <Button variant="secondary" aria-label="На четверть периода вперёд" onClick={() => setQuarter(value => (value + 1) % 4)}>
            <StepForward />Шаг на ¼T
          </Button>
        : <Button variant="secondary" onClick={() => setRunning(value => !value)}>
            {running ? <Pause /> : <Play />}{running ? "Пауза" : "Запустить"}
          </Button>}
      <Button variant="ghost" onClick={() => {
        time.current = 0;
        setQuarter(0);
        paint(0);
      }}><RotateCcw />В начало</Button>
      {reduce && <span className="wave-displacement" role="status">Смещение ленты {n(Math.abs(sample) < 0.005 ? 0 : sample, 2)} м</span>}
    </div>
    <div className="lab-controls">
      <Control label="Скорость волны" value={speed} unit="м/с" min={10} max={50} step={5} onChange={setSpeed} onCommit={changed} />
      <Control label="Частота" value={frequency} unit="Гц" min={.5} max={5} step={.5} onChange={setFrequency} onCommit={changed} />
    </div>
    <details className="instrument-settings" data-nodrag>
      <summary>Амплитуда · {n(amplitude)} м</summary>
      <Control label="Амплитуда" value={amplitude} unit="м" min={.1} max={.7} step={.1} onChange={setAmplitude} onCommit={changed} />
    </details>
    <p className="lab-caption">За один период гребень проходит {n(s.wavelength, 2)} м. Лента за это время возвращается к прежней высоте. Масштаб по вертикали увеличен.</p>
  </>;
}
const motionPlotWidth = 640;

function motionMarkers(v0, a, project) {
  const byPosition = new Map();
  for (let second = 0; second <= MOTION_DURATION; second++) {
    const { x } = motionState(v0, a, second);
    if (!byPosition.has(x)) byPosition.set(x, []);
    byPosition.get(x).push(second);
  }

  return [...byPosition.entries()].sort(([left], [right]) => left - right).map(([position, seconds]) => {
    const label = seconds.length === MOTION_DURATION + 1 ? `0–${MOTION_DURATION}` : seconds.join(" и ");
    const minor = seconds.length === 1 && seconds.every(second => second > 3 && second < MOTION_DURATION && second !== 5);
    return { x: project(position), label, minor, position, repeated: seconds.length > 1 };
  });
}

const MotionRuler = memo(function MotionRuler({ markers }) {
  return <>
    <path className="lab-axis" d="M40 240H610" />
    {markers.map(({ x }) => <circle key={x} cx={x} cy="240" r="4" className="lab-tick" />)}
  </>;
});

const MotionRulerLabels = memo(function MotionRulerLabels({ markers }) {
  const labels = useRef(null);
  useLayoutEffect(() => {
    const root = labels.current;
    const marks = [...root.querySelectorAll(".lab-motion-time-label")];
    const fit = () => {
      const width = root.clientWidth;
      if (!width) return;
      // Measure the rendered text to include the browser's minimum font size.
      const boxes = marks.map(mark => mark.getBoundingClientRect());
      const lineHeight = Math.ceil(Math.max(...boxes.map(box => box.height))) + 6;
      const laneEnds = [];
      marks.forEach((mark, index) => {
        const item = mark.parentElement;
        const center = Number(item.dataset.markX) * width / motionPlotWidth;
        const start = Math.max(0, Math.min(center - boxes[index].width / 2, width - boxes[index].width));
        const freeLane = laneEnds.findIndex(end => start >= end + 6);
        const lane = freeLane < 0 ? laneEnds.length : freeLane;
        item.style.setProperty("--label-left", `${start}px`);
        item.style.setProperty("--label-top", `${7 + lane * lineHeight}px`);
        laneEnds[lane] = start + boxes[index].width;
      });
      root.style.height = `${7 + laneEnds.length * lineHeight}px`;
    };
    fit();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", fit);
      return () => window.removeEventListener("resize", fit);
    }
    const observer = new ResizeObserver(fit);
    observer.observe(root);
    marks.forEach(mark => observer.observe(mark));
    return () => observer.disconnect();
  }, [markers]);

  return <ol className="lab-motion-time-labels" ref={labels} aria-label="Время у меток положения">
    {markers.filter(mark => !mark.minor).map(({ x, label, position, repeated }) => <li key={x} data-mark-x={x}
      style={{ "--mark-position": `${x / motionPlotWidth * 100}%` }}>
      <span className="lab-motion-time-label">{label}</span>
      <span className="sr-only"> {repeated ? "секунд" : "с"}, координата {n(position, 2)} м</span>
    </li>)}
  </ol>;
});

function motionReading(v0, a, t) {
  if (a === 0) return v0 === 0
    ? "Тележка остаётся в начальной точке."
    : "Скорость постоянна. За равные промежутки времени тележка проходит равные пути.";
  if (a > 0) return "Скорость растёт. С каждой секундой тележка проходит всё больший путь.";
  if (v0 === 0) return t === 0
    ? "Тележка пока стоит в начале отсчёта. Ускорение направлено влево."
    : "Тележка разгоняется влево. Координата отрицательна, путь растёт.";

  const stopTime = -v0 / a;
  if (stopTime > MOTION_DURATION) return "Скорость уменьшается. За время показа тележка ещё не успеет остановиться.";
  if (t < stopTime) return "Тележка ещё движется вправо. Отрицательное ускорение уменьшает её скорость.";
  const stop = motionState(v0, a, stopTime);
  return <>При t = {n(stopTime, 2)} с тележка остановилась в точке {n(stop.x, 2)} м.{" "}
    {t > stopTime ? "Теперь координата убывает, а пройденный путь растёт." : "В этот миг проекция скорости равна нулю."}</>;
}

function Motion({ changed, initial }) {
  const reduce = useReducedMotion();
  const [v0, setV0] = useState(initial?.startSpeed ?? 0);
  const [a, setA] = useState(initial?.acceleration ?? 2);
  const cart = useRef(null), point = useRef(null), arrow = useRef(null), drawFrame = useRef(null);
  const {t, timeRef, playing, setPlaying, seek} = useClock([], {
    loop:false, resetOnChange:false, autoPlay:false, drawFrame, rate:2,
  });
  useEffect(() => { if (reduce && playing) setPlaying(false); }, [reduce, playing, setPlaying]);

  const { track, project, markers, distances } = useMemo(() => {
    const track = motionTrack(v0, a, MOTION_DURATION);
    const max = Math.max(10, track.max);
    const project = x => 72 + (x - track.min) / (max - track.min) * 496;
    return {
      track,
      project,
      markers: motionMarkers(v0, a, project),
      distances: [1, 2, 3].map(second => n(track.distance(second - 1, second), 2)),
    };
  }, [v0, a]);
  const { v, x } = motionState(v0, a, t);
  const path = track.distance(0, t);
  const velocity = n(v, 2);
  // Match the direction to the sample shown on the dial, even at the reversal.
  const direction = Math.sign(v);
  const coordinate = n(x, 4), distance = n(path, 4);
  const vmax = Math.max(1, Math.abs(v0), Math.abs(motionState(v0, a, MOTION_DURATION).v));
  useLayoutEffect(() => {
    const draw = time => {
      const state = motionState(v0, a, time);
      const pointX = project(state.x);
      cart.current.setAttribute("transform", `translate(${pointX} 0)`);
      point.current.setAttribute("cx", pointX);
      arrow.current.setAttribute("visibility", direction ? "visible" : "hidden");
      if (!direction) return;
      const tip = Math.max(20, Math.min(620, pointX + direction * Math.max(12, Math.abs(state.v) / vmax * 160)));
      arrow.current.setAttribute("d", `M${pointX} 72H${tip}m${-direction * 10} -6l${direction * 10} 6 ${-direction * 10} 6`);
    };
    drawFrame.current = draw;
    draw(timeRef.current);
    return () => { drawFrame.current = null; };
  }, [v0, a, project, timeRef, vmax, direction]);

  return <>
    <div className="lab-visual lab-motion-visual">
      <p aria-hidden="true">Время у меток, с</p>
      <svg viewBox={`0 32 ${motionPlotWidth} 216`} role="img" aria-label={`Тележка на рельсе. Метки показывают, где она была каждую секунду. В момент ${n(t)} с координата ${coordinate} м, пройдено ${distance} м, проекция скорости ${velocity} м/с.`}>
        <path className="lab-motion-rail" d="M28 127H620" />
        <g ref={cart} className="lab-motion-cart">
          <path className="lab-motion-register" d="M0 130V240" />
          <LessonProp name="purple-cart" x={-65} y={78} width={130} height={49} />
        </g>
        <MotionRuler markers={markers} />
        <circle ref={point} className="lab-point" cy="240" r="9" />
        <path ref={arrow} className="lab-direction" />
      </svg>
      <MotionRulerLabels markers={markers} />
    </div>
    <div className="lab-playback">
      <Button variant="secondary" disabled={Boolean(reduce)} onClick={() => setPlaying(value => !value)}>
        {playing ? <Pause /> : <Play />}{playing ? "Пауза" : t === MOTION_DURATION ? "Ещё раз" : "Пуск"}
      </Button>
      <Button variant="ghost" onClick={() => seek(0)}><RotateCcw />В начало</Button>
      {reduce && <span>Можно менять время вручную.</span>}
    </div>
    <div className="lab-motion-time">
      <Control label="Время" value={t} unit="с" min={0} max={MOTION_DURATION} step={0.1} onChange={seek} onCommit={changed} />
    </div>
    <div className="lab-motion-instants" role="group" aria-label="Сравнить положение в три момента времени">
      {[4, 5, 6].map(second => <Button key={second} type="button" variant="ghost"
        aria-pressed={!playing && t === second} onClick={() => { seek(second); changed(); }}>{second} с</Button>)}
    </div>
    <dl className="lab-readouts lab-motion-readouts">
      <Readout title="Координата" value={coordinate} unit="м" />
      <Readout title="Весь путь" value={distance} unit="м" />
      <Readout title="Проекция скорости" value={velocity} unit="м/с" />
    </dl>
    <p className="lab-caption" role="status">{motionReading(v0, a, t)}</p>
    <div className="lab-controls lab-motion-parameters">
      <Control label="Начальная скорость" value={v0} unit="м/с" min={0} max={20} onChange={setV0} onCommit={changed} />
      <Control label="Ускорение" value={a} unit="м/с²" min={-4} max={4} step={0.5} onChange={setA} onCommit={changed} />
    </div>
    <div className="lab-motion-intervals">
      <p>Путь за каждую из первых трёх секунд</p>
      <dl className="lab-readouts">
        {distances.map((distance, index) => <Readout key={index} title={`${index + 1}-я секунда`} value={distance} unit="м" />)}
      </dl>
    </div>
  </>;
}
export function StudyLab({ block, lesson }) {
  const Lab = {gas:Gas,circuit:Circuit,lens:Lens,wave:Wave,motion:Motion}[block.lab];
  const [example, setExample] = useState(0);
  const [intro, ...followUp] = block.paragraphs ?? [];
  const practice = block.practice && new URLSearchParams({ task: block.practice.taskId, from: "lesson-lab" });
  return <>
    <h2 id="lesson-step-title" className="lesson-step-title">{block.title}</h2>
    {intro && <p className="lesson-paragraph lesson-lead"><Rich text={intro} /></p>}
    <section className={"study-lab lab-"+block.lab} aria-label={block.title}>
      {Lab && <Lab key={example} initial={block.initial} changed={()=>trackUnique("model",lesson.slug+":"+block.id)} />}
      {Lab && <Button type="button" className="lab-restore" variant="ghost" onClick={() => setExample(value => value + 1)}>
        <RotateCcw aria-hidden="true" />Вернуть условия примера
      </Button>}
      {followUp.length > 0 && <aside className="lab-follow-up">
        {followUp.map(p => <p key={p}><Rich text={p} /></p>)}
      </aside>}
      {practice && <Button asChild variant="secondary" className="lab-practice-link">
        <Link to={"/trainer/" + lesson.slug + "?" + practice}>{block.practice.label}<ArrowRight size={16} aria-hidden="true" /></Link>
      </Button>}
    </section>
  </>;
}
