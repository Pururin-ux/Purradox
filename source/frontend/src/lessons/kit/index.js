// Набор для учебных фигур. Что для чего — в README.md рядом.
export { Figure, useFigureScale } from "./Figure";
export { sheets } from "./sheets";
export { palette, tokens } from "./palette";
export { Arrow, besideSegment } from "./Arrow";
export { Label, labelSizes } from "./Label";
export { typeset } from "./typeset";
export { Axes, linear } from "./Axes";
export { Dimension } from "./Dimension";
export { Ground } from "./Ground";
export { Prop, propSize, props } from "./Prop";

// Классы трёх толщин штриха для собственных линий фигуры: <path className={stroke.line} … />.
export const stroke = { hair: "fig-hair", line: "fig-line", bold: "fig-bold", dash: "fig-dash", dot: "fig-dot", solid: "fig-solid" };
