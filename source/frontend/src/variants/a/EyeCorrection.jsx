import { useId, useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import "./eye-correction.css";

// In this placement the painted lens is centred at (152, 97); the inner rim meets the axis at x=283.
const axis = 97;
const glassesX = 91;
const lensX = 152;
const retinaX = 283;
const retinaCurve = .0085;
const nearSourceX = 24;
const gap = lensX - glassesX;

function eyeRays(myopia, withGlasses) {
  const rayHeight = myopia ? 5.2 : 6;
  const bareFocus = myopia ? lensX + 73 : 326;
  const incomingSlope = myopia ? 0 : rayHeight / (glassesX - nearSourceX);
  const bareHeight = rayHeight + gap * incomingSlope;
  const eyePower = incomingSlope / bareHeight + 1 / (bareFocus - lensX);
  const slopeForRetina = eyePower - 1 / (retinaX - lensX);
  const beforeEye = withGlasses ? slopeForRetina * rayHeight / (1 - gap * slopeForRetina) : incomingSlope;
  const heightAtLens = rayHeight + gap * beforeEye;
  const focus = withGlasses ? retinaX : bareFocus;
  const afterEye = -heightAtLens / (focus - lensX);
  // Solve x = retinaX - retinaCurve * (afterEye * (x - focus))² at the rear surface.
  const remaining = retinaX - focus;
  const offset = 2 * remaining / (1 + Math.sqrt(1 + 4 * retinaCurve * afterEye ** 2 * remaining));
  return { rayHeight, heightAtLens, focus, hitX: focus + offset, hitHeight: afterEye * offset };
}

function EyeDiagram({ myopia, withGlasses, title }) {
  const id = useId();
  const artId = id + "-eye";
  const rayId = id + "-rays";
  const maskId = id + "-silhouette";
  const { rayHeight, heightAtLens, focus, hitX, hitHeight } = eyeRays(myopia, withGlasses);
  const spotRadius = myopia ? 2.8 : 1.25;
  const rim = 22;
  const bend = retinaCurve * rim ** 2;
  const glassTop = axis - 29;
  const glassBottom = axis + 29;
  return <svg className="eye-correction-drawing" viewBox="0 0 346 195" role="img"
    aria-label={`${myopia ? "Далёкий" : "Близкий"} предмет. ${title}.`}>
    <defs>
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="346" height="195" style={{ maskType: "alpha" }}>
        <use href={"#" + artId} />
      </mask>
    </defs>
    <image id={artId} href="/art/optics/study/eye-section-aperture.webp"
      width="190.36" height="181.04" x="114.40" y="6.41" aria-hidden="true" />
    <path d={`M15 ${axis}H${retinaX}`} className="eye-correction-axis" />
    <path className="eye-correction-retina" data-retina
      d={`M${retinaX - bend} ${axis - rim}Q${retinaX + bend} ${axis} ${retinaX - bend} ${axis + rim}`} />
    {withGlasses && <path className="eye-correction-glass" d={myopia
      ? `M${glassesX - 9} ${glassTop}h18Q${glassesX + 2} ${axis} ${glassesX + 9} ${glassBottom}h-18Q${glassesX - 2} ${axis} ${glassesX - 9} ${glassTop}Z`
      : `M${glassesX} ${glassTop}Q${glassesX + 23} ${axis} ${glassesX} ${glassBottom}Q${glassesX - 23} ${axis} ${glassesX} ${glassTop}Z`} />}
    <g id={rayId}>
      {[-1, 1].map(sign => {
        const incoming = myopia ? `M15 ${axis + sign * rayHeight}` : `M${nearSourceX} ${axis}`;
        const hitY = axis + sign * hitHeight;
        const ray = `${incoming}L${glassesX} ${axis + sign * rayHeight}L${lensX} ${axis + sign * heightAtLens}L${hitX} ${hitY}`;
        return <g key={sign}>
          <path d={ray} className="eye-correction-ray" data-ray />
          {focus > retinaX && <path className="eye-correction-extension" d={`M${hitX} ${hitY}L${focus} ${axis}`} />}
          {!withGlasses && <circle className="eye-correction-contact" cx={hitX} cy={hitY} r={spotRadius} />}
        </g>;
      })}
      {!myopia && <circle className="eye-correction-contact" cx={nearSourceX} cy={axis} r="3.3" />}
    </g>
    <use href={"#" + rayId} mask={`url(#${maskId})`} className="eye-correction-art-ink" aria-hidden="true" />
    <circle className="eye-correction-focus" data-projected={focus > retinaX} cx={focus} cy={axis} r="5" />
  </svg>;
}

export default function EyeCorrection() {
  const [mode, setMode] = useState("myopia");
  const [glasses, setGlasses] = useState("off");
  const myopia = mode === "myopia";
  const withGlasses = glasses === "on";
  const title = withGlasses ? "Лучи сходятся на сетчатке"
    : myopia ? "Фокус перед сетчаткой" : "Фокус оказался бы за сетчаткой";
  const observation = withGlasses
    ? myopia ? "Рассеивающая линза раздвигает пучок перед глазом." : "Собирающая линза уменьшает расходимость пучка."
    : myopia ? "До сетчатки доходит уже расходящийся пучок." : "Лучи попадают в разные точки сетчатки. Пунктир показывает их продолжения.";

  return <div className="eye-correction" data-nodrag>
    <RadioGroup value={mode} onValueChange={setMode} aria-label="Оптика глаза"
      className="lesson-experiment-options lesson-readout-options">
      <RadioGroupItem value="myopia">Близорукость</RadioGroupItem>
      <RadioGroupItem value="hyperopia">Дальнозоркость</RadioGroupItem>
    </RadioGroup>
    <div className="eye-correction-field">
      <div className="eye-correction-legend">
        <span>{myopia ? "Далёкий предмет" : "Близкий предмет"}</span>
        <span>Сетчатка</span>
      </div>
      <EyeDiagram myopia={myopia} withGlasses={withGlasses} title={title} />
    </div>
    <RadioGroup value={glasses} onValueChange={setGlasses} aria-label="Линза перед глазом"
      className="lesson-experiment-options lesson-readout-options">
      <RadioGroupItem value="off">Без очков</RadioGroupItem>
      <RadioGroupItem value="on">С очками</RadioGroupItem>
    </RadioGroup>
    <p className="eye-correction-observation" role="status"><strong>{title}</strong><span>{observation}</span></p>
  </div>;
}
