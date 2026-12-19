import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Figure, Prop } from "@/lessons/kit";
import { useStudyValue } from "@/lib/useStudyValue";
import { useReadingRef } from "@/lib/useReadingRef";

// Координаты в миллиметрах, лист фанеры 240 × 144. Центр площади силуэта
// с вычетом двух отверстий. Отделка массы не добавляет.
const cx = 102.919768, cy = 73.680333;
const holes = [
  { x: 55, y: 40, end: 2.112899 },
  { x: 139, y: 55, end: 3.221574 },
].map(({ x, y, end }) => {
  const dx = cx - x, dy = cy - y, distance = Math.hypot(dx, dy);
  return {
    angle: Math.atan2(dx, dy) * 180 / Math.PI,
    distance,
    // Засечка заканчивается на кромке. Линию на фанере поворачиваем вместе с ней.
    mark: `M${x + dx * 4.4 / distance} ${y + dy * 4.4 / distance}L${x + dx * end} ${y + dy * end}`,
  };
});
const positions = [
  ["У головы", "Кит висит за отверстие ближе к голове. Вдоль нити проводим первую линию."],
  ["У хвоста", "Первая линия повернулась вместе с китом. Теперь вдоль отвеса проводим вторую."],
  ["Обе линии", "Снимаем кита. Точка пересечения осталась на нём. Здесь его центр тяжести."],
];

export function BalanceMobile() {
  const [step, setStep] = useState(0);
  const resultRef = useReadingRef(step);
  const pin = holes[step];
  const target = pin?.angle ?? 0;
  const angle = useStudyValue(target, 920);
  const ready = angle === target;
  const top = 165 - (pin?.distance ?? 0);
  const [name, description] = positions[step];
  return <div className="balance-mobile" data-nodrag>
    <Figure sheet="square" title={`Подвес кита. ${name}`} desc={description}>
      <g transform={`translate(155 165) rotate(${angle}) translate(${-cx} ${-cy})`}>
        <Prop name="balance-whale" x={0} y={0} width={240} anchor="top-left" />
        {holes.map(({ mark }, i) => <path key={i} d={mark} className="whale-mark"
          opacity={i < step || (i === step && ready) ? 1 : 0} stroke={i === 0 ? "#fff6ce" : "#b4f7f1"}
          strokeWidth="2.6" strokeLinecap="round" fill="none" />)}
      </g>
      {ready && (pin ? <g className="whale-plumb">
        <path d={`M155 ${top}V270`} stroke="#fff9dc" strokeWidth="3" />
        <path d={`M155 ${top}V270`} stroke="#493351" strokeWidth="1.5" />
        <Prop name="plummet" x={155} y={268} height={44} anchor="top" />
        <circle cx="155" cy={top} r="4" fill="#573e45" stroke="#fff3c8" strokeWidth="1.5" />
      </g> : <circle className="whale-plumb" cx="155" cy="165" r="6" fill="#9c3945" stroke="#fff7d9" strokeWidth="2.5" />)}
    </Figure>
    <RadioGroup className="moment-options" aria-label="Подвес кита" value={String(step)} onValueChange={v => setStep(Number(v))}>
      {positions.map(([label], i) => <RadioGroupItem key={label} value={String(i)}>{label}</RadioGroupItem>)}
    </RadioGroup>
    <p className="moment-outcome" ref={resultRef} role="status">{description}</p>
  </div>;
}
