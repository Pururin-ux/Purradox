import { Arrow, Axes, Dimension, Figure, Ground, Label, Prop, linear, palette, propSize, stroke } from "@/lessons/kit";
import { fmt } from "@/lib/format";
import { thermalChange } from "@/lib/studyModels";
import { figureMeta } from "./ct-figure-meta";
import "./study-figures.css";
import "./ct-review-figures.css";

// Каждая схема берёт лист и тон из figureMeta: по тем же данным под неё резервируют место.
function Sheet({ name, title, desc, children }) {
  const { sheet, tone = "cream" } = figureMeta[name];
  return <Figure title={title} desc={desc} sheet={sheet} tone={tone}>{children}</Figure>;
}

const line = points => "M" + points.map(([x, y]) => `${x} ${y}`).join("L");
// Дуга угла вокруг вершины: углы в градусах от оси вправо, против часовой стрелки.
function arc([cx, cy], radius, from, to) {
  const at = degrees => [cx + radius * Math.cos(degrees * Math.PI / 180), cy - radius * Math.sin(degrees * Math.PI / 180)];
  const [x1, y1] = at(from), [x2, y2] = at(to);
  return `M${x1} ${y1}A${radius} ${radius} 0 0 0 ${x2} ${y2}`;
}

// Стеклянный сосуд с поршнем. Высота столба газа под поршнем пропорциональна объёму.
const gasSpots = [[0.14, 0.3], [0.3, 0.74], [0.42, 0.22], [0.5, 0.58], [0.64, 0.84], [0.7, 0.34], [0.84, 0.62], [0.9, 0.18], [0.22, 0.5]];
function GasVessel({ x, floor, width, gas, color = palette.accent }) {
  const vessel = propSize("glass-vessel", { width });
  // Дно и стенки сосуда занимают около 5 % и 4 % его размера.
  const inner = width * 0.84, bottom = floor - vessel.height * 0.06;
  return <g>
    <Prop name="brass-plunger" x={x} y={bottom - gas + 1} width={inner} anchor="bottom" />
    {gasSpots.map(([fx, fy]) => <circle key={fx} cx={x - inner / 2 + inner * fx} cy={bottom - 3 - (gas - 7) * fy} r="2.2" fill={color} />)}
    <Prop name="glass-vessel" x={x} y={floor} width={width} anchor="bottom" />
  </g>;
}

function Piston() {
  const floor = 172, full = 60;
  return <Sheet name="piston" title="Сжатие газа втрое" desc="Два одинаковых сосуда с одной и той же порцией газа при одной температуре. Во втором поршень опущен: газ занимает треть прежнего объёма, давление втрое больше.">
    <GasVessel x={80} floor={floor} width={124} gas={full} />
    <GasVessel x={240} floor={floor} width={124} gas={full / 3} />
    <Arrow from={[112, 58]} to={[208, 58]} color={palette.guide} label={"$T = \\text{const}$"} labelSize="small" labelColor={palette.muted} />
    <Label x={80} y={198} anchor="middle" text="$V$, $p$" />
    <Label x={240} y={198} anchor="middle" text="$V/3$, $3p$" />
  </Sheet>;
}

function Mirror() {
  const point = [160, 130], reach = 116, normal = 104;
  const tilt = 60 * Math.PI / 180;
  const source = [point[0] - reach * Math.sin(tilt), point[1] - reach * Math.cos(tilt)];
  const exit = [point[0] + reach * Math.sin(tilt), point[1] - reach * Math.cos(tilt)];
  const strip = propSize("mirror-edge", { height: 268 });
  return <Sheet name="mirror" title="Угол у зеркала" desc="Луч падает на плоское зеркало под углом 30 градусов к его поверхности. От нормали до падающего и до отражённого луча по 60 градусов.">
    <Prop name="mirror-edge" x={point[0]} y={point[1] + strip.width / 2} height={268} rotate={90} />
    <path fill={palette.accentSoft} d={`${arc(point, 30, 30, 150)}L${point[0]} ${point[1]}Z`} />
    <path className={`${stroke.hair} ${stroke.dash}`} stroke={palette.guide} d={line([point, [point[0], point[1] - normal]])} />
    <path className={stroke.hair} d={arc(point, 30, 30, 150) + arc(point, 54, 0, 30)} />
    <Arrow kind="ray" from={source} to={point} />
    <Arrow kind="ray" from={point} to={exit} />
    <Label x={point[0] - 24} y={point[1] - 39} anchor="middle" text="60°" />
    <Label x={point[0] + 24} y={point[1] - 39} anchor="middle" text="60°" />
    <Label x={point[0] + 71} y={point[1] - 12} anchor="middle" text="30°" />
    <Label x={point[0] + 7} y={point[1] - normal + 9} size="small" color={palette.muted} text="нормаль" />
    <Label x={28} y={point[1] + strip.width + 17} size="small" color={palette.muted} text="зеркало" />
  </Sheet>;
}

