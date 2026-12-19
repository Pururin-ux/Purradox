import { memo, useId, useLayoutEffect, useMemo, useRef, useState } from "react";

const HEIGHT = 228;
const TRACK_Y = 189;
const TOP = 31;
const BOTTOM = 139;

// A shared scale lets the student compare both slopes and both stopping distances.
// The optional controls can exceed the range of all four presets.
function makePlot(k, duration, width, speedPlot) {
  const left = 46, right = width - 18;
  const speedMax = Math.max(15, 15 * Math.ceil(Math.max(k.vAt(0), k.vAt(duration)) / 15));
  const distanceMax = Math.max(75, 75 * Math.ceil(k.xAt(duration) / 75));
  const ceiling = speedPlot ? speedMax : distanceMax;
  const x = t => left + t / duration * (right - left);
  const y = value => BOTTOM - value / ceiling * (BOTTOM - TOP);
  const onRoad = t => left + k.xAt(t) / distanceMax * (right - left);
  const valueAt = speedPlot ? k.vAt : k.xAt;
  const at = t => `${x(t)},${y(valueAt(t))}`;
  const end = Math.min(k.tStop, duration);
  // x(t) is a quadratic up to the stop. Matching the initial tangent and
  // both endpoints gives the exact Bézier control point, including a = 0.
  const middle = speedPlot ? "L" : `Q${x(end / 2)} ${y(k.vAt(0) * end / 2)} `;
  const line = `M${at(0)}${middle}${at(end)}H${right}`;
  return { left, right, ceiling, distanceMax, x, y, onRoad, valueAt, line };
}

export const MotionStudyView = memo(function MotionStudyView({ kinematics: k, duration, view, timeRef, drawFrame }) {
  const frame = useRef(null);
  const reveal = useRef(null);
  const current = useRef(null);
  const road = useRef(null);
  const clip = useId();
  const [width, setWidth] = useState(300);
  useLayoutEffect(() => {
    const node = frame.current;
    const fit = measured => {
      const next = Math.round(measured);
      if (next > 0) setWidth(next);
    };
    const measure = () => fit(node.getBoundingClientRect().width);
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(([entry]) => fit(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const speedPlot = view === "speed";
  const plot = useMemo(() => makePlot(k, duration, width, speedPlot), [k, duration, width, speedPlot]);
  const { left, right, ceiling, distanceMax, x, y, valueAt, line } = plot;

  useLayoutEffect(() => {
    const point = current.current, shade = reveal.current, marker = road.current;
    const draw = time => {
      const px = plot.x(time);
      point.setAttribute("transform", `translate(${px} ${plot.y(plot.valueAt(time))})`);
      marker.setAttribute("cx", plot.onRoad(time));
      shade?.setAttribute("width", px - plot.left);
    };
    drawFrame.current = draw;
    draw(timeRef.current);
    return () => { drawFrame.current = null; };
  }, [drawFrame, plot, timeRef]);

  const levels = [ceiling / 3, ceiling * 2 / 3, ceiling];
  const label = speedPlot ? "Скорость в зависимости от времени. Закрашенная площадь показывает пройденный путь."
    : "Расстояние от старта в зависимости от времени. Отметки на графике сделаны через две секунды.";
  return <figure ref={frame} className="mm-study-view">
    <svg className="mm-study-plot" viewBox={`0 0 ${width} ${HEIGHT}`} role="img"
      aria-label={`${label} Внизу положение на дороге длиной ${distanceMax} метров.`}
      data-testid={speedPlot ? "sim-velocity-chart" : "sim-position-chart"}>
      {levels.map(level => <line key={level} className="mm-plot-grid" x1={left} y1={y(level)} x2={right} y2={y(level)} />)}
      {speedPlot && <>
        <defs><clipPath id={clip}><rect ref={reveal} x={left} y={0} width={0} height={HEIGHT} /></clipPath></defs>
        <path className="mm-plot-area" d={`${line}V${BOTTOM}H${left}Z`} clipPath={`url(#${clip})`} />
      </>}
      <path className="mm-plot-axis" d={`M${left} ${TOP}V${BOTTOM}H${right}`} />
      <path className="mm-velocity-line" d={line} />
      {Array.from({ length: Math.floor(duration / 2) + 1 }, (_, i) => 2 * i).map(time => (
        <circle key={time} className="mm-position-mark" cx={x(time)} cy={y(valueAt(time))} r={3} />
      ))}
      <circle ref={current} className="mm-velocity-current" r={5.5} />
      <line className="mm-track-line" x1={left} y1={TRACK_Y} x2={right} y2={TRACK_Y} />
      <circle ref={road} className="mm-position-current" cy={TRACK_Y} r={6} />
    </svg>
    <div className="mm-plot-labels" aria-hidden="true">
      <span style={{ left, top: 5 }}>{speedPlot ? "v, м/с" : "x, м"}</span>
      {levels.map(value => <span key={value} data-label-align="level"
        style={{ left: left - 11, top: y(value) }}>{value}</span>)}
      <span data-label-align="middle" style={{ left, top: BOTTOM + 7 }}>0</span>
      <span data-label-align="middle" style={{ left: x(duration / 2), top: BOTTOM + 7 }}>{duration / 2}</span>
      <span data-label-align="end" style={{ left: right, top: BOTTOM + 7 }}>{duration} с</span>
      <span data-label-align="middle" style={{ left, top: TRACK_Y + 9 }}>0 м</span>
      <span data-label-align="end" style={{ left: right, top: TRACK_Y + 9 }}>{distanceMax} м</span>
    </div>
  </figure>;
});
