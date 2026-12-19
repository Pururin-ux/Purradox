import { useCallback, useId, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Rich } from "@/components/shared/Tex";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { gasWallTrial } from "@/lib/studyModels";
import { useTouchPress } from "@/lib/useTouchPress";
import { PhysicsArrow } from "./PhysicsArrow";
import { updateTrialReading, useExperimentObservations, useLessonTrial } from "./useLessonTrial";

const art = "/art/lesson-plates/";
const jarParticles = [
  [90, 89, -20, 12], [122, 74, 19, 15], [166, 85, -15, -21],
  [91, 135, 20, -12], [133, 125, -19, -15], [165, 142, 15, 21],
];

export function GasMolecules() {
  return <svg viewBox="0 0 255 207" className="gas-jar" role="img"
    aria-label="Шесть условных отметок под стеклом. Стрелки скоростей направлены в разные стороны.">
    <image href={art + "gas-bell-jar.webp"} x="45" y="10" width="166" height="188" />
    <path className="gas-system-outline" d="M61 171V94a67 49 0 0 1 134 0v77l10 20H51l10-20Zm0 0h134M119 46a12 12 0 1 1 19 0" />
    {jarParticles.map(([x, y, dx, dy]) => <g key={x}>
      <PhysicsArrow from={[x, y]} to={[x + dx, y + dy]} color="var(--gas-ink)" />
      <circle className="gas-jar-dot" cx={x} cy={y} r="3.3" />
    </g>)}
  </svg>;
}

const mixingPositions = {
  left: [[74, 43], [112, 53], [166, 48], [87, 74], [151, 87], [191, 65], [115, 89], [61, 89]],
  right: [[256, 46], [289, 49], [339, 43], [242, 75], [307, 74], [367, 68], [270, 91], [331, 91]],
};

const mixingStages = [
  { leftOxygen: [0, 1, 2, 3, 4, 5, 6, 7], rightOxygen: [], button: "Снять перегородку", status: "Газы пока разделены." },
  { leftOxygen: [0, 1, 2, 3, 4, 7], rightOxygen: [0, 3], button: "Посмотреть позже", status: "Граница открыта. Молекулы проходят в обе стороны." },
  { leftOxygen: [0, 2, 3, 7], rightOxygen: [0, 3, 4, 6], button: "Новый опыт", status: "Состав выровнялся. Стрелки показывают движение двух молекул кислорода в разные стороны." },
];

function Chamber({ children }) {
  return <svg viewBox="0 0 420 136" className="gas-chamber" aria-hidden="true">
    <image href={art + "gas-mixing-chamber.webp"} x="0" y="4" width="420" height="126" preserveAspectRatio="none" />
    <rect className="gas-system-outline" x="37" y="25" width="343" height="84" rx="9" />
    {children}
  </svg>;
}

function GasSideCounts({ name, oxygen }) {
  return <div className="gas-mix-side">
    <dt>{name}</dt>
    <dd><span>{oxygen} O₂</span><span>{mixingPositions.left.length - oxygen} N₂</span></dd>
  </div>;
}