function Friction() {
  const table = 114, perNewton = 9;
  const crate = propSize("wood-crate", { width: 74 });
  const left = 150 - crate.width / 2, right = 150 + crate.width / 2;
  return <Sheet name="friction" title="Брусок: тяга и трение" desc="Брусок на столе. Сила тяги 10 ньютонов направлена вправо, сила трения 6 ньютонов влево. Вдоль стола остаётся 4 ньютона вправо.">
    <Ground from={[14, table]} to={[306, table]} />
    <Prop name="wood-crate" x={150} y={table} width={crate.width} anchor="bottom" />
    <Arrow kind="force" from={[right, table - crate.height / 2]} to={[right + 10 * perNewton, table - crate.height / 2]} label="$F$ = 10 Н" />
    <Arrow kind="force" from={[left, table - 9]} to={[left - 6 * perNewton, table - 9]} />
    <Label x={left - 5} y={table - 21} anchor="end" color={palette.force} text={"$F_{\\text{тр}}$ = 6 Н"} />
    <Label x={160} y={table + 36} anchor="middle" text="Остаётся 4 Н вправо" />
  </Sheet>;
}

// Лучи от вершины пламени сходятся на экране. Высоты свечи и изображения даны в том же масштабе, что и расстояния.
function Lens({ name, distance, image, focal, labels, desc }) {
  const start = 30, end = 292, axis = 100, imageHeight = 66;
  const unit = (end - start) / (distance + image);
  const lens = start + unit * distance, height = imageHeight * distance / image;
  const tip = [start, axis - height], imageTip = [end, axis + imageHeight];
  return <Sheet name={name} title="Изображение в собирающей линзе" desc={desc}>
    <path className={stroke.hair} stroke={palette.guide} d={line([[12, axis], [308, axis]])} />
    <Prop name="convex-lens" x={lens} y={axis} height={124} />
    <Prop name="projection-stand" x={end + 1} y={182} height={144} anchor="bottom" />
    <Prop name="wax-light" x={start} y={axis} height={height} anchor="bottom" />
    <Prop name="wax-light" x={end} y={axis} height={imageHeight} anchor="bottom" rotate={180} />
    <Arrow kind="ray" from={tip} to={[lens, tip[1]]} />
    <Arrow kind="ray" from={[lens, tip[1]]} to={imageTip} />
    <Arrow kind="ray" color={palette.rayAlt} from={tip} to={imageTip} />
    {[lens - unit * focal, lens + unit * focal].map(x => <circle key={x} cx={x} cy={axis} r="2.6" fill={palette.ink} />)}
    <Label x={lens - unit * focal} y={axis + 29} anchor="middle" text="$F$" />
    <Label x={lens + unit * focal + 7} y={axis - 9} text="$F$" />
    <Label x={12} y={32} size="small" color={palette.muted} text="предмет" />
    <Label x={306} y={32} anchor="end" size="small" color={palette.muted} text="экран" />
    <Dimension from={[start, 196]} to={[lens, 196]} label={labels[0]} />
    <Dimension from={[lens, 196]} to={[end, 196]} label={labels[1]} />
  </Sheet>;
}

function Decay() {
  const origin = [30, 146];
  const x = linear(0, 24, origin[0], 234), y = linear(0, 800, origin[1], 46);
  const nuclei = days => 800 * 2 ** (-days / 8);
  const curve = Array.from({ length: 49 }, (_, index) => [x(index / 2), y(nuclei(index / 2))]);
  const marks = [0, 8, 16, 24];
  return <Sheet name="decay-demo" title="От 800 ядер до 100" desc="График числа нераспавшихся ядер от времени. В начале 800 ядер, через 8 суток 400, через 16 суток 200, через 24 суток 100.">
    <path className={`${stroke.hair} ${stroke.dash}`} stroke={palette.guide} d={marks.slice(1).map(days => line([[x(days), y(nuclei(days))], [x(days), origin[1]]])).join("")} />
    <Axes origin={origin} xEnd={306} yEnd={14} xTicks={marks.map(days => ({ at: x(days), label: days }))} xLabel="$t$, сут" yLabel="$N$" />
    <path className={stroke.bold} stroke={palette.accent} d={line(curve)} />
    {marks.map(days => <g key={days}>
      <circle className={stroke.line} cx={x(days)} cy={y(nuclei(days))} r="3.6" fill={palette.paper} stroke={palette.accent} />
      <Label x={x(days) + 9} y={y(nuclei(days)) - 5} text={String(nuclei(days))} />
    </g>)}
  </Sheet>;
}

