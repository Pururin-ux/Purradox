import { useFigureScale } from "./Figure";
import { palette } from "./palette";

// Опорная поверхность: линия и штриховка со стороны тела опоры.
//   from, to — концы поверхности (она может быть наклонной или вертикальной);
//   side — с какой стороны штриховать: -1 — по правую руку от направления from → to
//          (для линии слева направо это низ), 1 — по левую; hatch={false} — только линия.
export function Ground({ from, to, side = -1, hatch = true, color = palette.ink }) {
  const scale = useFigureScale();
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (!length) return null;
  const ux = (to[0] - from[0]) / length, uy = (to[1] - from[1]) / length;
  const nx = uy * side, ny = -ux * side;
  const step = 9 * scale, depth = 6.5 * scale;
  let strokes = "";
  if (hatch) {
    // Штрих уходит от поверхности вглубь и назад, под 45°.
    for (let at = step * 0.75; at < length; at += step) {
      const x = from[0] + ux * at, y = from[1] + uy * at;
      strokes += `M${x} ${y}L${x + (nx - ux) * depth} ${y + (ny - uy) * depth}`;
    }
  }
  return <g>
    {strokes && <path className="fig-hair" stroke={palette.guide} d={strokes} />}
    <path className="fig-line" stroke={color} d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} />
  </g>;
}
