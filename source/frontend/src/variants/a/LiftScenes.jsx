import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Figure, Prop } from "@/lessons/kit/index";
import { fallingSupport } from "@/lib/studyModels";
import { Observation } from "./Observation";
import { Slider } from "@/components/ui/slider";
import { LessonArtwork } from "./LessonArt";
import { PhysicsArrow as Arrow } from "./PhysicsArrow";

function forcesOnRider(mass, gravity, acceleration) {
  return { gravityForce: mass * gravity, supportForce: mass * (gravity + acceleration) };
}

export function ElevatorScale({ figure }) {
  const [acceleration, setAcceleration] = useState(0);
  const gravity = 10;
  const { gravityForce, supportForce } = forcesOnRider(50, gravity, acceleration);
  const accelerationText = (acceleration > 0 ? "+" : "") + String(acceleration).replace("-", "−") + " м/с²";
  const accelerationTip = 56 - Math.sign(acceleration) * 24;
  const accelerationDirection = acceleration === 0 ? "" : acceleration > 0 ? " вверх" : " вниз";

  return <div className="elevator-study" data-nodrag>
    {figure.art && <div className="elevator-picture">
      <LessonArtwork art={figure.art} sizes="(max-width:740px) calc(100vw - 76px), 520px" />
      <svg className="elevator-meter" viewBox="0 0 768 512" aria-hidden="true">
        <text x="377" y="416" textAnchor="middle" dominantBaseline="central">{supportForce} Н</text>
      </svg>
      <svg className="elevator-vector" viewBox="0 0 65 112" aria-hidden="true">
        <Arrow from={[18,81]} to={[18,33]} color="#f3dcdc" />
        <text x="18" y="21" textAnchor="middle">y</text>
        {acceleration !== 0 && <Arrow from={[42,56]} to={[42,accelerationTip]} color="#ffda95" />}
        <text x={acceleration === 0 ? 32.5 : 42} y="100" textAnchor="middle">{acceleration === 0 ? "aᵧ = 0" : "aᵧ"}</text>
      </svg>
    </div>}
    <div className="elevator-control">
      <span>Ускорение лифта</span><output>{accelerationText}</output>
      <Slider value={[acceleration]} min={-gravity} max={4} step={2} onValueChange={([value]) => setAcceleration(value)}
        className="lesson-reflection-slider" thumbProps={{ "aria-label": "Ускорение лифта", "aria-valuetext": accelerationText + accelerationDirection }} />
    </div>
    <div role="status" aria-atomic="true">
      <dl className="elevator-readings">
        <div><dt>На весах</dt><dd>{supportForce} Н</dd></div>
        <div><dt>Сила тяжести</dt><dd>{gravityForce} Н</dd></div>
        <div><dt>Перегрузка</dt><dd>{decimal(supportForce / gravityForce)}</dd></div>
      </dl>
      <p className="elevator-status">{supportForce === 0 ? "Свободное падение."
        : acceleration > 0 ? "Вес больше обычного." : acceleration < 0 ? "Вес меньше обычного." : "Ускорение равно нулю."}</p>
    </div>
  </div>;
}