function Route() {
  const axis = 101, forward = 40, back = 80;
  const x = linear(-2, 7, 32, 248);
  const ticks = Array.from({ length: 10 }, (_, index) => index - 2);
  return <Sheet name="route" title="Разворот на прямой" desc="Точка прошла по оси от минус двух до семи метров, это 9 метров, развернулась и вернулась к трём метрам, это ещё 4 метра.">
    <path className={`${stroke.hair} ${stroke.dash}`} stroke={palette.guide} d={line([[x(-2), forward], [x(-2), axis]]) + line([[x(7), back], [x(7), axis]]) + line([[x(3), back], [x(3), axis - 8]])} />
    <Axes origin={[16, axis]} xEnd={306} xLabel="$x$, м"
      xTicks={ticks.map(value => ({ at: x(value), label: [-2, 0, 3, 7].includes(value) ? fmt(value) : undefined }))} />
    <Arrow from={[x(-2), forward]} to={[x(7), forward]} label="9 м" />
    <path className={stroke.line} stroke={palette.accent} d={`M${x(7)} ${forward}A${(back - forward) / 2} ${(back - forward) / 2} 0 0 1 ${x(7)} ${back}`} />
    <Arrow kind="velocity" from={[x(7), back]} to={[x(3), back]} label="4 м" labelSide={-1} />
    <circle className={stroke.line} cx={x(-2)} cy={forward} r="3.4" fill={palette.paper} stroke={palette.accent} />
    <Prop name="orange-ball" x={x(-2)} y={axis} width={13} state="ghost" />
    <Prop name="orange-ball" x={x(3)} y={axis} width={13} />
    <Label x={306} y={30} anchor="end" size="small" color={palette.muted} text="разворот" />
  </Sheet>;
}

function Horizontal() {
  const ledge = 40, ground = 151, wall = 100, radius = 6.5, range = 168, seconds = 4;
  const start = [wall + 4, ledge - radius], drop = ground - ledge;
  const at = time => [start[0] + range * time / seconds, start[1] + drop * (time / seconds) ** 2];
  const landing = at(seconds);
  return <Sheet name="horizontal" title="Бросок с высоты" desc="Шар брошен горизонтально со скоростью 12 метров в секунду с высоты 80 метров и падает в 48 метрах от места броска. Положения шара через каждую секунду показывают равные шаги по горизонтали и растущие по вертикали.">
    <Ground from={[14, ledge]} to={[wall, ledge]} />
    <Ground from={[wall, ledge]} to={[wall, ground]} />
    <Ground from={[wall, ground]} to={[306, ground]} />
    {/* Парабола: по горизонтали путь растёт как t, по вертикали как t². */}
    <path className={stroke.line} stroke={palette.accent} d={`M${start[0]} ${start[1]}Q${(start[0] + landing[0]) / 2} ${start[1]} ${landing[0]} ${landing[1]}`} />
    {[1, 2, 3].map(time => <g key={time}>
      <Prop name="orange-ball" x={at(time)[0]} y={at(time)[1]} width={radius * 2} state="ghost" />
      <Label x={at(time)[0] - 4} y={at(time)[1] + 21} anchor="middle" size="small" color={palette.muted} text={`${time} с`} />
    </g>)}
    <Prop name="orange-ball" x={start[0]} y={start[1]} width={radius * 2} />
    <Prop name="orange-ball" x={landing[0]} y={landing[1]} width={radius * 2} />
    <Label x={landing[0] + 11} y={landing[1] - 4} size="small" color={palette.muted} text={`${seconds} с`} />
    <Arrow kind="velocity" from={[start[0], 20]} to={[start[0] + 56, 20]} />
    <Label x={start[0] + 63} y={25} color={palette.velocity} text="$v_0$ = 12 м/с" />
    <Dimension from={[wall, ledge]} to={[wall, ground]} offset={-19} side={-1} label="80 м" />
    <Dimension from={[start[0], ground]} to={[landing[0], ground]} offset={-17} side={-1} label="48 м" />
  </Sheet>;
}

