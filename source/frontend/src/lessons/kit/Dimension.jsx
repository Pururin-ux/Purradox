import { useFigureScale } from "./Figure";
import { besideSegment } from "./Arrow";
import { Label, labelSizes } from "./Label";
import { palette } from "./palette";

// Размерная линия с засечками и значением.
//   from, to — концы измеряемого отрезка;
//   offset — на сколько пикселей экрана вынести линию по левую руку от направления from → to
//            (отрицательный — по правую); тогда засечками служат выносные линии;
//   place — "side": значение у середины линии со стороны side, "after": за концом линии, в ту же строку.
export function Dimension({ from, to, label, offset = 0, place = "side", side = 1, color = palette.guide, labelColor = palette.ink, size = "label" }) {
  const scale = useFigureScale();
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (!length) return null;
  const ux = (to[0] - from[0]) / length, uy = (to[1] - from[1]) / length;
  const nx = uy, ny = -ux;
  const shift = offset * scale, tick = 4.5 * scale;
  const a = [from[0] + nx * shift, from[1] + ny * shift], b = [to[0] + nx * shift, to[1] + ny * shift];
  // Засечка поперёк размерной линии. Выносная линия не касается предмета и чуть выходит за размерную.
  const mark = ([x, y], point) => offset
    ? `M${point[0] + nx * Math.sign(shift) * 3 * scale} ${point[1] + ny * Math.sign(shift) * 3 * scale}L${x + nx * Math.sign(shift) * tick} ${y + ny * Math.sign(shift) * tick}`
    : `M${x - nx * tick} ${y - ny * tick}L${x + nx * tick} ${y + ny * tick}`;
  let text = null;
  if (label && place === "after") {
    const gap = 8 * scale, em = labelSizes[size] * scale;
    text = { x: b[0] + ux * gap, y: b[1] + uy * gap + em * (0.35 + 0.37 * uy), anchor: ux > 0.35 ? "start" : ux < -0.35 ? "end" : "middle" };
  } else if (label) {
    text = besideSegment(a, b, { gap: 7, side, size }, scale);
  }
  return <g>
    <path className="fig-hair" stroke={color} d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}${mark(a, from)}${mark(b, to)}`} />
    {text && <Label x={text.x} y={text.y} anchor={text.anchor} text={label} size={size} color={labelColor} />}
  </g>;
}