export function GasMixing() {
  const [step, setStep] = useState(0);
  const { leftOxygen, rightOxygen, button, status } = mixingStages[step];
  const press = useTouchPress();
  return <section className="gas-mix" aria-label="Смешивание газов" data-nodrag>
    <Chamber>
      {step === 0 ? <>
        <path d="M210 19V109" className="gas-partition" />
        <path d="M198 19h24" className="gas-partition-grip" />
      </>
        : <path d="M210 28V104" className="gas-old-boundary" />}
      {step === 2 && <g className="gas-exchange">
        <PhysicsArrow from={[179, 48]} to={[233, 48]} color="var(--gas-incoming)" />
        <PhysicsArrow from={[229, 75]} to={[182, 75]} color="var(--gas-incoming)" />
      </g>}
      {Object.entries(mixingPositions).map(([side, points]) => {
        const oxygen = side === "left" ? leftOxygen : rightOxygen;
        return points.map(([x, y], index) => <circle key={side + index} className={oxygen.includes(index) ? "gas-oxygen" : "gas-nitrogen"}
          cx={x + (step === 0 ? 0 : step * ((index % 3) - 1) * 4)} cy={y + (step === 1 ? (index % 2 ? -4 : 4) : 0)} r="4.9" />);
      })}
    </Chamber>
    <div className="gas-legend" aria-label="Обозначения на рисунке">
      <span><i className="gas-oxygen" aria-hidden="true" /><span>Кислород O₂</span></span>
      <span><i className="gas-nitrogen" aria-hidden="true" /><span>Азот N₂</span></span>
    </div>
    <div className="gas-mix-action">
      <Button type="button" className="gas-action" {...press} onClick={() => setStep((step + 1) % mixingStages.length)}>
        {step === mixingStages.length - 1 && <RotateCcw aria-hidden="true" />}{button}
      </Button>
      <div className="gas-mix-reading" aria-live="polite" aria-atomic="true">
        <p>{status}</p>
        <dl className="gas-mix-counts"><GasSideCounts name="Слева" oxygen={leftOxygen.length} /><GasSideCounts name="Справа" oxygen={rightOxygen.length} /></dl>
      </div>
    </div>
  </section>;
}

const collisionPosition = [240, 94];
const motionIn = [[117, 140], [206, 107]];
const motionOut = [[206, 81], [117, 48]];

export function WallCollision() {
  return <div className="gas-collision">
    <svg viewBox="0 0 365 172" role="img" aria-label="Молекула летит вправо вверх, отражается под тем же углом влево вверх. Стенка получает импульс вправо.">
      <image href={art + "gas-glass-wall.webp"} x="233.6" y="10" width="45" height="157" />
      <path className="gas-system-outline" d="M240 13h26l10 16v110l-10 17h-26Z" />
      <path className="gas-old-boundary" d="M55 94H240" />
      <path className="gas-contact-route" d="M73 157 240 94 73 31" />
      <PhysicsArrow from={motionIn[0]} to={motionIn[1]} color="var(--gas-incoming)" />
      <PhysicsArrow from={motionOut[0]} to={motionOut[1]} color="var(--gas-outgoing)" dashed />
      <PhysicsArrow from={[276, 94]} to={[340, 94]} color="var(--gas-push)" />
      <path className="gas-wall-impulse" d="M277 98h51" />
      <circle className="gas-jar-dot" cx="117" cy="140" r="4.6" />
      <circle className="gas-contact" cx={collisionPosition[0]} cy={collisionPosition[1]} r="4" />
    </svg>
    <div className="gas-trajectory-key">
      <span>Подлёт</span><span>Отскок</span><span>Импульс стенке</span>
    </div>
  </div>;
}

export function GasReadings({ figure, rows = figure?.study?.rows ?? [] }) {
  return <dl className="gas-quantities">
    {rows.map(([label, value]) => <div key={label}>
      <dt><Rich text={label} /></dt><dd><Rich text={value} /></dd>
    </div>)}
  </dl>;
}

