import { PhysicsArrow as Arrow } from "./PhysicsArrow";
import { LessonProp } from "./LessonArt";

const earthArt = "/art/lesson-hooks/zemlya-orbita-v1.webp";

export function GravityPair({ reserve = false }) {
  return <div className="gravity-pair">
    <svg viewBox="0 0 276 142" role="img"
      aria-label="Земля слева, мяч справа. Сила на Землю направлена вправо, сила на мяч влево. Стрелки одинаковой длины начинаются в центрах разных тел.">
      {!reserve && <>
        <image href={earthArt} x="12" y="13" width="116" height="116" preserveAspectRatio="none" aria-hidden="true" />
        <LessonProp name="orange-ball" x={203} y={51} width={40} height={40} />
        <path className="gravity-register" d="M70 71H223" />
        <g className="gravity-earth-force" data-force="earth"><Arrow from={[70,71]} to={[117,71]} color="currentColor" outline="var(--gravity-outline)" /></g>
        <g className="gravity-ball-force" data-force="ball"><Arrow from={[223,71]} to={[176,71]} color="currentColor" outline="var(--gravity-outline)" /></g>
        <circle className="gravity-earth-force" cx="70" cy="71" r="3.6" />
        <circle className="gravity-ball-force" cx="223" cy="71" r="3.6" />
      </>}
    </svg>
    <dl className="gravity-pair-readings">
      <div className="gravity-earth-force"><dt>На Землю</dt><dd>Со стороны мяча</dd></div>
      <div className="gravity-ball-force"><dt>На мяч</dt><dd>Со стороны Земли</dd></div>
    </dl>
  </div>;
}

const gravityValue = number => number.toLocaleString("ru") + " м/с²";

export function GravityDistance({ surfaceGravity }) {
  const surface = surfaceGravity === undefined ? "g₀" : gravityValue(surfaceGravity);
  const high = surfaceGravity === undefined ? "g₀/4" : gravityValue(surfaceGravity / 4);
  return <div className="gravity-distance-study">
    <svg viewBox="0 0 176 127" role="img"
      aria-label="От центра планеты до первого штриха один радиус. Следующий штрих находится на таком же расстоянии от первого.">
      <image href={earthArt} x="12" y="12" width="88" height="88" preserveAspectRatio="none" aria-hidden="true" />
      <path className="gravity-register" d="M56 56H144 M56 61V111 M100 61V111 M144 61V111" />
      <path className="gravity-distances" d="M56 116H144 M56 111V121 M100 111V121 M144 111V121" />
      <circle className="gravity-distance-centre" cx="56" cy="56" r="3.3" />
      <circle className="gravity-distance-mark" cx="100" cy="56" r="4" />
      <circle className="gravity-distance-mark gravity-distance-far" cx="144" cy="56" r="4" />
    </svg>
    <dl className="gravity-distance-readings">
      <div><dt>У поверхности</dt><dd>r = R <strong>g = {surface}</strong></dd></div>
      <div><dt>На высоте R</dt><dd>r = 2R <strong>g = {high}</strong></dd></div>
    </dl>
  </div>;
}