function Overtake() {
  const perMetre = 276 / 420, x = metres => 22 + (metres + 120) * perMetre;
  const first = 66, second = 121, measure = 148;
  return <Sheet name="overtake" title="Обгон двух поездов" desc="Медленный поезд длиной 180 метров стоит на месте. В начале нос быстрого поезда длиной 120 метров у хвоста медленного, в конце хвост быстрого у носа медленного. Нос быстрого проходит 180 и ещё 120 метров.">
    <path className={stroke.hair} stroke={palette.guide} d={line([[14, first], [306, first]]) + line([[14, second], [306, second]])} />
    <path className={`${stroke.hair} ${stroke.dash}`} stroke={palette.accent} d={line([[x(0), first - 22], [x(0), measure]]) + line([[x(300), second - 22], [x(300), measure]])} />
    <path className={`${stroke.hair} ${stroke.dash}`} stroke={palette.guide} d={line([[x(180), second], [x(180), measure]])} />
    <Prop name="express-2" x={x(-60)} y={first} width={120 * perMetre} anchor="bottom" />
    <Prop name="local-3" x={x(90)} y={first} width={180 * perMetre} anchor="bottom" />
    <Prop name="local-3" x={x(90)} y={second} width={180 * perMetre} anchor="bottom" />
    <Prop name="express-2" x={x(240)} y={second} width={120 * perMetre} anchor="bottom" />
    <Label x={14} y={18} size="small" color={palette.muted} text="Начало" />
    <Label x={14} y={94} size="small" color={palette.muted} text="Конец" />
    <Label x={x(-60)} y={first - 21} anchor="middle" size="small" text="быстрый" />
    <Label x={x(90)} y={first - 21} anchor="middle" size="small" text="медленный" />
    <Dimension from={[x(0), measure]} to={[x(180), measure]} side={-1} label="180 м" />
    <Dimension from={[x(180), measure]} to={[x(300), measure]} side={-1} label="120 м" />
    <Label x={x(0) - 8} y={measure + 5} anchor="end" size="small" color={palette.accent} text="путь носа" />
    <Label x={306} y={205} anchor="end" color={palette.accent} text="180 м + 120 м = 300 м" />
  </Sheet>;
}

function Compression() {
  const origin = [56, 142];
  const x = linear(0, 9, origin[0], 290), y = linear(0, 200, origin[1], 54);
  return <Sheet name="compression" title="Минус при сжатии газа" desc="График давления от объёма. При постоянном давлении 200 килопаскалей объём уменьшается от 8 до 5 литров. Площадь под отрезком равна работе газа, минус 600 джоулей.">
    <path fill={palette.accentSoft} d={`${line([[x(5), origin[1]], [x(5), y(200)], [x(8), y(200)], [x(8), origin[1]]])}Z`} />
    <path className={`${stroke.hair} ${stroke.dash}`} stroke={palette.guide} d={line([[origin[0], y(200)], [x(5), y(200)]]) + line([[x(5), y(200)], [x(5), origin[1]]]) + line([[x(8), y(200)], [x(8), origin[1]]])} />
    <Axes origin={origin} xEnd={306} yEnd={14} xLabel="$V$, л" yLabel="$p$, кПа"
      xTicks={[5, 8].map(value => ({ at: x(value), label: value }))} yTicks={[{ at: y(200), label: 200 }]} />
    <Arrow from={[x(8), y(200)]} to={[x(5), y(200)]} />
    <circle cx={x(8)} cy={y(200)} r="3" fill={palette.accent} />
    <Label x={(x(5) + x(8)) / 2} y={y(200) - 12} anchor="middle" color={palette.accent} text="$A$ = −600 Дж" />
  </Sheet>;
}

function Drop() {
  const centre = [160, 90], radius = 12, reach = 46;
  return <Sheet name="drop" title="Отрицательная капля висит" desc="Однородное электрическое поле направлено вниз. На отрицательно заряженную каплю электрическая сила действует вверх, сила тяжести вниз. Силы равны по модулю.">
    {[24, 78, 242, 296].map(x => <Arrow key={x} kind="ray" color={palette.field} from={[x, 14]} to={[x, 166]} />)}
    <Label x={35} y={32} color={palette.field} text={"$\\vec E$"} />
    <Arrow kind="force" from={[centre[0], centre[1] - radius]} to={[centre[0], centre[1] - radius - reach]} />
    <Arrow kind="force" from={[centre[0], centre[1] + radius]} to={[centre[0], centre[1] + radius + reach]} />
    <Prop name="oil-drop" x={centre[0]} y={centre[1]} width={2 * radius} />
    <path className={stroke.bold} stroke={palette.negative} d={line([[centre[0] - 5, centre[1]], [centre[0] + 5, centre[1]]])} />
    <Label x={centre[0] + 9} y={centre[1] - radius - 20} color={palette.force} text={"$\\vec F_{\\text{эл}}$"} />
    <Label x={centre[0] + 9} y={centre[1] + radius + 30} color={palette.force} text={"$m\\vec g$"} />
    <Label x={centre[0] + radius + 7} y={centre[1] + 5} size="small" color={palette.negative} text="$q < 0$" />
  </Sheet>;
}

