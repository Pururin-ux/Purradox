import { PhysicsArrow } from "./PhysicsArrow";

export const fieldComponents = [300, 400];
const origin = [151, 112];
const vectorScale = 0.19;

export function FieldSumDiagram({ showSources = false, showLower = true, showSum = true }) {
  const [horizontal, vertical] = fieldComponents;
  const first = [origin[0] + horizontal * vectorScale, origin[1]];
  const second = [origin[0], origin[1] - vertical * vectorScale];
  const total = [first[0], second[1]];
  const description = showSum
    ? "В точке P поле E₁ направлено вправо, поле E₂ вверх. Их сумма E идёт по диагонали и равна 500 Н/Кл."
    : showLower ? "В точке P поле E₁ направлено вправо, поле E₂ вверх."
      : "От левого заряда поле E₁ в точке P направлено вправо.";

  return <svg className="electric-diagram electric-field-sum" viewBox={showSources ? "0 0 303 224" : "122 8 134 132"}
    role="img" aria-label={description}>
    {showSources && <g aria-hidden="true">
      <path className="electric-guide" d="M56 112H148M151 115V190" />
      <circle className="electric-charge electric-charge-warm" cx="55" cy="112" r="17" />
      <text x="55" y="118" textAnchor="middle" className="electric-sign">+</text>
      <g opacity={showLower ? 1 : .55}>
        <circle className="electric-charge electric-charge-cool" cx="151" cy="207" r="15" />
        <text x="151" y="213" textAnchor="middle" className="electric-sign">+</text>
      </g>
    </g>}
    {showSum && <polyline className="electric-guide" points={[first, total, second].map(point => point.join(",")).join(" ")} />}
    <PhysicsArrow from={origin} to={first} color="var(--electric-force)" />
    {showLower && <PhysicsArrow from={origin} to={second} color="var(--electric-field)" />}
    {showSum && <PhysicsArrow from={origin} to={total} color="var(--electric-sum)" />}
    <circle cx={origin[0]} cy={origin[1]} r="3.6" fill="var(--electric-ink)" />
    <text x="131" y="133">P</text>
    <text x="215" y="118">E₁</text>
    {showLower && <text x="141" y="25">E₂</text>}
    {showSum && <text x="216" y="35">E</text>}
  </svg>;
}

export function ElectricForceBalance({ negative = false }) {
  const fieldDirection = negative ? "вниз" : "вверх";
  const sign = negative ? "−" : "+";
  const charge = negative ? "отрицательный" : "положительный";
  const center = [76, 72];
  const fieldStart = [166, negative ? 34 : 110];
  const fieldEnd = [166, negative ? 110 : 34];
  return <svg className="electric-diagram electric-balance" viewBox="0 0 220 148" role="img"
    aria-label={"На " + charge + " заряд действуют равные силы: электрическая вверх, тяжесть вниз. Поле направлено " + fieldDirection + "."}>
    <PhysicsArrow from={center} to={[76,18]} color="var(--electric-sum)" />
    <PhysicsArrow from={center} to={[76,126]} color="var(--electric-force)" />
    <circle className={"electric-charge " + (negative ? "electric-charge-cool" : "electric-charge-warm")} cx={center[0]} cy={center[1]} r="13" />
    <text x={center[0]} y="79" className="electric-sign" textAnchor="middle">{sign}</text>
    <text x="57" y="27" textAnchor="end">Fₑ</text>
    <text x="57" y="131" textAnchor="end">mg</text>
    <PhysicsArrow from={fieldStart} to={fieldEnd} color="var(--electric-field)" />
    <text x="180" y="78">E</text>
  </svg>;
}
