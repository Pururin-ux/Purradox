import { useFigureScale } from "./Figure";
import { Arrow } from "./Arrow";
import { Label, labelSizes } from "./Label";
import { palette } from "./palette";

// Линейная шкала: значение величины → координата на листе.
export const linear = (d0, d1, r0, r1) => value => r0 + (value - d0) * (r1 - r0) / (d1 - d0);

// Оси графика или одна числовая ось.
//   origin — точка пересечения осей; xEnd — где кончается стрелка оси x; yEnd — верх оси y (без него ось одна);
//   xTicks, yTicks — деления: { at: координата на листе, label: подпись };
//   xLabel, yLabel — подписи осей в разметке Label ("$V$, л"); grid — линии сетки по делениям.
export function Axes({ origin, xEnd, yEnd, xTicks = [], yTicks = [], xLabel, yLabel, grid = false }) {
  const scale = useFigureScale();
  const [x0, y0] = origin;
  const tick = 3.5 * scale, small = labelSizes.small * scale;
  const vertical = yEnd !== undefined;
  const top = vertical ? yEnd + 12 * scale : y0, right = xEnd - 12 * scale;
  return <g>
    {grid && <path className="fig-hair" stroke={palette.grid}
      d={xTicks.map(({ at }) => `M${at} ${y0}V${top}`).join("") + yTicks.map(({ at }) => `M${x0} ${at}H${right}`).join("")} />}
    <Arrow from={[x0, y0]} to={[xEnd, y0]} kind="vector" color={palette.guide} />
    {vertical && <Arrow from={[x0, y0]} to={[x0, yEnd]} kind="vector" color={palette.guide} />}
    <path className="fig-hair" stroke={palette.guide}
      d={xTicks.map(({ at }) => `M${at} ${y0 - tick}V${y0 + tick}`).join("") + yTicks.map(({ at }) => `M${x0 - tick} ${at}H${x0 + tick}`).join("")} />
    {xTicks.map(({ at, label }) => label !== undefined && <Label key={`x${at}`} x={at} y={y0 + tick + small * 1.05} anchor="middle" size="small" color={palette.muted} text={String(label)} />)}
    {yTicks.map(({ at, label }) => label !== undefined && <Label key={`y${at}`} x={x0 - tick - 4 * scale} y={at + small * 0.35} anchor="end" size="small" color={palette.muted} text={String(label)} />)}
    {xLabel && <Label x={xEnd} y={y0 + tick + small * 1.05} anchor="end" size="small" text={xLabel} />}
    {yLabel && <Label x={x0 + 8 * scale} y={yEnd + small * 0.6} size="small" text={yLabel} />}
  </g>;
}
