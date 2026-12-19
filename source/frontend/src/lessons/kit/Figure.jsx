import { createContext, useContext, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { sheets } from "./sheets";
import "./kit.css";

// scale — сколько единиц viewBox приходится на один пиксель экрана. Стрелки, засечки и подписи
// умножают на него размеры, заданные в пикселях, и выглядят одинаково при любой ширине фигуры.
// matte — id фильтра, который убирает почти прозрачную дымку вокруг растрового предмета.
const Sheet = createContext({ scale: 1, matte: undefined });
export const useFigureScale = () => useContext(Sheet).scale;
export const useFigureMatte = () => useContext(Sheet).matte;

// Единственная обёртка SVG для фигур набора.
//   title — короткое имя рисунка, desc — что на нём видно (для экранного диктора);
//   sheet — один из стандартных листов; tone — тон панели под фигурой.
export function Figure({ title, desc, sheet = "wide", tone = "paper", className, children }) {
  const [width, height] = sheets[sheet];
  const node = useRef(null);
  const [scale, setScale] = useState(1);
  const titleId = useId(), descId = useId();
  const matte = "fig-matte-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const sheetValue = useMemo(() => ({ scale, matte }), [scale, matte]);

  useLayoutEffect(() => {
    const svg = node.current;
    if (!svg) return undefined;
    const measure = () => {
      const rendered = svg.getBoundingClientRect().width;
      // Без раскладки (jsdom, скрытая вкладка) остаётся масштаб 1.
      if (rendered > 0) setScale(current => Math.abs(current - width / rendered) < 0.002 ? current : width / rendered);
    };
    measure();
    if (typeof ResizeObserver !== "function") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, [width]);

  return <svg ref={node} className={className ? `fig ${className}` : "fig"} viewBox={`0 0 ${width} ${height}`} role="img"
    aria-labelledby={titleId} aria-describedby={desc ? descId : undefined}
    data-sheet={sheet} data-tone={tone} style={{ "--fig-k": scale }}>
    <title id={titleId}>{title}</title>
    {desc && <desc id={descId}>{desc}</desc>}
    <filter id={matte} colorInterpolationFilters="sRGB">
      <feComponentTransfer><feFuncA type="linear" slope="1.1" intercept="-0.08" /></feComponentTransfer>
    </filter>
    <Sheet.Provider value={sheetValue}>{children}</Sheet.Provider>
  </svg>;
}