const decimal = new Intl.NumberFormat("ru", { maximumFractionDigits: 2 }).format;
const secondsText = new Intl.NumberFormat("ru", { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format;
const initialLevel = 66;
const perCm = 6.7;
const scaleX = 255;
const dropFrame = (down, tick) => fallingSupport(0.05, 10, down, tick / 100);

function DropScale() {
  return <g fill="#fff3d8" fontSize="18" fontWeight="550">
    <text x={scaleX} y={initialLevel - 23}>см</text>
    <path d="M255 66v201" stroke="currentColor" />
    {Array.from({ length: 31 }, (_, cm) => <g key={cm} transform={"translate(" + scaleX + " " + (initialLevel + perCm * cm) + ")"}>
      <path d={cm % 5 === 0 ? "M0 0h10" : "M0 0h5"} stroke="currentColor" />
      {cm % 10 === 0 && <text x="15" y="6">{cm}</text>}
    </g>)}
  </g>;
}

function FallingBook({ down, tick }) {
  const { book, ball, gap } = dropFrame(down, tick);
  const surface = initialLevel + perCm * book * 100;
  const contact = initialLevel + perCm * ball * 100;
  // The cover starts 3 px inside the 510 px illustration. The ball has
  // a narrow transparent margin below its last opaque row, too.
  return <Figure sheet="square" className="falling-support-board" title="Мяч на опускающейся книге"
    desc={"Книга опустилась на " + decimal(book * 100) + " см, мяч на " + decimal(ball * 100) + " см."}>
    <image href="/art/mechanics/study/drop-board-v1.webp" width="320" height="320" />
    <DropScale />
    <path d={"M210 " + surface + "H" + scaleX} stroke="#ffe0a2" strokeDasharray="4 3" strokeWidth="1.5" />
    {gap > 0 && <path d={"M132 " + contact + "H" + scaleX} stroke="white" strokeDasharray="3 4" strokeWidth="1.5" />}
    <Prop name="closed-book" x={132} y={surface - 0.94} anchor="top" width={160} />
    <ellipse cx="132" cy={surface + 1} rx="16" ry="1.8" fill="#341a23" opacity={0.45 * Math.exp(-gap * 90)} />
    <Prop name="orange-ball" x={132} y={contact + 0.75} anchor="bottom" width={40.2} />
  </Figure>;
}

export function FallingSupport() {
  const [down, setDown] = useState(10);
  const weight = dropFrame(down, 0).weight;
  const reading = tick => secondsText(tick / 100) + " с · зазор " + decimal(dropFrame(down, tick).gap * 100) + " см";
  return <div className="falling-support" data-nodrag>
    <fieldset>
      <legend>Ускорение книги вниз</legend>
      <div className="lesson-experiment-options">
        {[6, 10, 14].map(value => <Button key={value} type="button" variant="ghost"
          data-down={value} aria-pressed={down === value} data-state={down === value ? "on" : "off"}
          onClick={() => setDown(value)}>{value} м/с²</Button>)}
      </div>
    </fieldset>
    <Observation name="Время падения" max={20} duration={3200} initial={0} stops={[0, 5, 10, 15, 20]} reading={reading}>
      {tick => <FallingBook down={down} tick={tick} />}
    </Observation>
    <div role="status">Вес мяча при движении <strong>{decimal(weight)} Н</strong></div>
  </div>;
}

export function LiftForceComparison({ mass = 50, gravity = 10, acceleration = -2, velocityDirection = 1 }) {
  const { gravityForce, supportForce } = forcesOnRider(mass, gravity, acceleration);
  const forceScale = 50 / Math.max(gravityForce, supportForce);
  const origin = [40, 67];

  return <div className="lift-force-example">
    <div className="lift-motion-example">
      <p>Движение кабины</p>
      <dl>
        <div><dt>Скорость <b aria-hidden="true">{velocityDirection > 0 ? "↑" : "↓"}</b></dt><dd>{velocityDirection > 0 ? "Вверх" : "Вниз"}</dd></div>
        <div><dt>Ускорение <b aria-hidden="true">{acceleration > 0 ? "↑" : "↓"}</b></dt><dd>{acceleration > 0 ? "Вверх" : "Вниз"}</dd></div>
      </dl>
    </div>
    <div className="lift-forces-on-body">
      <p>Силы на человека</p>
      <div className="lift-force-diagram">
        <svg viewBox="0 0 80 134" role="img"
          aria-label={`Реакция весов вверх, ${supportForce} ньютонов. Сила тяжести вниз, ${gravityForce} ньютонов.`}>
          <g className="lift-support"><Arrow from={origin} to={[40, 67 - supportForce * forceScale]} color="currentColor" /></g>
          <g className="lift-gravity"><Arrow from={origin} to={[40, 67 + gravityForce * forceScale]} color="currentColor" dashed /></g>
          <circle className="lift-force-origin" cx={origin[0]} cy={origin[1]} r="4" />
        </svg>
        <dl>
          <div className="lift-support"><dt>Реакция весов <i>N</i></dt><dd>{supportForce} Н вверх</dd></div>
          <div className="lift-gravity"><dt>Сила тяжести <i>mg</i></dt><dd>{gravityForce} Н вниз</dd></div>
        </dl>
      </div>
    </div>
  </div>;
}