function Lorentz() {
  const origin = [30, 124], speed = 150, tilt = 30 * Math.PI / 180;
  const tip = [origin[0] + speed * Math.cos(tilt), origin[1] - speed * Math.sin(tilt)], foot = [tip[0], origin[1]];
  return <Sheet name="lorentz" title="Поперечная скорость в поле" desc="Скорость частицы составляет 30 градусов с линиями магнитного поля. Она разложена на составляющую вдоль поля и составляющую поперёк поля, равную v на синус 30 градусов.">
    {[12, 168].map(y => <Arrow key={y} kind="ray" color={palette.field} from={[14, y]} to={[306, y]} />)}
    <Label x={304} y={46} anchor="end" color={palette.field} text={"$\\vec B$"} />
    <path className={stroke.hair} stroke={palette.guide} d={`M${foot[0] - 8} ${foot[1]}v-8h8`} />
    <path className={stroke.hair} d={arc(origin, 42, 0, 30)} />
    <Arrow kind="velocity" dashed from={origin} to={foot} label={"$v_\\parallel$"} labelSide={-1} />
    <Arrow from={foot} to={tip} />
    <Arrow kind="velocity" from={origin} to={tip} label={"$\\vec v$"} labelAt={0.55} />
    <circle className={stroke.line} cx={origin[0]} cy={origin[1]} r="6" fill={palette.paper} stroke={palette.positive} />
    <path className={stroke.line} stroke={palette.positive} d={`M${origin[0] - 3} ${origin[1]}h6M${origin[0]} ${origin[1] - 3}v6`} />
    <Label x={origin[0] + 52} y={origin[1] - 8} text="30°" />
    <Label x={tip[0] + 9} y={(tip[1] + foot[1]) / 2 + 6} color={palette.accent} text={"$v_\\perp = v \\sin 30^\\circ$"} />
  </Sheet>;
}

function Walk() {
  const perKm = 34, start = [236, 36];
  const corner = [start[0], start[1] + 3 * perKm], finish = [start[0] - 4 * perKm, corner[1]];
  const compass = [42, 46];
  return <Sheet name="walk" title="Три километра на юг" desc="Маршрут туриста: 3 километра на юг, затем 4 километра на запад. Перемещение от старта до финиша равно 5 километрам и направлено на юго-запад.">
    <path className={stroke.hair} stroke={palette.guide} d={`M${corner[0] - 9} ${corner[1]}v-9h9`} />
    <Arrow kind="dashed" color={palette.velocity} from={start} to={finish} label="5 км" labelSide={-1} />
    <Arrow from={start} to={corner} label="3 км" />
    <Arrow from={corner} to={finish} label="4 км" />
    <circle cx={start[0]} cy={start[1]} r="3.6" fill={palette.ink} />
    <Label x={start[0]} y={start[1] - 11} anchor="middle" size="small" color={palette.muted} text="старт" />
    <Label x={finish[0] - 8} y={finish[1] + 5} anchor="end" size="small" color={palette.muted} text="финиш" />
    <path className={stroke.hair} stroke={palette.guide} d={`M${compass[0]} ${compass[1] + 15}V${compass[1] - 15}m-4 6l4 -6l4 6M${compass[0] - 15} ${compass[1]}h30`} />
    <Label x={compass[0]} y={compass[1] - 20} anchor="middle" size="small" color={palette.muted} text="С" />
    <Label x={compass[0]} y={compass[1] + 30} anchor="middle" size="small" color={palette.muted} text="Ю" />
    <Label x={compass[0] - 20} y={compass[1] + 5} anchor="end" size="small" color={palette.muted} text="З" />
    <Label x={compass[0] + 20} y={compass[1] + 5} size="small" color={palette.muted} text="В" />
  </Sheet>;
}

// Лампа на проводе: провод входит в цоколь слева и выходит справа.
const bulb = propSize("bulb", { height: 48 }), socket = bulb.width * 0.42;
function Lamp({ x, wire, off }) {
  return <Prop name={off ? "unlit-bulb" : "bulb"} x={x} y={wire + bulb.height * 0.25} height={bulb.height} anchor="bottom" />;
}

