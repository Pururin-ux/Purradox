import { useLayoutEffect, useRef } from "react";

// Только после выбора ученика. Новые показания могут оказаться за краем
// экрана, но прокрутка не должна уводить из поля зрения сам переключатель.
export function useReadingRef(selection) {
  const previous = useRef(selection);
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (previous.current === selection) return;
    previous.current = selection;
    if (!ref.current) return;
    const missing = ref.current.getBoundingClientRect().bottom + 8 - window.innerHeight;
    if (missing <= 0) return;
    const control = ref.current.parentElement.querySelector(":focus");
    const available = control ? control.getBoundingClientRect().top - 8 : missing;
    const top = Math.min(missing, available);
    if (top > 0) {
      const instant = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      window.scrollBy({ top, behavior: instant ? "instant" : "smooth" });
    }
  }, [selection]);
  return ref;
}
