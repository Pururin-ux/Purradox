import { memo, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Arrow, Axes, Figure, Label, Prop, palette, stroke } from "@/lessons/kit";
import { motionState } from "@/lib/studyModels";
import { Observation } from "./Observation";

const number = new Intl.NumberFormat("ru", { maximumFractionDigits: 2 });
const decimal = value => number.format(Math.abs(value) < .005 ? 0 : value);
const gravity = 10;
const dotted = stroke.hair + " " + stroke.dash;
const rounded = t => Math.round(t * 100) / 100;
const signed = velocity => {
  const v = rounded(velocity);
  return v === 0 ? "0" : (v > 0 ? "+" : "−") + decimal(Math.abs(v));
};

// The ball moves on the vertical track. The graph advances in seconds, not metres.
const yAt = height => 173 - height * 6.4;
const xAt = t => 91 + 43 * t;
const vertical = t => motionState(20, -gravity, t);
const HeightPlot = memo(function HeightPlot() {
  return <>
    <path d="M22 45V173" className={dotted} stroke={palette.guide} />
    <Axes origin={[xAt(0), yAt(0)]} xEnd={310} yEnd={10} xLabel="$t$, с" yLabel="$h$, м"
      xTicks={[0,1,2,3,4].map(label => ({ at:xAt(label), label }))}
      yTicks={[15,20].map(label => ({ at:yAt(label), label }))} />
    <path d="M91 45H177V173 M91 77H220V173 M134 77V173" className={dotted} stroke={palette.guide} />
    <path d="M91 173Q177 -83 263 173" className={stroke.bold} stroke={palette.accent} />
    {[1,2,3].map(t => <circle key={t} cx={xAt(t)} cy={yAt(vertical(t).x)} r="3.5"
      className={stroke.solid} fill={palette.paper} stroke={palette.accent} />)}
  </>;
});

function verticalReading(position) {
  const t = rounded(position);
  const { x, v } = vertical(t);
  return `${decimal(t)} с · высота ${decimal(x)} м\nПо вертикали ${signed(v)} м/с`;
}

export function TossHeight() {
  return <Observation name="Время вертикального броска" initial={0} duration={4000} max={4}
    step={0.1} stops={[1,2,3,4]} reading={verticalReading} pauseAt={rounded}>
    {t => {
      const { x:height, v } = vertical(t);
      const vy = vertical(rounded(t)).v;
      const x = xAt(t), y = yAt(height);
      const half = Math.min(20, x - xAt(0), xAt(4) - x);
      const slope = -v * 6.4 / 43;
      return <Figure sheet="standard" tone="cream" title="Бросок вверх и график высоты"
        desc="Слева мяч летит строго по вертикали. Справа точка движется по графику. Через одну и три секунды высота 15 метров, через две — 20 метров.">
        <HeightPlot />
        <path className={stroke.hair + " " + stroke.dot} stroke={palette.velocity} d={`M22 ${y}H50 M91 ${y}H${x}`} />
        {vy !== 0 && <Arrow kind="velocity" from={[22,y - Math.sign(vy) * 9]} to={[22,y - Math.sign(vy) * 9 - 1.55 * vy]} />}
        <Prop name="orange-ball" x={22} y={y} width={18} />
        {t > 0 && t < 4 && <path className={stroke.bold} stroke={palette.velocity}
          d={`M${x-half} ${y-half*slope}L${x+half} ${y+half*slope}`} />}
        <circle cx={x} cy={y} r={5} className={stroke.solid} fill={palette.warm} stroke={palette.ink} />
      </Figure>;
    }}
  </Observation>;
}

// Artwork coordinates are in the 320 × 216 sheet. The release and catch are 4.8 m apart.
// The same scale applies to height and distance. No interpolation between hand-drawn poses.
const origin = 43, hand = 133.6, scale = (275 - origin) / 4.8;
function pass(vx, vy) {
  const duration = 2 * vy / gravity;
  const span = scale * vx * duration;
  const rise = scale * motionState(vy, -gravity, duration / 2).x;
  return { vx, vy, duration, path:`M${origin} ${hand}q${span/2} ${-2*rise} ${span} 0` };
}
const passes = { low:pass(6,4), high:pass(4,6) };

const Lakeside = memo(function Lakeside({ mode }) {
  const other = mode === "low" ? "high" : "low";
  return <>
    <image href="/art/lesson-plates/lakeside-pass-v1.webp" width="320" height="216" preserveAspectRatio="xMidYMid slice" />
    <path d={passes[other].path} stroke={palette.paper} className={dotted} opacity=".82" />
    <path d={passes[mode].path} stroke={palette.warm} className={stroke.line} />
  </>;
});

export function BallPass() {
  const [mode, setMode] = useState("low");
  const { vx, vy, duration } = passes[mode];
  const reading = position => {
    const t = rounded(position);
    const { x, v } = motionState(vy, -gravity, t);
    return `${decimal(t)} с · подъём ${decimal(x)} м\nВправо ${decimal(vx * t)} м · ${vx} м/с\nПо вертикали ${signed(v)} м/с`;
  };
  return <>
    <ToggleGroup type="single" value={mode} onValueChange={v => v && setMode(v)}
      aria-label="Передача мяча" className="lesson-experiment-options lesson-stop-options" data-nodrag>
      <ToggleGroupItem value="low">Низкая</ToggleGroupItem>
      <ToggleGroupItem value="high">Высокая</ToggleGroupItem>
    </ToggleGroup>
    <Observation key={mode} name="Время передачи" initial={0} max={duration} duration={5000 * duration}
      stops={[1,2,3,4].map(part => rounded(part * duration / 4))} step={0.05} reading={reading} pauseAt={rounded}>
      {time => {
        const { x:height } = motionState(vy, -gravity, time);
        const v = vy - gravity * rounded(time);
        const x = origin + vx * time * scale, y = hand - height * scale;
        // The velocity vector fades out just before the catch, clear of the receiver.
        const opacity = Math.max(0, Math.min(1, (0.88 - time / duration) * 10));
        return <Figure sheet="standard" className="observation-landscape" title="Передача через лужайку"
          desc="У двух траекторий общий старт и финиш. Низкая передача на 4,8 метра занимает 0,8 секунды, высокая 1,2 секунды. В вершине мяч летит вправо.">
          <Lakeside mode={mode} />
          <g opacity={opacity}>
            <Arrow kind="velocity" from={[x,y]} to={[x+5*vx,y-5*v]} color={palette.paper} />
          </g>
          <Prop name="orange-ball" x={x} y={y} width={15} />
        </Figure>;
      }}
    </Observation>
  </>;
}

export function BallAngle() {
  return <Figure sheet="wide" title="Начальная скорость и её проекции"
    desc="Угол альфа отсчитывается от горизонтали к направлению скорости. По горизонтали 6 метров в секунду, вверх 4 метра в секунду.">
    <Arrow from={[34,137]} to={[202,137]} />
    <Arrow from={[202,137]} to={[202,25]} />
    <path d="M191 137V126H202 M74 137A40 40 0 0 0 67.28 114.81" className={stroke.line} stroke={palette.guide}/>
    <Arrow from={[34,137]} to={[202,25]} kind="velocity" />
    <Prop name="orange-ball" x={34} y={137} width={20} />
    <Label x={106} y={76} text="$v_0$" anchor="end" color={palette.velocity} />
    <Label x={99} y={125} text={"$\\alpha$"} anchor="middle" />
    <Label x={118} y={163} text="$v_{0x}=6$ м/с" anchor="middle" />
    <Label x={213} y={88} text="$v_{0y}=4$ м/с" />
  </Figure>;
}
