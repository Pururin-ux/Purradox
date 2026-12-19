import { useFigureScale } from "./Figure";
import { Label, labelSizes } from "./Label";
import { palette } from "./palette";

// Вид стрелки задаёт толщину штриха, цвет и наконечник. Размеры наконечника — в пикселях экрана.
const kinds = {
  vector: { weight: "line", color: palette.accent, head: [10, 3.8] },         // перемещение, направление, ход процесса
  force: { weight: "bold", color: palette.force, head: [12, 4.6] },
  velocity: { weight: "line", color: palette.velocity, head: [10, 3.8] },
  ray: { weight: "line", color: palette.ray, head: [9, 3.4], at: 0.56 },      // луч: наконечник посередине хода
  dashed: { weight: "line", color: palette.guide, head: [9, 3.4], dashed: true },
  dimension: { weight: "hair", color: palette.guide, head: [7, 2.8], open: true, both: true },
};

// Место подписи у отрезка: доля пути at и отступ gap (px экрана) по левую руку, если идти от from к to.
// Возвращает точку привязки, выравнивание и базовую линию для текста кегля size.
export function besideSegment(from, to, { at = 0.5, gap = 8, side = 1, size = "label" }, scale) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const ux = (to[0] - from[0]) / length, uy = (to[1] - from[1]) / length;
  const nx = uy * side, ny = -ux * side;
  const em = labelSizes[size] * scale;
  return {
    x: from[0] + (to[0] - from[0]) * at + nx * gap * scale,
    // Над линией текст стоит на ней, сбоку выровнен по середине строки, под линией отступает на высоту букв.
    y: from[1] + (to[1] - from[1]) * at + ny * gap * scale + em * (0.35 + 0.37 * ny),
    anchor: nx > 0.35 ? "start" : nx < -0.35 ? "end" : "middle",
  };
}

// Вектор, луч или размерная стрелка. Наконечник нарисован контуром, без <marker>.
//   kind — vector | force | velocity | ray | dashed | dimension;
//   label — подпись в разметке Label; labelSide: 1 — по левую руку от направления, -1 — по правую.
export function Arrow({ from, to, kind = "vector", color, dashed, label, labelAt = 0.5, labelSide = 1, labelGap = 8, labelSize = "label", labelColor }) {
  const scale = useFigureScale();
  const style = kinds[kind];
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (!length) return null;
  const ux = (to[0] - from[0]) / length, uy = (to[1] - from[1]) / length;
  const tone = color ?? style.color;
  const headLength = Math.min(style.head[0] * scale, length * 0.6), half = style.head[1] * scale * headLength / (style.head[0] * scale);
  const point = (tip, along, across) => `${tip[0] - ux * along - uy * across} ${tip[1] - uy * along + ux * across}`;
  const head = (tip, sign = 1) => style.open
    ? `M${point(tip, sign * headLength, half)}L${tip[0]} ${tip[1]}L${point(tip, sign * headLength, -half)}`
    : `M${tip[0]} ${tip[1]}L${point(tip, sign * headLength, half)}L${point(tip, sign * headLength * 0.74, 0)}L${point(tip, sign * headLength, -half)}Z`;
  const middle = style.at && [from[0] + ux * (length * style.at + headLength / 2), from[1] + uy * (length * style.at + headLength / 2)];
  // Стержень доходит до выемки наконечника, чтобы скруглённый конец линии не выступал за остриё.
  const end = style.open || middle ? to : [to[0] - ux * headLength * 0.74, to[1] - uy * headLength * 0.74];
  const place = label && besideSegment(from, to, { at: labelAt, gap: labelGap, side: labelSide, size: labelSize }, scale);

  return <g>
    <path className={`fig-${style.weight}${dashed ?? style.dashed ? " fig-dash" : ""}`} stroke={tone} d={`M${from[0]} ${from[1]}L${end[0]} ${end[1]}`} />
    {style.open
      ? <path className="fig-hair" stroke={tone} d={head(to) + (style.both ? head(from, -1) : "")} />
      : <path className="fig-solid" fill={tone} stroke={tone} d={head(middle || to)} />}
    {place && <Label x={place.x} y={place.y} anchor={place.anchor} text={label} size={labelSize} color={labelColor ?? tone} />}
  </g>;
}
