import fs from "fs";
import path from "path";
import { act, Component } from "react";
import { createRoot } from "react-dom/client";
import { lessonEditorial } from "@/lib/lessonEditorial";
import { preloadFormulaMarkup } from "@/components/shared/Tex";
import { LessonFigure, lessonFigureKinds } from "./LessonFigures";
import { TrainerFigure, trainerFigureKinds } from "./TrainerFigures";
import { CtReviewFigure, ctReviewFigureKinds } from "./CtReviewFigures";
import ChargeTransfer from "./ChargeTransfer";
import { HeatingStudy } from "./HeatingStudy";
import { lessonFigurePlacements, trainerFigurePlacements } from "./figurePlacements";
import { figureMeta } from "./ct-figure-meta";

// Figures that fail today because of a product bug, not a jsdom gap. An entry is
//   { id: "<slug> / <place> / <kind>", error: "<first line>" }, // why it fails
// with both strings exactly as the failure list prints them. The suite stays green while a listed
// figure fails that way, and turns red when it passes, fails differently or no longer exists.
const knownFailures = [
];

// Kinds that course data references but cardsA.jsx routes before the lesson registry is asked.
const routedOutsideRegistry = {
  "charge-transfer": () => <ChargeTransfer />, // cardsA.jsx, LessonFigure
  "heating-comparison": figure => <HeatingStudy conditions={figure.caption} />, // cardsA.jsx, TextCard
};

// CtReviewVisual.jsx shades the task's own graph for this value. It names no figure.
const graphShading = "area";

const backend = path.resolve(__dirname, "../../../../backend");
const read = file => fs.readFileSync(path.join(backend, file), "utf8");

function jsonFiles(folder) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(folder, entry.name);
    return entry.isDirectory() ? jsonFiles(file) : entry.name.endsWith(".json") ? [file] : [];
  }).sort();
}

const course = jsonFiles(path.join(backend, "curriculum")).map(file => JSON.parse(fs.readFileSync(file, "utf8")));

// lessonFigurePlacements and trainerFigurePlacements (figurePlacements.js) hold the collection rules;
// the figure gallery uses the same ones on the API payloads.
function lessonPlacements() {
  const placements = [];
  for (const { lesson, quiz } of course) placements.push(...lessonFigurePlacements(lesson.slug, { blocks: lesson.blocks, quiz }));
  for (const [slug, editorial] of Object.entries(lessonEditorial)) placements.push(...lessonFigurePlacements(slug, { editorial }));
  return placements;
}

function trainerPlacements() {
  const placements = [], unconfigured = [];
  for (const { lesson, tasks } of course) {
    const found = trainerFigurePlacements(lesson.slug, tasks);
    placements.push(...found.placements);
    unconfigured.push(...found.unconfigured);
  }
  return { placements, unconfigured };
}

// Review rows name a figure in their third field. The follow-up form keeps them in JSON,
// the other forms in ct_feedback.py as ("title", "prompt"[, None | "figure"[, {notes}[, "caption"]]]).
function examPlacements() {
  const figures = Object.keys(figureMeta).map(name => ({ slug: "ct-figure-meta.js", where: "figureMeta", kind: name }));
  const references = [];
  JSON.parse(read("ct_diagnostic_followup.json")).forEach((task, index) => {
    const [title, , name] = task.review ?? [];
    if (name) references.push({ slug: "ct_diagnostic_followup.json", where: title ?? index + 1, kind: name, hasGraph: Boolean(task.graph) });
  });
  const python = read("ct_feedback.py");
  const text = String.raw`"((?:[^"\\]|\\.)*)"`;
  const opening = String.raw`^[ \t]*(?:"[^"\n]+":[ \t]*)?\(\s*`;
  const rows = [...python.matchAll(new RegExp(String.raw`${opening}${text}\s*,\s*${text}\s*(?:,\s*(?:None|${text})\s*)?[,)]`, "gm"))];
  for (const [, title, , name] of rows) if (name) references.push({ slug: "ct_feedback.py", where: title, kind: name });
  // Every line that opens a row must also read as one, or a figure name could slip past unseen.
  const opened = python.match(new RegExp(opening + '"', "gm"))?.length ?? 0;
  const misread = rows.length && rows.length === opened ? [] : [{ slug: "ct_feedback.py", where: "review rows", kind: "-",
    error: `read ${rows.length} of ${opened} rows: the layout changed, update examPlacements()` }];
  return { figures, references, misread };
}