const trialDuration = 2;
const firstTrial = gasWallTrial(trialDuration, 1);
const fasterTrial = gasWallTrial(trialDuration, 2);
const startingPositions = gasWallTrial(0, 1).particles;
const trialClock = new Intl.NumberFormat("ru", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format;
const chamberLeft = 40, chamberRight = 378, particleRadius = 4.7;
const trackX = position => chamberLeft + particleRadius + (chamberRight - chamberLeft - 2 * particleRadius) * position;
const laneY = index => 35 + index * 13;
const trialKey = speed => "wall-pressure-" + speed;

export function WallPressureTrial({ experimentJournal }) {
  const title = useId();
  const [speed, setSpeed] = useState(1);
  const marks = useRef(null), timeReading = useRef(null), hitReading = useRef(null);
  const drawFrame = useCallback(time => {
    const { particles, hits } = gasWallTrial(time, speed);
    particles.forEach(({ position, onWall }, index) => {
      const mark = marks.current.children[index];
      mark.setAttribute("cx", trackX(position));
      mark.toggleAttribute("data-contact", onWall);
    });
    updateTrialReading(timeReading.current, trialClock(time) + " с");
    updateTrialReading(hitReading.current, String(hits));
  }, [speed]);
  const { playing, complete, launch, seek } = useLessonTrial(trialDuration, { drawFrame });
  const press = useTouchPress(playing);
  const observed = useExperimentObservations(experimentJournal, complete ? trialKey(speed) : null);
  const first = observed.includes(trialKey(1)) ? firstTrial : undefined;
  const faster = observed.includes(trialKey(2)) ? fasterTrial : undefined;
  const result = speed === 1 ? firstTrial : fasterTrial;

  return <section className="gas-trial" aria-labelledby={title} data-nodrag>
    <header className="gas-trial-heading">
      <h3 id={title}>Две секунды у стенки</h3>
      <p>Сравни две скорости. Молекулы начинают с тех же мест.</p>
    </header>
    <div className="gas-trial-board">
      <div className="gas-trial-drawing">
        <Chamber>
          <path className="gas-counting-wall" d="M378 29V108" />
          {startingPositions.map((_, index) => <line className="gas-lane" key={index} x1={chamberLeft} x2={chamberRight} y1={laneY(index)} y2={laneY(index)} />)}
          <g ref={marks}>{startingPositions.map(({ position }, index) =>
            <circle className="gas-trial-particle" key={index} cx={trackX(position)} cy={laneY(index)} r={particleRadius} />)}
          </g>
        </Chamber>
        <p className="gas-counter" aria-hidden="true"><span ref={timeReading}>0,0 с</span><span>Ударов справа <b ref={hitReading}>0</b></span></p>
      </div>
      <div className="gas-trial-controls">
        <RadioGroup value={String(speed)} aria-label="Скорость молекул" className="gas-speeds" onValueChange={value => {
          seek(0);
          setSpeed(Number(value));
        }}>
          <RadioGroupItem value="1">Исходная</RadioGroupItem>
          <RadioGroupItem value="2">Вдвое выше</RadioGroupItem>
        </RadioGroup>
        <Button type="button" className="gas-action" onClick={launch} aria-disabled={playing || undefined} {...press}>
          {complete ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
          {playing ? "Идёт замер" : complete ? "Повторить замер" : "Начать замер"}
        </Button>
      </div>
    </div>
    <table className="gas-wall-measures" aria-label="Показания двух замеров">
      <thead><tr><th scope="col">За 2 с</th><th scope="col" aria-label="Исходная скорость">v₀</th><th scope="col" aria-label="Удвоенная скорость">2v₀</th></tr></thead>
      <tbody>
        <tr><th scope="row">Удары</th><td>{first?.hits ?? "—"}</td><td>{faster?.hits ?? "—"}</td></tr>
        <tr><th scope="row">Импульс стенке</th><td>{first?.transfer ?? "—"}</td><td>{faster?.transfer ?? "—"}</td></tr>
      </tbody>
    </table>
    {first && faster && <p className="gas-trial-result">За те же 2 с стенка получила в {faster.transfer / first.transfer} раза больший импульс. Площадь стенки та же, значит, во столько же раз выросло среднее давление.</p>}
    <p className="gas-trial-note">За единицу импульса взят один удар при исходной скорости. Для подсчёта видим только движение поперёк стенки.</p>
    <div className="sr-only" role="status">{complete ? `Ударов ${result.hits}, импульс стенке ${result.transfer} условных единиц.` : ""}</div>
  </section>;
}
