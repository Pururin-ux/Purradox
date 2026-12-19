import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

export const companionArt = name => ({
  src: "/art/cast-reactions/companion/" + name + ".webp", width: 320, height: 240,
});

// Короткая смена двух нарисованных поз. Размер задаёт финальная поза.
// Первую держим до декодирования второй. При сбое реплика остаётся читаемой.
export function Companion({ portrait, from, still = false, ...props }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(() => !still && !reduced ? from : null);
  const { src: target, srcSet } = portrait;
  const { sizes } = props;
  useEffect(() => {
    if (!shown) return undefined;
    if (still || reduced) {
      setShown(null);
      return undefined;
    }
    let active = true;
    const image = new window.Image();
    if (sizes) image.sizes = sizes;
    if (srcSet) image.srcset = srcSet;
    image.src = target;
    const timer = window.setTimeout(async () => {
      try { await image.decode?.(); } catch { return; }
      if (active) setShown(null);
    }, 420);
    return () => { active = false; window.clearTimeout(timer); };
  }, [target, shown, still, reduced, sizes, srcSet]);
  const start = shown && !still && !reduced;
  return <img {...props} alt="" draggable="false" decoding="async" width={portrait.width} height={portrait.height}
    src={start ? shown : target} srcSet={start ? undefined : portrait.srcSet}
    onError={start ? () => setShown(null) : undefined} />;
}

// Подсказка у квестов занимает только свободное место над уже существующей кнопкой.
export function QuestCompanion({ ready }) {
  const [asleep, setAsleep] = useState(false);
  useEffect(() => {
    if (ready) return undefined;
    let timer;
    function wake() {
      window.clearTimeout(timer);
      setAsleep(false);
      if (!document.hidden) timer = window.setTimeout(() => setAsleep(true), 45000);
    }
    const events = ["pointerdown", "keydown", "scroll", "visibilitychange"];
    wake();
    events.forEach(event => document.addEventListener(event, wake, { passive: true, capture: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach(event => document.removeEventListener(event, wake, true));
    };
  }, [ready]);
  const resting = !ready && asleep;
  const name = ready ? "cat-comfort" : resting ? "cat-sleep" : "cat-think";
  return <span aria-hidden="true" className="quest-companion" data-show={ready || resting || undefined}>
    <img {...companionArt(name)} alt="" draggable="false" />
  </span>;
}
