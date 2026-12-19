import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Play, RotateCcw, StepForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { motionState } from "@/lib/studyModels";
import { useTouchPress } from "@/lib/useTouchPress";
import { updateTrialReading, useLessonTrial } from "./useLessonTrial";

const startHeight = 1.25;
const gravity = 10;
const fallTime = Math.sqrt(2 * startHeight / gravity);
const replayDuration = 2.5;
// Use the tabletop and floor in the artwork to calibrate the stage.
const startY = 33.1, groundY = 93.1;
const unitsPerMetre = (groundY - startY) / startHeight;
const sampleCount = 5;
const sampleInterval = fallTime / sampleCount;
const sampleSteps = Array.from({ length: sampleCount }, (_, i) => i * sampleInterval);
const launchStates = [
  { label: "Отпустить", Icon: Play },
  { label: "Летят" },
  { label: "Снова", Icon: RotateCcw },
];
const amount = new Intl.NumberFormat("ru", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format;
const yAt = displacement => Math.min(groundY, startY - unitsPerMetre * displacement);
const fallEasing = "cubic-bezier(0.333333, 0, 0.666667, 0.333333)";
const pushedX = distance => `calc(var(--drop-push-x) + var(--drop-metre) * ${distance})`;
const horizontalMotion = distance => `translateX(calc(var(--drop-metre) * ${distance}))`;
const rulerClip = distance => `inset(0 calc(100% - var(--drop-start-gap) - var(--drop-metre) * ${distance}) 0 0)`;

function Ball({ x, y, released = false, echo = false }) {
  return <span className="drop-ball" data-released={released || undefined} data-echo={echo || undefined} hidden={echo}
    style={{ left: x, top: y + "%", backgroundImage: echo ? undefined : "url('/art/lesson-plates/orange-ball.webp')" }} />;
}

export function DropComparison() {
  const title = useId();
  const traceLabel = useId();
  const [launchSpeed, setLaunchSpeed] = useState(2);
  const falling = useRef(null), pushed = useRef(null), ruler = useRef(null);
  const trail = useRef(null), visibleMarks = useRef(0);
  const timeReading = useRef(null), heightReading = useRef(null), shiftReading = useRef(null);
  const flight = useRef([]);
  const stopFlight = useCallback(() => {
    for (const animation of flight.current) animation.cancel();
    flight.current = [];
  }, []);
  useEffect(() => stopFlight, [stopFlight]);

  const drawFrame = useCallback(time => {
    if (time === replayDuration) stopFlight();
    // The compositor and the readouts use the same instant during the flight.
    const animationTime = flight.current[0]?.currentTime;
    const elapsed = typeof animationTime === "number" ? animationTime / 1000 : time;
    const modelTime = fallTime * Math.min(replayDuration, Math.max(0, elapsed)) / replayDuration;
    const displacement = motionState(0, -gravity, modelTime).x;
    const horizontal = launchSpeed * modelTime;
    if (!flight.current.length) {
      const drop = yAt(displacement) - startY;
      falling.current.style.transform = `translateY(${drop}%)`;
      pushed.current.style.transform = horizontalMotion(horizontal);
      ruler.current.style.clipPath = rulerClip(horizontal);
    }
    let count = 0;
    while (count < sampleSteps.length && sampleSteps[count] < modelTime) count++;
    if (count !== visibleMarks.current) {
      for (let i = 0; i < sampleSteps.length; i++) trail.current.children[i].hidden = i >= count;
      visibleMarks.current = count;
    }
    // All three displayed values refer to the displayed hundredth of a second.
    const clock = Math.round(modelTime * 100) / 100;
    const measuredHeight = startHeight + motionState(0, -gravity, clock).x;
    updateTrialReading(timeReading.current, amount(clock) + " с");
    updateTrialReading(heightReading.current, amount(Math.max(0, measuredHeight)) + " м");
    updateTrialReading(shiftReading.current, amount(clock * launchSpeed) + " м");
  }, [launchSpeed, stopFlight]);
  const { time, playing, complete, launch, seek } = useLessonTrial(replayDuration, { drawFrame });
  const press = useTouchPress(playing);
  const stepPress = useTouchPress(playing);
  const launchState = playing ? 1 : complete ? 2 : 0;

  function nextMark() {
    if (playing) return;
    seek(complete ? 0 : time + replayDuration / sampleCount);
  }

  function launchFlight() {
    if (playing) return;
    stopFlight();
    launch();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !falling.current.animate) return;
    const distance = launchSpeed * fallTime;
    const options = { duration: replayDuration * 1000, fill: "forwards" };
    const start = document.timeline.currentTime;
    flight.current = [
      falling.current.animate([{ transform: "translateY(0%)" }, { transform: `translateY(${groundY - startY}%)` }], { ...options, easing: fallEasing }),
      pushed.current.animate([{ transform: "translateX(0px)" }, { transform: horizontalMotion(distance) }], options),
      ruler.current.animate([{ clipPath: rulerClip(0) }, { clipPath: rulerClip(distance) }], options),
    ];
    if (start !== null) for (const animation of flight.current) animation.startTime = start;
  }

  return <section className="drop-comparison" aria-labelledby={title} aria-describedby={traceLabel} data-nodrag>
    <h3 id={title}>Полёт с высоты 1,25 м</h3>
    <p className="drop-question">Сделай три шага по 0,10 с. Сравни два запуска на одной и той же отметке времени.</p>
    <div className="drop-workbench">
      <div>
        <div className="drop-viewport" aria-hidden="true">
          <img src="/art/lesson-hooks/dva-sharika-scene-v1-600.webp"
            srcSet="/art/lesson-hooks/dva-sharika-scene-v1-600.webp 600w, /art/lesson-hooks/dva-sharika-scene-v1-1200.webp 1200w"
            sizes="(max-width: 400px) calc(180vw - 72px), 672px"
            width="1200" height="400" alt="" draggable="false" />
          <div className="drop-flight-zone" style={{ "--drop-metre": unitsPerMetre + "cqh" }}>
            <div ref={trail}>
              {sampleSteps.map(sample => <Ball key={sample} x={pushedX(motionState(launchSpeed, 0, sample).x)}
                y={yAt(motionState(0, -gravity, sample).x)} echo />)}
            </div>
            <div ref={falling} className="drop-motion-layer">
              <span ref={ruler} className="drop-heightline" style={{ top: startY + "%" }} />
              <Ball x="var(--drop-release-x)" y={startY} released />
              <div ref={pushed} className="drop-motion-layer"><Ball x={pushedX(0)} y={startY} /></div>
            </div>
          </div>
        </div>
        <ul className="drop-legend">
          <li><i /> Без толчка</li><li><i /> Толчок вправо</li><li><span /> Одна высота</li>
          <li id={traceLabel} className="drop-trail-key"><i aria-hidden="true" />Кольца отмечают путь рыжей бусины с шагом {amount(sampleInterval)} с.</li>
        </ul>
      </div>
      <div>
        <div className="drop-controls">
          <div className="drop-actions">
            <p>Скорость вправо</p>
            <RadioGroup value={String(launchSpeed)} aria-label="Начальная скорость вправо" className="drop-speeds" onValueChange={value => {
              stopFlight();
              seek(playing ? 0 : time);
              setLaunchSpeed(Number(value));
            }}>
              <RadioGroupItem value="2">2 м/с</RadioGroupItem>
              <RadioGroupItem value="4">4 м/с</RadioGroupItem>
            </RadioGroup>
          </div>
          <div className="drop-actions">
            <Button type="button" className="drop-launch" onClick={launchFlight} aria-disabled={playing || undefined} {...press}>
              <span className="drop-launch-label">
                {launchStates.map(({ label, Icon }, index) => <span key={label} aria-hidden={index !== launchState || undefined}>
                  {Icon && <Icon aria-hidden="true" />}{label}
                </span>)}
              </span>
            </Button>
            <Button type="button" className="drop-step" variant="ghost" aria-disabled={playing || undefined} onClick={nextMark} {...stepPress}>
              {complete ? <RotateCcw aria-hidden="true" /> : <StepForward aria-hidden="true" />}
              {complete ? "В начало" : "Шаг 0,10 с"}
            </Button>
          </div>
        </div>
        <dl className="drop-readings">
          <div><dt>Время</dt><dd ref={timeReading}>0,00 с</dd></div>
          <div><dt>Высота</dt><dd ref={heightReading}>1,25 м</dd></div>
          <div><dt>Вправо</dt><dd ref={shiftReading}>0,00 м</dd></div>
        </dl>
        <p className="drop-note" role="status">{complete
          ? "Обе коснулись пола через 0,50 с."
          : "Показ замедлен в пять раз. Влияние воздуха не учитываем."}</p>
      </div>
    </div>
  </section>;
}
