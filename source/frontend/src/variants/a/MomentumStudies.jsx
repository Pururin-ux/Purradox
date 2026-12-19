import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { collisionState, pendulumArc, stopPulse } from "@/lib/studyModels";
import { LessonProp } from "./LessonArt";
import { Observation } from "./Observation";

const decimal = (n, digits) => n.toFixed(digits).replace(".", ",").replace("-", "−");
const pulses = [
  { title: "Жёсткий упор", end: .2, peak: 40, color: "#674683", dashed: true },
  { title: "Мягкий упор", end: .4, peak: 20, color: "#286b66" },
];
const x = time => 55 + time * 600;
const y = force => 62 - force * 3;
const pulseArea = (time, { end, peak }) => {
  const corner = time >= end / 2 ? `L${x(end / 2)} ${y(-peak)}` : "";
  const stop = x(Math.min(time, end));
  const { force } = stopPulse(time, end, peak);
  return `M${x(0)} ${y(0)} ${corner} L${stop} ${y(force)} V${y(0)}Z`;
};
const pulseAxes = <g>
  <path d="M55 195V62H332 M55 62V34" fill="none" stroke="currentColor" strokeWidth="1.7" />
  <path d="M49 40L55 28L61 40Z M328 56L340 62L328 68Z" fill="currentColor" />
  <text x="55" y="20" textAnchor="middle"><tspan fontStyle="italic">F</tspan>ₓ, Н</text>
  <text x="339" y="21" textAnchor="end"><tspan fontStyle="italic">t</tspan>, с</text>
  <text x="44" y="68" textAnchor="end">0</text>
  {[1, 2, 3, 4].map(tick => <g key={tick}>
    <text x={x(tick / 10)} y="47" textAnchor="middle">0,{tick}</text>
    <path d={`M${x(tick / 10)} 57v10`} stroke="currentColor" strokeWidth="1.4" />
  </g>)}
  {pulses.map(({ peak, end, color, dashed }) => <g key={end}>
    <text x="44" y={y(-peak) + 6} textAnchor="end">−{peak}</text>
    <path d={`M55 ${y(-peak)}H${x(end / 2)}V62`} fill="none" stroke="currentColor"
      strokeOpacity=".6" strokeWidth="1.25" strokeDasharray="2 5" />
    <path d={`M55 62L${x(end / 2)} ${y(-peak)}L${x(end)} 62`} className="impact-pulse-line"
      fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" strokeDasharray={dashed ? "7 4" : undefined} />
  </g>)}
</g>;

const impulseReading = (time, { end, peak }) => {
  const { impulse } = stopPulse(time, end, peak);
  return impulse < 0 && impulse > -.005 ? "≈ 0 Н·с" : `${decimal(impulse, 2)} Н·с`;
};
const seconds = ms => Math.round(ms) / 1000;

export function ImpactPulse() {
  const elapsed = ms => `Прошло ${decimal(seconds(ms), 3)} с`;
  return <Observation name="Время после касания упора" initial={0} duration={4200} max={400} pauseAt={Math.round}
    stops={[0, 100, 200, 300, 400]} holdAt={200} reading={elapsed}
    describe={ms => [elapsed(ms), ...pulses.map(p => `${p.title}, ${impulseReading(seconds(ms), p)}`)].join(". ")}>
    {ms => <>
      <svg viewBox="0 0 355 201" className="lesson-figure-svg" role="img"
        aria-label="Проекция силы отрицательна. У жёсткого упора за 0,2 секунды она достигает минимума −40 ньютонов и возвращается к нулю. У мягкого минимум −20 ньютонов, весь удар длится 0,4 секунды.">
        {pulses.map(p => <path key={p.end} className="impact-pulse-fill" d={pulseArea(seconds(ms), p)}
          fill={p.color} opacity=".2" />)}
        {pulseAxes}
        <path d={`M${x(seconds(ms))} 55V195`} stroke="currentColor" strokeWidth="1.75" />
        {pulses.map(p => <circle key={p.end} cx={x(seconds(ms))} cy={y(stopPulse(seconds(ms), p.end, p.peak).force)}
          r="4.25" stroke="white" strokeWidth="1.5" fill={p.color} />)}
      </svg>
      <dl className="impact-pulse-key">
        {pulses.map(p => <div key={p.end}><dt>{p.title}</dt><dd>{impulseReading(seconds(ms), p)}</dd></div>)}
      </dl>
    </>}
  </Observation>;
}