function Branch() {
  const left = 36, right = 284, upper = 62, lower = 126, base = 186;
  const cell = propSize("battery", { width: 64 });
  const first = 196, second = 160, hinge = 88, contact = 118;
  return <Sheet name="branch" title="Выключатель в одной ветви" desc="Две лампы подключены к источнику параллельно. Выключатель разомкнул ветвь верхней лампы, она не горит. Оба провода нижней лампы по-прежнему идут к клеммам источника, она горит.">
    <path className={stroke.line} d={line([[left, lower], [left, upper], [hinge, upper]]) + line([[contact, upper], [first - socket, upper]]) + line([[first + socket, upper], [right, upper], [right, lower]])} />
    <path className={stroke.bold} stroke={palette.accent} d={line([[160 - cell.width / 2, base], [left, base], [left, lower], [second - socket, lower]]) + line([[second + socket, lower], [right, lower], [right, base], [160 + cell.width / 2, base]])} />
    <path className={stroke.line} d={line([[hinge, upper], [hinge + 27, upper - 14]])} />
    {[[hinge, upper], [contact, upper]].map(([x, y]) => <circle key={x} className={stroke.line} cx={x} cy={y} r="2.8" fill={palette.paper} />)}
    {[left, right].map(x => <circle key={x} cx={x} cy={lower} r="3.2" fill={palette.accent} />)}
    <Lamp x={first} wire={upper} off />
    <Lamp x={second} wire={lower} />
    <Prop name="battery" x={160} y={base} width={cell.width} />
    <Label x={160 - cell.width / 2 - 20} y={base - 8} anchor="end" size="small" color={palette.muted} text="−" />
    <Label x={160 + cell.width / 2 + 20} y={base - 8} size="small" color={palette.muted} text="+" />
    <Label x={hinge + 15} y={upper - 24} anchor="middle" size="small" color={palette.muted} text="разрыв" />
    <Label x={second} y={lower + 34} anchor="middle" color={palette.accent} text={"$U = U_{\\text{ист}}$"} />
  </Sheet>;
}

function Resistors() {
  const wire = 87, half = 26;
  const terminals = [[16, 148], [172, 304]];
  const node = [192, 284], branches = [wire - 15, wire + 15];
  return <Sheet name="resistors" title="Два способа включить резисторы" desc="Два резистора по 6 ом. Слева они включены друг за другом: общее сопротивление 12 ом, мощность 12 ватт. Справа в двух ветвях: 3 ома и 48 ватт. Напряжение на выводах в обоих случаях 12 вольт.">
    <path className={stroke.line} d={line([[16, wire], [51 - half, wire]]) + line([[51 + half, wire], [113 - half, wire]]) + line([[113 + half, wire], [148, wire]])} />
    <path className={stroke.line} d={line([[172, wire], [node[0], wire]]) + line([[node[1], wire], [304, wire]])
      + branches.map(y => line([[238 - half, y], [node[0], y]]) + line([[238 + half, y], [node[1], y]])).join("")
      + node.map(x => line([[x, branches[0]], [x, branches[1]]])).join("")} />
    {[51, 113].map(x => <Prop key={x} name="resistor" x={x} y={wire} width={2 * half} />)}
    {branches.map(y => <Prop key={y} name="resistor" x={238} y={y} width={2 * half} />)}
    {node.map(x => <circle key={x} cx={x} cy={wire} r="2.8" fill={palette.ink} />)}
    {terminals.flat().map(x => <circle key={x} className={stroke.line} cx={x} cy={wire} r="3" fill={palette.paper} />)}
    <Label x={160} y={22} anchor="middle" text="По 6 Ом, на паре 12 В" />
    <Label x={82} y={50} anchor="middle" size="small" color={palette.muted} text="Последовательно" />
    <Label x={238} y={50} anchor="middle" size="small" color={palette.muted} text="Параллельно" />
    <Label x={82} y={137} anchor="middle" text="$R$ = 12 Ом" />
    <Label x={238} y={137} anchor="middle" text="$R$ = 3 Ом" />
    <Label x={82} y={168} anchor="middle" color={palette.accent} text="$P$ = 12 Вт" />
    <Label x={238} y={168} anchor="middle" color={palette.accent} text="$P$ = 48 Вт" />
  </Sheet>;
}

