import { useFigureMatte } from "./Figure";

// Растровые предметы для фигур: адрес и размер исходника в пикселях.
// Размер нужен, чтобы предмет всегда выводился в своих пропорциях.
// Четвёртое значение "haze" отмечает исходник с дымкой в 1–5 % непрозрачности по всему кадру:
// на тонированной панели она видна прямоугольником, поэтому альфа-канал такого предмета подрезается.
export const props = {
  hatchback: ["/art/lesson-plates/hatchback-v1.webp", 240, 120],
  launch: ["/art/lesson-plates/launch-red-v1.webp", 220, 330],
  "cycle-plum": ["/art/lesson-hooks/velosiped-szadi-v1.webp", 265, 256],
  "cycle-yellow": ["/art/lesson-hooks/velosiped-vperedi-v1.webp", 265, 261],
  dynamometer: ["/art/lesson-plates/dynamometer.webp", 1068, 198],
  "pulley-wheel": ["/art/lesson-plates/pulley-wheel.webp", 320, 320],
  "student-profile": ["/art/lesson-plates/student-profile.webp", 200, 433],
  "brass-weight": ["/art/lesson-plates/brass-weight.webp", 486, 510],
  coil: ["/art/lesson-plates/coil.webp", 512, 253],
  "panel-light": ["/art/optics/study/lens-source.webp", 256, 384],
  "shadow-screen": ["/art/lesson-plates/wave-string-support.webp", 45, 192],
  "wood-crate": ["/art/lesson-plates/wood-crate.webp", 412, 320],
  "timber-sled": ["/art/lesson-plates/timber-sled.webp", 500, 147],
  "express-2": ["/art/lesson-plates/express-2.webp", 840, 104],
  "local-3": ["/art/lesson-plates/local-3.webp", 1152, 105],
  "red-cart": ["/art/lesson-plates/red-cart.webp", 475, 176],
  "purple-cart": ["/art/lesson-plates/purple-cart.webp", 472, 176],
  "closed-book": ["/art/mechanics/study/closed-book.webp", 510, 90],
  "bar-magnet": ["/art/lesson-plates/bar-magnet.webp", 580, 151],
  "pine-cube": ["/art/mechanics/study/pine-cube.webp", 250, 277],
  "steel-section-solid": ["/art/mechanics/study/steel-section-solid-v1.webp", 384, 384],
  "steel-section-hollow": ["/art/mechanics/study/steel-section-hollow-v1.webp", 384, 384],
  "steel-cube": ["/art/mechanics/study/steel-cube.webp", 250, 277],
  "table-scale": ["/art/mechanics/study/table-scale.webp", 560, 258],
  "earth-disk": ["/art/mechanics/study/earth-disk.webp", 280, 285],
  spanner: ["/art/lesson-plates/spanner.webp", 1280, 320],
  "balance-whale": ["/art/lesson-plates/balance-whale.webp", 960, 576],
  plummet: ["/art/lesson-plates/plummet.webp", 216, 360],
  "orange-ball": ["/art/lesson-plates/orange-ball.webp", 354, 363],
  "pressure-gauge": ["/art/lesson-plates/pressure-gauge.webp", 320, 392],
  "graduated-glass": ["/art/lesson-plates/graduated-glass.webp", 286, 772],
  "abrasive-wheel": ["/art/lesson-plates/abrasive-wheel.webp", 450, 455],
  "water-bath": ["/art/lesson-plates/water-bath.webp", 860, 234],
  transformer: ["/art/lesson-plates/transformer.webp", 660, 353],
  voltmeter: ["/art/lesson-plates/voltmeter.webp", 460, 184],
  "power-line": ["/art/electricity/study/power-line.webp", 1360, 524],
  "pressure-vessel": ["/art/lesson-plates/pressure-vessel.webp", 235, 399],
  "flared-vessel": ["/art/lesson-plates/flared-vessel.webp", 360, 397],
  "glass-vessel": ["/art/lesson-plates/vapor-cylinder.webp", 720, 428],
  "quilted-jacket": ["/art/lesson-plates/quilted-jacket.webp", 850, 443],
  "spirit-lamp": ["/art/lesson-plates/spirit-lamp.webp", 260, 317],
  "brass-plunger": ["/art/lesson-plates/brass-piston.webp", 510, 397],
  "copper-wire": ["/art/lesson-plates/copper-wire.webp", 616, 69],
  "concave-lens": ["/art/lesson-plates/concave-glass.webp", 151, 620],
  "convex-lens": ["/art/lesson-plates/convex-glass.webp", 167, 620],
  "mirror-edge": ["/art/lesson-plates/mirror-edge.webp", 45, 620],
  "rail-end": ["/art/lesson-plates/rail-end.webp", 827, 284],
  meltwater: ["/art/lesson-plates/meltwater.webp", 280, 59],
  "ice-cube": ["/art/lesson-plates/ice.webp", 425, 397],
  "projection-stand": ["/art/lesson-plates/projection-stand.webp", 145, 555],
  "wax-light": ["/art/lesson-plates/wax-light.webp", 100, 618],
  "oil-drop": ["/art/lesson-plates/oil-drop.webp", 220, 219],
  "unlit-bulb": ["/art/lesson-plates/unlit-bulb.webp", 260, 464],
  bulb: ["/art/lesson-plates/bulb.webp", 260, 464],
  battery: ["/art/lesson-plates/battery.webp", 459, 162],
  resistor: ["/art/electricity/study/resistor-4.webp", 384, 114],
};

// Размер предмета на листе по одной заданной стороне. Если заданы обе, предмет вписывается в эту рамку.
export function propSize(name, { width, height }) {
  const art = props[name];
  if (!art) throw new Error(`Prop: неизвестный предмет «${name}»`);
  const ratio = art[1] / art[2];
  if (width !== undefined && height !== undefined) return width / height > ratio ? { width: height * ratio, height } : { width, height: width / ratio };
  if (width !== undefined) return { width, height: width / ratio };
  if (height !== undefined) return { width: height * ratio, height };
  throw new Error(`Prop: предмету «${name}» нужна ширина или высота`);
}

// Доли ширины и высоты, на которые точка привязки отстоит от левого верхнего угла.
const anchors = { center: [0.5, 0.5], bottom: [0.5, 1], top: [0.5, 0], left: [0, 0.5], right: [1, 0.5], "top-left": [0, 0], "top-right": [1, 0] };

// Растровый предмет в единицах viewBox. Пропорции исходника сохраняются всегда: задай width или height.
//   x, y — точка привязки; anchor — какая точка предмета в ней стоит ("bottom" — середина низа);
//   rotate — поворот вокруг точки привязки в градусах; flip — зеркально по горизонтали;
//   state — "off": выключенный прибор, "ghost": след прежнего положения.
export function Prop({ name, x, y, width, height, anchor = "center", rotate, flip, state, className }) {
  const matte = useFigureMatte();
  const size = propSize(name, { width, height });
  const [ax, ay] = anchors[anchor];
  const transform = [rotate && `rotate(${rotate} ${x} ${y})`, flip && `translate(${2 * x} 0) scale(-1 1)`].filter(Boolean).join(" ") || undefined;
  return <image href={props[name][0]} x={x - size.width * (flip ? 1 - ax : ax)} y={y - size.height * ay} width={size.width} height={size.height}
    preserveAspectRatio="xMidYMid meet" transform={transform}
    filter={matte && props[name][3] === "haze" ? `url(#${matte})` : undefined} className={className ? `fig-prop ${className}` : "fig-prop"} data-state={state} aria-hidden="true" />;
}