// Equal radii, thread length to the centres 240 mm. Both pivots are in the
// plane of motion. At contact the strings are vertical and centres level.
const length = 0.24;
const gravity = 10;
const incoming = 1.2;
const approach = pendulumArc(-incoming, length, gravity);
const pairs = [
  { id: "equal", left: 100, right: 100 },
  { id: "heavy", left: 200, right: 100 },
  { id: "light", left: 100, right: 200 },
].map(({ id, left, right }) => {
  const { v1, v2 } = collisionState(left / 1000, right / 1000, incoming, 0, 1);
  return {
    id, left, right, v1, v2,
    a: pendulumArc(v1, length, gravity), b: pendulumArc(v2, length, gravity),
  };
});

function Bob({ pivot, theta, tone }) {
  const cx = pivot + length * 1000 * Math.sin(theta);
  const cy = 54 + length * 1000 * Math.cos(theta);
  return <g>
    <line x1={pivot} y1="54" x2={cx} y2={cy} stroke="#f9daab" strokeWidth="2.7" />
    <LessonProp name="impact-ferrule" x={cx - 12} y={cy - 42} width={24} height={24}
      transform={`rotate(${-theta * 180 / Math.PI} ${cx} ${cy})`} />
    <LessonProp name={tone} x={cx - 36} y={cy - 36} width={72} height={72} />
  </g>;
}

const speed = v => v === 0 ? "покой" : `${decimal(Math.abs(v), 1)} м/с ${v < 0 ? "влево" : "вправо"}`;
const contact = Math.round(2000 * approach.duration); // half-millisecond ticks
const end = contact + 400;
const motion = pos => pos === 0 ? "Отпускаем левый шар" : pos < contact ? "До удара" : pos === contact ? "Касание" : "После удара";

export function PendulumImpact() {
  const [pair, setPair] = useState(pairs[0]);
  const { left, right, v1, v2, a, b } = pair;
  const speeds = pos => pos <= contact ? [incoming, 0] : [v1, v2];
  return <>
    <div className="impact-masses">
      Массы шаров слева и справа, г
      <ToggleGroup type="single" className="lesson-experiment-options" aria-label="Массы левого и правого шаров в граммах"
        value={pair.id} onValueChange={id => { if (id) setPair(pairs.find(p => p.id === id)); }}>
        {pairs.map(p => <ToggleGroupItem key={p.id} value={p.id}>{p.left} и {p.right}</ToggleGroupItem>)}
      </ToggleGroup>
    </div>
    <Observation key={pair.id} name="Ход столкновения" duration={3400} initial={0} max={end} holdAt={contact}
      stops={[0, Math.floor(contact / 2), contact, contact + 200, end]} reading={motion}
      describe={pos => `${motion(pos)}. Скорости ${pos <= contact ? "перед ударом" : "сразу после удара"}. Слева ${speed(speeds(pos)[0])}, справа ${speed(speeds(pos)[1])}.`}>
      {pos => {
        const before = pos <= contact;
        const time = (pos - contact) / 2000;
        const [u, v] = speeds(pos);
        return <>
          <svg className="observation-landscape" viewBox="0 0 600 375" role="img"
            aria-label={`Слева золотистый шар ${left} г, справа бирюзовый ${right} г. ${motion(pos)}.`}>
            <LessonProp name="impact-cabinet" x={0} y={0} width={600} height={375} />
            <Bob pivot={270} theta={before ? approach.at(-time) : a.at(time)} tone="impact-amber" />
            <Bob pivot={330} theta={before ? 0 : b.at(time)} tone="impact-lagoon" />
          </svg>
          <div className="impact-snapshot">Скорости {before ? "перед ударом" : "сразу после удара"}</div>
          <dl className="observation-speeds">
            <div><dt>Левый</dt><dd>{speed(u)}</dd></div>
            <div><dt>Правый</dt><dd>{speed(v)}</dd></div>
          </dl>
        </>;
      }}
    </Observation>
  </>;
}
