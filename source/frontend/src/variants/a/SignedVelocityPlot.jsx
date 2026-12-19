import { useId } from "react";

const amount = new Intl.NumberFormat("ru", { maximumFractionDigits: 2 }).format;
const signed = value => value > 0 ? `+${amount(value)}` : amount(value).replace("-", "−");
const width = 300;
const height = 160;

export function SignedVelocityPlot({ startSpeed = 6, endSpeed = -4, seconds = 5 }) {
  const hatch = useId();
  const zeroTime = seconds * startSpeed / (startSpeed - endSpeed);
  const high = Math.max(startSpeed, endSpeed);
  const low = Math.min(startSpeed, endSpeed);
  const x = time => time / seconds * width;
  const y = velocity => 13 + (high - velocity) / (high - low) * 134;
  const zeroY = y(0);
  const turnX = x(zeroTime);
  const firstArea = zeroTime * startSpeed / 2;
  const secondArea = (seconds - zeroTime) * endSpeed / 2;
  const displacement = firstArea + secondArea;
  const distance = Math.abs(firstArea) + Math.abs(secondArea);
  const firstTriangle = `M0 ${zeroY}V${y(startSpeed)}L${turnX} ${zeroY}Z`;
  const lastTriangle = `M${turnX} ${zeroY}H${width}V${y(endSpeed)}Z`;

  return <div className="signed-velocity-figure">
    <p className="signed-velocity-quantity" aria-hidden="true">v<sub>x</sub>, м/с</p>
    <div className="signed-velocity-grid">
      <div className="signed-velocity-levels" aria-hidden="true">
        {[high, 0, low].map(velocity => <span key={velocity} style={{ top: `${y(velocity) / height * 100}%` }}>{signed(velocity)}</span>)}
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img"
        aria-label={`Проекция скорости от ${signed(startSpeed)} до ${signed(endSpeed)} м/с за ${amount(seconds)} с. Смена направления через ${amount(zeroTime)} с.`}>
        <defs>
          <pattern id={hatch} width="8" height="8" patternUnits="userSpaceOnUse">
            <path className="signed-velocity-hatch" d="M-2 2 2 -2M0 8 8 0M6 10 10 6" />
          </pattern>
        </defs>
        <path className="signed-velocity-positive" d={firstArea > 0 ? firstTriangle : lastTriangle} />
        <path className="signed-velocity-negative" d={firstArea < 0 ? firstTriangle : lastTriangle} />
        <path fill={`url(#${hatch})`} d={firstArea < 0 ? firstTriangle : lastTriangle} />
        <path className="signed-velocity-guide" d={`M0 ${y(high)}H${width}M0 ${y(low)}H${width}M${turnX} ${zeroY}V${height}`} />
        <path className="signed-velocity-axis" d={`M0 0V${height}M0 ${zeroY}H${width}`} />
        <path className="signed-velocity-line" d={`M0 ${y(startSpeed)}L${width} ${y(endSpeed)}`} />
      </svg>
      <div className="signed-velocity-times" aria-hidden="true">
        {[0, zeroTime, seconds].map(time => <span key={time} style={{ left: `${time / seconds * 100}%` }}>{amount(time)}</span>)}
      </div>
    </div>
    <p className="signed-velocity-time-unit" aria-hidden="true">t, с</p>
    <dl className="signed-velocity-legs">
      <div data-negative={firstArea < 0}>
        <dt>До разворота <small>0–{amount(zeroTime)} с</small></dt><dd>{signed(firstArea)} м</dd>
      </div>
      <div data-negative={secondArea < 0}>
        <dt>После разворота <small>{amount(zeroTime)}–{amount(seconds)} с</small></dt><dd>{signed(secondArea)} м</dd>
      </div>
    </dl>
    <dl className="signed-velocity-totals">
      <div>
        <dt>Перемещение по оси</dt>
        <dd>{signed(firstArea)} {secondArea < 0 ? "−" : "+"} {amount(Math.abs(secondArea))} = <strong>{signed(displacement)} м</strong></dd>
      </div>
      <div>
        <dt>Весь путь</dt><dd>{amount(Math.abs(firstArea))} + {amount(Math.abs(secondArea))} = <strong>{amount(distance)} м</strong></dd>
      </div>
    </dl>
  </div>;
}