function Sled() {
  const top = 57, bottom = 163, edge = [70, top], foot = [220, bottom];
  const sled = propSize("timber-sled", { width: 42 });
  const finish = foot[0] + 5 + sled.width / 2, velocityY = bottom - sled.height / 2;
  return <Sheet name="sled" title="Куда ушла энергия санок" desc="Склон с перепадом высоты 4 метра. Наверху санки покоятся, потенциальная энергия 200 джоулей. Внизу скорость 6 метров в секунду, кинетическая энергия 90 джоулей. Работа трения минус 110 джоулей.">
    <path className={`${stroke.hair} ${stroke.dash}`} stroke={palette.guide} d={line([[14, bottom], foot])} />
    <Ground from={[14, top]} to={edge} />
    <Ground from={edge} to={foot} />
    <Ground from={foot} to={[306, bottom]} />
    <Dimension from={[32, top]} to={[32, bottom]} label="4 м" />
    <Prop name="timber-sled" x={edge[0] - 5 - sled.width / 2} y={top} width={sled.width} anchor="bottom" />
    <Prop name="timber-sled" x={finish} y={bottom} width={sled.width} anchor="bottom" />
    <Arrow kind="velocity" from={[finish + sled.width / 2 + 5, velocityY]} to={[306, velocityY]} />
    <Label x={14} y={26} text="$E_p$ = 200 Дж" />
    <Label x={306} y={95} anchor="end" text="$E_k$ = 90 Дж" />
    <Label x={306} y={128} anchor="end" color={palette.velocity} text="$v$ = 6 м/с" />
    <Label x={306} y={198} anchor="end" color={palette.force} text={"$A_{\\text{тр}}$ = 90 − 200 = −110 Дж"} />
  </Sheet>;
}

// Два рельса у стыка. Щель и сдвиги торцов увеличены в одном масштабе, 7 единиц листа на миллиметр.
const joint = { lengths: [4000, 6000], gap: 9, heating: 50, coefficient: 12e-6 };
function RailRow({ title, top, shifts = [0, 0] }) {
  const middle = 160, perMm = 7, height = 56;
  const reference = [middle - joint.gap * perMm / 2, middle + joint.gap * perMm / 2];
  const ends = [reference[0] + shifts[0] * perMm, reference[1] - shifts[1] * perMm];
  const moved = shifts[0] !== 0 || shifts[1] !== 0;
  // Подогретый ряд выше на строку: над рельсами стоят стрелки сдвига.
  const rail = top + (moved ? 34 : 20), heated = moved ? "ct-rail-heated" : undefined;
  return <g>
    <Label x={2} y={top + 11} size="small" color={palette.muted} text={title} />
    <Prop name="rail-end" x={ends[0]} y={rail} height={height} anchor="top-right" className={heated} />
    <Prop name="rail-end" x={ends[1]} y={rail} height={height} anchor="top-left" className={heated} />
    {moved && <>
      <path className={`${stroke.hair} ${stroke.dash}`} stroke={palette.guide} d={reference.map(x => line([[x, rail - 16], [x, rail + height + 4]])).join("")} />
      <Arrow color={palette.hot} from={[reference[0], rail - 10]} to={[ends[0], rail - 10]} />
      <Arrow color={palette.hot} from={[reference[1], rail - 10]} to={[ends[1], rail - 10]} />
      <Label x={reference[0] - 6} y={rail - 5.5} anchor="end" size="small" color={palette.hot} text={`${fmt(shifts[0])} мм`} />
      <Label x={reference[1] + 6} y={rail - 5.5} size="small" color={palette.hot} text={`${fmt(shifts[1])} мм`} />
    </>}
    <Dimension from={[ends[0], rail + height + 10]} to={[ends[1], rail + height + 10]} place="after" label={`${fmt(joint.gap - shifts[0] - shifts[1])} мм`} />
  </g>;
}

function Rails() {
  const shifts = joint.lengths.map(length => thermalChange(length, joint.coefficient, joint.heating));
  return <Sheet name="rails" title="Рельсы сходятся к зазору" desc={`До нагрева зазор между торцами рельсов ${joint.gap} миллиметров. После нагрева на ${joint.heating} кельвинов левый торец сдвинулся на ${fmt(shifts[0])} миллиметра, правый на ${fmt(shifts[1])}, зазор стал ${fmt(joint.gap - shifts[0] - shifts[1])} миллиметра.`}>
    <RailRow top={2} title="До нагрева" />
    <RailRow top={102} shifts={shifts} title={`После нагрева на ${joint.heating} К`} />
  </Sheet>;
}

