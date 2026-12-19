import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";
import { playStudy } from "./playStudy";

// Сцену и показания ведёт одно значение. Повторный выбор продолжает ход из текущего положения.
export function useStudyValue(target, durationMs, timing = "smooth") {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  const instant = useReducedMotion() || !durationMs || typeof requestAnimationFrame === "undefined";
  useLayoutEffect(() => {
    const from = current.current;
    if (instant || from === target) {
      current.current = target;
      setValue(target);
      return;
    }
    return playStudy(durationMs, t => {
      const progress = timing === "linear" ? t : t * t * (3 - 2 * t);
      current.current = t === 1 ? target : from + (target - from) * progress;
      setValue(current.current);
    });
  }, [target, durationMs, instant, timing]);
  return instant ? target : value;
}
