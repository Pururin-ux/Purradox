// Where the course asks for a figure. figureRegistry.test.jsx feeds these functions the curriculum
// files; the dev-only figure gallery feeds them the same payloads from the API.
import { trainerFigureDefinition } from "./trainer-figure-meta";

// A "figure" key holds one figure or a list. A "...Figures" key maps a block id to the same.
// The trail names the place: a block id, "ex1 steps 2 figure", "quiz <id>", "editorial cardFigures <block id>".
export function figuresIn(node, trail, found) {
  if (Array.isArray(node)) {
    node.forEach((item, index) => figuresIn(item, [...trail, item?.id ?? index + 1], found));
    return;
  }
  if (!node || typeof node !== "object") return;
  for (const [key, value] of Object.entries(node)) {
    if (key === "figure") {
      const where = [...trail, ...(node.id ? [] : [key])].join(" ");
      [value].flat().forEach(figure => found.push({ where, figure }));
      const base = !Array.isArray(value) && value;
      for (const [taskId, preview] of Object.entries((base && node.consultations) || {})) {
        // LessonA.jsx merges the consultation's study into the block's figure.
        found.push({ where: `${where} @${taskId}`, figure: { ...base, study: { ...base.study, ...preview.study } } });
      }
    } else if (/Figures$/.test(key)) {
      for (const [id, figures] of Object.entries(value ?? {})) {
        [figures].flat().forEach(figure => found.push({ where: [...trail, key, id].join(" "), figure }));
      }
    } else figuresIn(value, [...trail, key], found);
  }
}

// Every figure one lesson asks for: in its blocks, in its quiz and in its entry of lessonEditorial.js.
export function lessonFigurePlacements(slug, { blocks, quiz, editorial }) {
  const placements = [];
  const collect = (node, trail) => {
    const found = [];
    figuresIn(node, trail, found);
    found.forEach(item => placements.push({ slug, ...item, kind: item.figure?.kind }));
  };
  if (blocks) collect(blocks, []);
  if (quiz) collect(quiz, ["quiz"]);
  if (editorial) collect(editorial, ["editorial"]);
  return placements;
}

// Every way the app asks for a trainer figure: TrainerA.jsx for the three phases, CtReviewVisual.jsx for the exam review.
export const trainerModes = [
  { mode: "question", props: { phase: "question" } },
  { mode: "question with the hint open", props: { phase: "question", hintOpen: true } },
  { mode: "hint", props: { phase: "hint" } },
  { mode: "solution", props: { phase: "solution" } },
  // With a solution figure the review draws the same thing as the solution phase.
  { mode: "exam review", props: { phase: "solution", fallbackToQuestion: true }, onlyWithoutSolutionFigure: true },
];

export function trainerFigurePlacements(slug, tasks) {
  const placements = [], unconfigured = [];
  for (const task of tasks) {
    const number = task.id.split(":").at(-1);
    const solution = trainerFigureDefinition(task, "solution");
    // An unconfigured solutionFigure kind falls through to the per-task tables without a word.
    if (task.solutionFigure && (!solution || solution === trainerFigureDefinition({ ...task, solutionFigure: null }, "solution"))) {
      unconfigured.push({ slug, where: `${number} solutionFigure`, kind: task.solutionFigure.kind,
        error: "the kind is not configured in trainer-figure-meta.js" });
    }
    for (const { mode, props, onlyWithoutSolutionFigure } of trainerModes) {
      if (onlyWithoutSolutionFigure && solution) continue;
      const definition = trainerFigureDefinition(task, props.phase, task.id, props.fallbackToQuestion);
      if (definition) placements.push({ slug, where: `${number} ${mode}`, kind: definition.kind, task, props, definition });
    }
  }
  return { placements, unconfigured };
}
