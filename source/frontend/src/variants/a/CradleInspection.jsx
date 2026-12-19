import { useCallback, useEffect, useId, useRef, useState } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { artImg } from "@/lib/artifacts";

const frameArt = "/art/objects-transparent-20261107/inspection/cradle-frame-front-v1.webp";
const ballArt = artImg("cradle");
const motionPreference = "(prefers-reduced-motion: reduce)";
// Coordinates share the front illustration's original 1536 × 1024 space.
const pivotY = 233;
const length = 379;
const radius = 68;
const pivots = [496, 632, 768, 904, 1040];
const releaseAngle = .47;
const reboundAngle = .44;
const quarterSwing = 660;
const captions = {
  before: "Отведён левый шар.",
  moving: "Проследи за крайними шарами.",
  after: "Удар прошёл через ряд. Отклонился шар справа.",
  loading: "Готовим опыт…",
  error: "Рисунок опыта не загрузился. После удара отклоняется шар справа.",
};

async function decodeArtwork(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
}

function SwingingBall({ pivot, angle, surface }) {
  const cx = useTransform(angle, value => pivot + length * Math.sin(value));
  const cy = useTransform(angle, value => pivotY + length * Math.cos(value));
  const knotX = useTransform(angle, value => pivot + (length - radius) * Math.sin(value));
  const knotY = useTransform(angle, value => pivotY + (length - radius) * Math.cos(value));
  return <g data-cradle-ball>
    <motion.line x1={pivot - 12} y1={pivotY} x2={knotX} y2={knotY} />
    <motion.line x1={pivot + 12} y1={pivotY} x2={knotX} y2={knotY} />
    <motion.circle cx={cx} cy={cy} r={radius} fill={surface} />
  </g>;
}

function CradleScene({ left, rest, right, phase }) {
  const paint = useId();
  const surface = "url(#" + paint + ")";
  const label = phase === "before"
    ? "Пять шаров на нитях. Левый шар отведён в сторону."
    : phase === "after" ? "Левый шар вернулся к ряду. Правый шар поднялся." : "Пять шаров маятника Ньютона.";
  return <svg className="shop-cradle-scene" viewBox="78 97 1380 830" role="img" aria-label={label}>
    <defs>
      <pattern id={paint} width="1" height="1" viewBox="85.5 264 60 60">
        <image href={ballArt} width="512" height="512" />
      </pattern>
    </defs>
    {pivots.map((pivot, index) => <SwingingBall key={pivot} pivot={pivot} surface={surface}
      angle={index === 0 ? left : index === pivots.length - 1 ? right : rest} />)}
    <image className="shop-cradle-frame" href={frameArt} width="1536" height="1024" />
  </svg>;
}

export function CradleInspection({ rarity, children }) {
  const stage = useId();
  const status = useId();
  const left = useMotionValue(-releaseAngle);
  const right = useMotionValue(0);
  const rest = useMotionValue(0);
  const request = useRef(null);
  const [phase, setPhase] = useState("before");
  const [load, setLoad] = useState("loading");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let mounted = true;
    Promise.all([decodeArtwork(frameArt), decodeArtwork(ballArt)]).then(() => {
      if (mounted) setLoad("ready");
    }, () => {
      if (mounted) setLoad("error");
    });
    return () => { mounted = false; };
  }, [reload]);

  const finish = useCallback(() => {
    if (request.current !== null) cancelAnimationFrame(request.current);
    request.current = null;
    left.set(0);
    right.set(reboundAngle);
    setPhase("after");
  }, [left, right]);

  useEffect(() => {
    const media = window.matchMedia(motionPreference);
    const finishWithoutMotion = event => {
      if (event.matches && request.current !== null) finish();
    };
    media.addEventListener("change", finishWithoutMotion);
    return () => {
      media.removeEventListener("change", finishWithoutMotion);
      if (request.current !== null) cancelAnimationFrame(request.current);
      request.current = null;
    };
  }, [finish]);

  function act() {
    if (load === "error") {
      setLoad("loading");
      setReload(count => count + 1);
      return;
    }
    if (load !== "ready" || request.current !== null) return;
    if (phase === "after") {
      left.set(-releaseAngle);
      right.set(0);
      setPhase("before");
      return;
    }
    if (window.matchMedia(motionPreference).matches) {
      finish();
      return;
    }
    setPhase("moving");
    const start = performance.now();
    function advance(now) {
      const t = Math.max(0, (now - start) / quarterSwing);
      if (t >= 2) {
        finish();
        return;
      }
      // The incident ball reaches the row at t = 1; only the far ball swings out.
      left.set(t < 1 ? -releaseAngle * Math.cos(t * Math.PI / 2) : 0);
      right.set(t > 1 ? reboundAngle * Math.sin((t - 1) * Math.PI / 2) : 0);
      request.current = requestAnimationFrame(advance);
    }
    request.current = requestAnimationFrame(advance);
  }

  const label = load === "error" ? "Повторить загрузку" : phase === "after" ? "Сначала"
    : phase === "moving" ? "Шар отпущен" : "Отпустить шар";
  const disabled = load === "loading" || phase === "moving";
  return <figure className="shop-cradle-inspection" data-phase={phase} data-art={load}>
    <div id={stage} className="shop-object-stage shop-cradle-stage" data-rarity={rarity}>
      {load === "ready" ? <CradleScene phase={phase} left={left} rest={rest} right={right} /> : children}
    </div>
    <Button type="button" className="study-next shop-cradle-action" aria-controls={stage} aria-describedby={status}
      aria-disabled={disabled || undefined} onClick={act}>
      {(load === "error" || phase === "after") && <RotateCcw aria-hidden="true" />}
      {load !== "error" && phase === "before" && <Play aria-hidden="true" />}
      {label}
    </Button>
    <figcaption className="shop-cradle-note">
      <span id={status} aria-live="polite">{captions[load === "ready" ? phase : load]}</span>
      <span aria-hidden="true">{captions.after}</span>
    </figcaption>
  </figure>;
}
