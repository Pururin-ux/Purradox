import { windingBlind } from "@/lib/studyModels";
import { LessonProp } from "./LessonArt";
import { Observation } from "./Observation";

const number = new Intl.NumberFormat("ru", { maximumFractionDigits: 2 }).format;
const tenths = new Intl.NumberFormat("ru", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format;
const hundredths = new Intl.NumberFormat("ru", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format;
const length = 2;
const weight = 20;
const midpoint = 100;
const position = cm => Math.round(cm) / 100;
const reading = (cm, playing) => `Подъём края ${(playing ? hundredths : number)(position(cm))} м`;
function measurements(cm, playing) {
  const { tension, work } = windingBlind(weight, length, position(cm));
  if (playing) return { tension: `${tenths(tension)} Н`, work: `≈ ${hundredths(work)} Дж` };
  const exact = Math.abs(work * 100 - Math.round(work * 100)) < 1e-8;
  return { tension: `${number(tension)} Н`, work: `${exact ? "" : "≈ "}${number(work)} Дж` };
}
function describe(cm) {
  const { tension, work } = measurements(cm);
  return `${reading(cm)}. Сила ${tension}. Работа ${work}.`;
}

// Открытый проём высотой 200 единиц. Разметка на ткани через 50 см.
// Намотанная часть полотна скрывается за валиком радиусом 13 единиц.
const street = <LessonProp name="blind-tram" x={27} y={34} width={306} height={204} />;
const frame = <LessonProp name="blind-sash" x={0} y={0} width={360} height={252} />;
const fabric = <LessonProp name="blind-linen" x={28} y={36} width={304} height={200} />;
const knob = <LessonProp name="blind-spindle" x={329} y={5} width={30} height={30} />;

function WindowShade({ cm }) {
  return <svg className="observation-landscape" viewBox="0 0 360 252" role="img"
    aria-label={`Рулонная штора на окне. Расстояние от валика до нижней кромки ${number(length - position(cm))} м.`}>
    {street}
    <g transform={`translate(0 ${-cm})`}>{fabric}</g>
    {frame}
    <g transform={`rotate(${cm / 13 * 180 / Math.PI} 344 20)`}>{knob}</g>
  </svg>;
}

const x = s => 46 + s * 116;
const y = f => 137 - f * 4.7;
const axes = <g stroke="currentColor" strokeWidth="1.6">
  <path d="M46 28V137H326 M162 133v9 M278 133v9" fill="none" />
  <path d="M41 32L46 22L51 32Z M324 132L334 137L324 142Z" fill="currentColor" />
  <path d="M46 90H162V137" opacity=".6" strokeDasharray="3 4" fill="none" />
  <g stroke="none" textAnchor="middle">
    <text x="46" y="17"><tspan fontStyle="italic">F</tspan>, Н</text>
    <text x="311" y="123"><tspan fontStyle="italic">s</tspan>, м</text>
    <text x="23" y={y(20)+6}>20</text>
    <text x="23" y={y(10)+6}>10</text>
    <text x="30" y="143">0</text>
    <text x={x(1)} y="163">1</text>
    <text x={x(2)} y="163">2</text>
  </g>
  <path d={`M${x(0)} ${y(weight)}L${x(length)} ${y(0)}`} stroke="#326863" strokeWidth="3" />
</g>;

function WorkArea({ cm }) {
  const { tension, raised } = windingBlind(weight, length, cm / 100);
  const u = x(raised), v = y(tension);
  return <svg className="lesson-figure-svg" viewBox="0 -14 350 188" role="img"
    aria-label="Тяга убывает от 20 Н до нуля за два метра. Закрашенная площадь под прямой показывает работу с начала подъёма.">
    <path d={`M46 137V${y(weight)}L${u} ${v}V137Z`} fill="#b5d8cc" />
    {axes}
    <path d={`M${u} 137V${v}`} stroke="#804122" strokeWidth="2" />
    <circle cx={u} cy={v} r="5" stroke="white" strokeWidth="1.6" fill="#984717" />
  </svg>;
}

export function RollerBlind() {
  return <Observation name="Подъём нижнего края шторы" max={200} initial={0} duration={5600}
    stops={[0, 50, midpoint, 150, 200]} holdAt={midpoint} pauseAt={Math.round} reading={reading} describe={describe}>
    {(cm, playing) => {
      const { tension, work } = measurements(cm, playing);
      return <>
        <WindowShade cm={cm} />
        <WorkArea cm={cm} />
        <dl className="observation-speeds blind-readings">
          <div><dt>Тяга</dt><dd>{tension}</dd></div>
          <div><dt>Работа</dt><dd>{work}</dd></div>
        </dl>
      </>;
    }}
  </Observation>;
}