function States() {
  const floor = 128, perLitre = 10;
  const stages = [
    { x: 56, litres: 4, kelvin: 300, pressure: 120 },
    { x: 160, litres: 2, kelvin: 300, pressure: 240 },
    { x: 264, litres: 2, kelvin: 450, pressure: 360, hot: true },
  ];
  return <Sheet name="states" title="Сначала сжали, затем нагрели" desc="Три состояния газа в цилиндре. До сжатия 4 литра при 300 кельвинах и 120 килопаскалях. После сжатия 2 литра при 300 кельвинах и 240 килопаскалях. После нагрева 2 литра при 450 кельвинах и 360 килопаскалях.">
    {stages.map(({ x, litres, kelvin, pressure, hot }) => <g key={x}>
      <GasVessel x={x} floor={floor} width={84} gas={litres * perLitre} color={hot ? palette.hot : palette.accent} />
      <Label x={x} y={floor + 21} anchor="middle" size="small" color={hot ? palette.hot : palette.muted} text={`${litres} л · ${kelvin} К`} />
      <Label x={x} y={floor + 46} anchor="middle" weight={650} text={`${pressure} кПа`} />
    </g>)}
    <Arrow from={[74, 30]} to={[142, 30]} color={palette.guide} label="сжали" labelSize="small" labelColor={palette.muted} />
    <Arrow from={[178, 30]} to={[246, 30]} color={palette.guide} label="нагрели" labelSize="small" labelColor={palette.muted} />
    <Label x={108} y={48} anchor="middle" size="small" color={palette.accent} text="$p$ × 2" />
    <Label x={212} y={48} anchor="middle" size="small" color={palette.accent} text="$p$ × 1,5" />
  </Sheet>;
}

function Ice() {
  const cube = propSize("ice-cube", { width: 40 }), shelf = 76;
  const x = index => 34 + index * 50.4;
  return <Sheet name="ice" title="Сколько льда осталось" desc="Шесть кусочков льда по 10 граммов. Пять растаяли, один остался.">
    <Label x={14} y={20} size="small" color={palette.muted} text="60 г льда при 0 °C" />
    {Array.from({ length: 5 }, (_, index) => <g key={index}>
      <Prop name="ice-cube" x={x(index)} y={shelf} width={cube.width} anchor="bottom" state="ghost" />
      <Prop name="meltwater" x={x(index)} y={shelf + 3} width={cube.width + 3} anchor="bottom" flip={index % 2 === 1} />
    </g>)}
    <Prop name="ice-cube" x={x(5)} y={shelf} width={cube.width} anchor="bottom" />
    <Dimension from={[x(0) - cube.width / 2, shelf + 12]} to={[x(4) + cube.width / 2, shelf + 12]} />
    <Dimension from={[x(5) - cube.width / 2, shelf + 12]} to={[x(5) + cube.width / 2, shelf + 12]} />
    <Label x={x(0) - cube.width / 2} y={shelf + 36} text="растаяло 50 г" />
    <Label x={x(5) + cube.width / 2} y={shelf + 36} anchor="end" text="осталось 10 г" />
  </Sheet>;
}

const figures = {
  piston: Piston,
  mirror: Mirror,
  friction: Friction,
  "lens-demo": () => <Lens name="lens-demo" distance={30} image={60} focal={20} labels={["30 см", "60 см"]}
    desc="Предмет в 30 сантиметрах от линзы с фокусным расстоянием 20 сантиметров. Луч через центр линзы идёт прямо, параллельный оси луч после линзы проходит через фокус. Они сходятся на экране в 60 сантиметрах за линзой, изображение перевёрнуто и вдвое выше предмета." />,
  "lens-01": () => <Lens name="lens-01" distance={20} image={80} focal={16} labels={["20 см", "80 см"]}
    desc="От предмета до линзы 20 сантиметров, от линзы до экрана 80 сантиметров. Изображение на экране перевёрнуто и вчетверо выше предмета." />,
  "lens-03": () => <Lens name="lens-03" distance={40 / 3} image={40} focal={10} labels={["$a$", "$b = 3a$"]}
    desc="Изображение на экране перевёрнуто и втрое выше предмета. Экран втрое дальше от линзы, чем предмет." />,
  "decay-demo": Decay,
  route: Route,
  horizontal: Horizontal,
  overtake: Overtake,
  compression: Compression,
  drop: Drop,
  lorentz: Lorentz,
  walk: Walk,
  branch: Branch,
  sled: Sled,
  rails: Rails,
  states: States,
  ice: Ice,
  resistors: Resistors,
};

export const ctReviewFigureKinds = Object.keys(figures);

export function CtReviewFigure({ name, caption, tone }) {
  const Drawing = figures[name];
  if (!Drawing) return null;
  return <figure className="ct-review-figure" data-tone={tone} data-testid={`ct-figure-${name}`}>
    <Drawing />
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}
