import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFigureScale } from "./Figure";
import { typeset } from "./typeset";

// Кегль подписи в пикселях экрана. Меньше 13 px в фигурах не бывает.
export const labelSizes = { label: 15, small: 13 };

// Буквы формулы чуть крупнее текста, как у KaTeX в строке урока; индексы мельче и сдвинуты.
const mathScale = 1.16, indexScale = 0.72;
const shifts = { "-1": 0.27, 0: 0, 1: -0.42 };
const fontScale = run => (run.font === "text" ? 1 : mathScale) * (run.level ? indexScale : 1);
// Средняя ширина знака в долях кегля: нужна только там, где браузер не измеряет текст.
const advance = { math: 0.6, main: 0.5, text: 0.56 };

function vectorMarks(runs, measure) {
  const marks = [];
  let index = 0;
  for (const run of runs) {
    if (run.vec) marks.push({ run, ...measure(index, index + run.text.length) });
    index += run.text.length;
  }
  return marks;
}

// Подпись в единицах viewBox с постоянным размером на экране.
//   text — строка в разметке typeset(): "$v_x$, м/с";
//   anchor — "start" | "middle" | "end"; size — "label" (15 px) | "small" (13 px);
//   halo — ореол цвета панели, чтобы линия под подписью не читалась сквозь буквы.
export function Label({ x, y, text, anchor = "start", size = "label", color, weight, halo = true }) {
  const scale = useFigureScale();
  const runs = useMemo(() => typeset(text), [text]);
  const node = useRef(null);
  const [measured, setMeasured] = useState(null);
  const em = labelSizes[size] * scale;
  const hasVector = runs.some(run => run.vec);

  useLayoutEffect(() => {
    const element = node.current;
    if (!hasVector || !element || typeof element.getStartPositionOfChar !== "function") return undefined;
    let alive = true;
    const measure = () => {
      if (!alive) return;
      try {
        setMeasured(vectorMarks(runs, (from, to) => {
          const start = element.getStartPositionOfChar(from), end = element.getEndPositionOfChar(to - 1);
          return { x1: start.x, x2: end.x, base: start.y };
        }));
      } catch {
        setMeasured(null);
      }
    };
    measure();
    // Ширина букв меняется, когда догружается шрифт формул.
    const fonts = element.ownerDocument.fonts;
    fonts?.ready?.then(measure);
    fonts?.addEventListener?.("loadingdone", measure);
    return () => { alive = false; fonts?.removeEventListener?.("loadingdone", measure); };
  }, [hasVector, runs, x, y, anchor, em]);

  let marks = measured;
  if (hasVector && !marks) {
    const widths = runs.map(run => run.text.length * advance[run.font] * fontScale(run) * em);
    const total = widths.reduce((sum, width) => sum + width, 0);
    let cursor = anchor === "middle" ? x - total / 2 : anchor === "end" ? x - total : x;
    const starts = runs.map((run, index) => { const start = cursor; cursor += widths[index]; return start; });
    marks = runs.flatMap((run, index) => run.vec ? [{ run, x1: starts[index], x2: starts[index] + widths[index], base: y + shifts[run.level] * em }] : []);
  }

  let shift = 0;
  const spans = runs.map((run, index) => {
    const own = fontScale(run), move = shifts[run.level] - shift;
    shift = shifts[run.level];
    return <tspan key={index} className={run.font === "text" ? undefined : `fig-${run.font}`}
      dy={move ? `${(move / own).toFixed(3)}em` : undefined} style={own === 1 ? undefined : { fontSize: `${own.toFixed(3)}em` }}>{run.text}</tspan>;
  });
  const fill = color ?? "var(--fig-ink)";

  return <g>
    <text ref={node} x={x} y={y} textAnchor={anchor} className="fig-label" data-size={size === "small" ? "small" : undefined}
      data-halo={halo ? undefined : "off"} style={{ fill, fontWeight: weight }}>{spans}</text>
    {marks?.map(({ run, x1, x2, base }, index) => {
      // Стрелка лежит над буквой: над заглавной и буквой с выносным элементом выше, с поправкой на наклон курсива.
      const size = fontScale(run) * em;
      const tall = /^[A-ZА-Яbdfhklt]/.test(run.text);
      const top = base - (tall ? 0.86 : 0.62) * size;
      const from = x1 + 0.14 * size, to = x2 + 0.16 * size, head = 3.2 * scale;
      return <path key={index} className="fig-hair" stroke={fill}
        d={`M${from} ${top}H${to}M${to - head} ${top - head * 0.62}L${to} ${top}L${to - head} ${top + head * 0.62}`} />;
    })}
  </g>;
}