const lessons = lessonPlacements();
const trainer = trainerPlacements();
const exam = examPlacements();

class Boundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() { return this.state.failed ? null : this.props.children; }
}

// Mounts one element in its own root and unmounts it. Returns the first error, or null.
function mount(element, inspect) {
  const host = document.body.appendChild(document.createElement("div"));
  const errors = [];
  const note = error => errors.push(error);
  const root = createRoot(host, { onCaughtError: note, onUncaughtError: note, onRecoverableError: note });
  try {
    act(() => root.render(<Boundary>{element}</Boundary>));
    const problem = !errors.length && inspect(host);
    if (problem) note(new Error(problem));
  } catch (error) {
    note(error);
  }
  try {
    act(() => root.unmount());
  } catch (error) {
    note(error);
  }
  host.remove();
  return errors[0] ?? null;
}

// The figure element exists, has a drawing inside and no formula still waiting for its renderer.
const drawn = (selector, needsCaption) => host => {
  const node = host.querySelector(selector);
  if (!node) return `no ${selector}`;
  if (!node.firstElementChild || node.firstElementChild.matches("figcaption")) return "the figure is empty";
  if (needsCaption && !node.querySelector("figcaption")) return "the caption is missing";
  return host.querySelector("[data-math-pending]") && "a formula was left pending";
};

const firstLine = error => `${error?.name ?? "Error"}: ${String(error?.message ?? error).split("\n")[0]}`;
const ident = ({ slug, where, kind }) => `${slug} / ${where} / ${kind}`;
const unused = (registry, placements) => registry.filter(kind => !placements.some(placement => placement.kind === kind)).join(", ") || "none";

// One assertion for the whole list: unexpected failures, and known failures that no longer fail.
function expectOnlyKnownFailures(title, placements, failures) {
  const checked = new Set(placements.map(ident));
  const known = new Map(knownFailures.filter(entry => checked.has(entry.id)).map(entry => [entry.id, entry.error]));
  const failed = new Set(failures.map(ident));
  const report = [
    ...failures.filter(failure => known.get(ident(failure)) !== failure.error).map(failure => `${ident(failure)} / ${failure.error}`
      + (known.has(ident(failure)) ? ` (knownFailures expects: ${known.get(ident(failure))})` : "")),
    ...[...known.keys()].filter(id => !failed.has(id)).map(id => `${id} / listed in knownFailures but passes now: remove the entry`),
  ];
  if (report.length) throw new Error(`${title}: ${report.length} problem(s)\n  ${report.join("\n  ")}`);
}

const saved = {};
let consoleErrors = 0;

beforeAll(async () => {
  saved.act = global.IS_REACT_ACT_ENVIRONMENT;
  saved.ResizeObserver = global.ResizeObserver;
  saved.matchMedia = window.matchMedia;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom has no layout. Radix Slider measures its thumb with ResizeObserver.
  global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  // ChargeTransfer and framer-motion's useReducedMotion ask for the motion preference.
  window.matchMedia = query => ({ matches: false, media: query,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  // Captions carry TeX. Load the renderer first so that every formula is drawn, not left pending.
  preloadFormulaMarkup();
  await new Promise(resolve => setTimeout(resolve, 0));
});

beforeEach(() => {
  // React and jsdom warnings stay quiet here. A thrown error does not: mount() reports it.
  jest.spyOn(console, "error").mockImplementation(() => {});
  jest.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  consoleErrors += console.error.mock.calls.length;
  jest.restoreAllMocks();
});

afterAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = saved.act;
  global.ResizeObserver = saved.ResizeObserver;
  window.matchMedia = saved.matchMedia;
  console.info(`figure registry: lesson placements: ${lessons.length}, kinds: ${new Set(lessons.map(placement => placement.kind)).size}; `
    + `trainer figures: ${trainer.placements.length}; ct figures: ${exam.figures.length}, named by exam data: ${exam.references.length} times; `
    + `registry keys no data asks for: lesson ${unused(lessonFigureKinds, lessons)}, trainer ${unused(trainerFigureKinds, trainer.placements)}, `
    + `ct ${unused(ctReviewFigureKinds, exam.references)}; console.error calls while rendering: ${consoleErrors}`);
});

