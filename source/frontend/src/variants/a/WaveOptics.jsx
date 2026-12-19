import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import "./wave-optics.css";

const traces = [
  ["Первая волна", "first"],
  ["Вторая волна", "second"],
  ["Сумма", "sum"],
];
const wave = Array.from({ length: 81 }, (_, index) => Math.sin(index * Math.PI / 20));
const amplitudes = [[1, 1, 2], [1, -1, 0]].map(steps =>
  steps.map(amplitude => wave.map((value, index) => `${3 * index},${24 - 10 * amplitude * value}`).join(" "))
);

export function InterferencePhase() {
  const [phase, setPhase] = useState("zero");
  const cancelled = phase === "half";
  const result = cancelled ? "Суммарное поле равно нулю. Здесь тёмная полоса." : "Амплитуда удвоилась. Здесь светлая полоса.";
  return <div className="interference-comparison" data-nodrag>
    <ToggleGroup type="single" value={phase} onValueChange={next => { if (next) setPhase(next); }}
      className="lesson-experiment-options" aria-label="Разность хода">
      <ToggleGroupItem value="zero">В фазе</ToggleGroupItem>
      <ToggleGroupItem value="half">Разность хода λ/2</ToggleGroupItem>
    </ToggleGroup>
    <div className="interference-reading">
      <div className="interference-traces" aria-hidden="true">
        {traces.map(([label, name], index) => <div className="interference-trace" data-wave={name} key={name}>
          <span>{label}</span>
          <svg viewBox="0 0 240 48" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 24H240" className="interference-baseline" />
            <path d="M30 3V45" className="interference-instant" />
            <polyline points={amplitudes[Number(cancelled)][index]} data-wave-line={name} />
          </svg>
        </div>)}
        <span className="interference-time">Время →</span>
      </div>
      <div className="interference-screen" aria-hidden="true">
        <div className="interference-screen-patch" data-cancelled={cancelled} />
        <span>Точка на экране</span>
      </div>
    </div>
    <p className="wave-reading" role="status">{result}</p>
  </div>;
}

const wavelength = .00055;
const distance = 1500;
const halfScreen = 14;
const slitWidths = [100, 150, 200, 250, 300, 350, 400];
const toDrawX = mm => 170 + mm * 9.6;
const plotBottom = 115;
const plotHeight = 84;

function slitPattern(micrometres) {
  const width = micrometres / 1000;
  const minimum = distance * Math.tan(Math.asin(wavelength / width));
  const samples = Array.from({ length: 141 }, (_, index) => index / 5 - halfScreen);
  const points = [...samples, -minimum, minimum].sort((a, b) => a - b).map(mm => {
    const phase = Math.PI * width * mm / (wavelength * Math.hypot(mm, distance));
    const intensity = phase === 0 ? 1 : (Math.sin(phase) / phase) ** 2;
    return { x: toDrawX(mm), intensity, offset: (mm + halfScreen) / (2 * halfScreen) };
  });
  return {
    band: (2 * minimum).toFixed(1).replace(".", ","),
    bounds: [-minimum, minimum].map(toDrawX),
    light: `linear-gradient(90deg,${points.map(({ intensity, offset }) =>
      `rgba(199,236,147,${Math.sqrt(intensity).toFixed(3)}) ${(100 * offset).toFixed(3)}%`
    ).join(",")})`,
    plot: points.map(({ x, intensity }) => `${x.toFixed(2)},${(plotBottom - plotHeight * intensity).toFixed(2)}`).join(" "),
  };
}

const patterns = Object.fromEntries(slitWidths.map(width => [width, slitPattern(width)]));
const screenLeft = toDrawX(-halfScreen);
const screenWidth = toDrawX(halfScreen) - screenLeft;

export function SlitWidth() {
  const [width, setWidth] = useState(200);
  const widthLabel = (width / 1000).toFixed(2).replace(".", ",");
  const { band, bounds, light, plot } = patterns[width];
  return <div className="slit-experiment" data-nodrag>
    <div className="slit-controls">
      <span>Ширина щели</span><output>{widthLabel} мм</output>
      <Slider value={[width]} min={100} max={400} step={50}
        className="slit-width-slider"
        onValueChange={([value]) => setWidth(value)}
        thumbProps={{ "aria-label": "Ширина щели", "aria-valuetext": `${widthLabel} мм` }} />
    </div>
    <p className="wave-reading" role="status">Между первыми минимумами <strong>{band} мм</strong>.</p>
    <div className="slit-screen">
      <span>Полосы на экране</span>
      <div className="slit-light-strip" style={{ backgroundImage: light }} aria-hidden="true">
        {bounds.map(x => <span key={x} className="slit-screen-edge"
          style={{ left: `${100 * (x - screenLeft) / screenWidth}%` }} />)}
      </div>
    </div>
    <div className="slit-plot">
      <span>Относительная интенсивность</span>
      <svg viewBox="0 0 340 123" role="img"
        aria-label={`График интенсивности на экране. Ширина щели ${widthLabel} миллиметра. Между первыми минимумами ${band} миллиметра.`}>
        <path d={`M${screenLeft} ${plotBottom}H${screenLeft + screenWidth}`} className="slit-plot-baseline" />
        <polygon points={`${screenLeft},${plotBottom} ${plot} ${screenLeft + screenWidth},${plotBottom}`} className="slit-plot-fill" />
        <polyline points={plot} className="slit-plot-curve" />
        {bounds.map(x => <g key={x}>
          <path d={`M${x} 28V${plotBottom}`} className="slit-plot-edge" />
          <circle cx={x} cy={plotBottom} r="3.3" className="slit-minimum" />
        </g>)}
        {[-10, 0, 10].map(mm => <path key={mm} d={`M${toDrawX(mm)} ${plotBottom}v4`} className="slit-plot-baseline" />)}
      </svg>
      <div className="slit-scale"><span>−10</span><span>0</span><span>10</span></div>
      <span className="slit-axis-label">От центра, мм</span>
    </div>
  </div>;
}