test("every lesson figure placement resolves in the registry and renders", () => {
  expect(lessons.length).toBeGreaterThan(0);
  const failures = [];
  for (const placement of lessons) {
    const { figure, kind } = placement;
    const fail = error => failures.push({ ...placement, error });
    if (typeof kind !== "string") { fail("the figure has no kind"); continue; }
    const registered = lessonFigureKinds.includes(kind);
    const outside = Object.hasOwn(routedOutsideRegistry, kind) && routedOutsideRegistry[kind];
    if (outside && registered) { fail("the kind is in the lesson registry now: remove it from routedOutsideRegistry"); continue; }
    if (!outside && !registered) { fail("the kind is missing from the lesson registry"); continue; }
    const error = outside
      ? mount(outside(figure), host => !host.firstElementChild?.childElementCount && "rendered nothing")
      : mount(<LessonFigure figure={figure} />, drawn(`figure.lesson-figure[data-figure="${kind}"]`, figure.caption));
    if (error) fail(firstLine(error));
  }
  for (const kind of Object.keys(routedOutsideRegistry)) {
    if (!lessons.some(placement => placement.kind === kind)) {
      failures.push({ slug: "-", where: "routedOutsideRegistry", kind, error: "no course data asks for it: remove the entry" });
    }
  }
  expectOnlyKnownFailures("lesson figures", lessons, failures);
}, 300000);

test("every trainer figure a task asks for resolves in the registry and renders", () => {
  expect(trainer.placements.length).toBeGreaterThan(0);
  const failures = [...trainer.unconfigured];
  for (const placement of trainer.placements) {
    const { kind, task, props, definition } = placement;
    const fail = error => failures.push({ ...placement, error });
    if (!trainerFigureKinds.includes(kind)) { fail("the kind is missing from the trainer registry"); continue; }
    const error = mount(<TrainerFigure task={task} {...props} />,
      drawn(`figure.trainer-task-figure[data-testid="trainer-figure-${props.phase}"]`, definition.caption));
    if (error) fail(firstLine(error));
  }
  expectOnlyKnownFailures("trainer figures", [...trainer.placements, ...trainer.unconfigured], failures);
}, 300000);

test("every exam review figure resolves in the registry and renders, and exam data names only such figures", () => {
  expect(exam.figures.length).toBeGreaterThan(0);
  expect(exam.references.length).toBeGreaterThan(0);
  const failures = [...exam.misread];
  for (const placement of exam.figures) {
    const name = placement.kind, { caption, tone } = figureMeta[name];
    const fail = error => failures.push({ ...placement, error });
    if (!ctReviewFigureKinds.includes(name)) { fail("the figure is missing from the exam review registry"); continue; }
    const error = mount(<CtReviewFigure name={name} caption={caption} tone={tone} />,
      drawn(`figure.ct-review-figure[data-testid="ct-figure-${name}"]`, caption));
    if (error) fail(firstLine(error));
  }
  for (const reference of exam.references) {
    const name = reference.kind;
    const fail = error => failures.push({ ...reference, error });
    if (name === graphShading) { if (reference.hasGraph === false) fail("the task has no graph to shade"); continue; }
    if (!Object.hasOwn(figureMeta, name)) fail("no entry in figureMeta: the review shows nothing");
    else if (!ctReviewFigureKinds.includes(name)) fail("the figure is missing from the exam review registry");
  }
  expectOnlyKnownFailures("exam review figures", [...exam.figures, ...exam.references, ...exam.misread], failures);
}, 300000);

test("an unknown lesson figure kind renders nothing and warns once outside production", () => {
  const nothing = host => host.innerHTML !== "" && "rendered something";
  const priorMode = process.env.NODE_ENV;
  try {
    expect(mount(<LessonFigure figure={{ kind: "__nope__" }} />, nothing)).toBeNull();
    expect(mount(<LessonFigure figure={{ kind: "__nope__" }} />, nothing)).toBeNull();
    expect(console.warn).toHaveBeenCalledTimes(1);
    expect(console.warn.mock.calls[0].join(" ")).toContain("__nope__");
    process.env.NODE_ENV = "production";
    expect(mount(<LessonFigure figure={{ kind: "__nope_in_production__" }} />, nothing)).toBeNull();
    expect(console.warn).toHaveBeenCalledTimes(1);
  } finally {
    process.env.NODE_ENV = priorMode;
  }
});

test("knownFailures lists only placements that exist", () => {
  const placements = new Set([...lessons, ...trainer.placements, ...trainer.unconfigured, ...exam.figures, ...exam.references].map(ident));
  expect(knownFailures.map(entry => entry.id).filter(id => !placements.has(id))).toEqual([]);
});
