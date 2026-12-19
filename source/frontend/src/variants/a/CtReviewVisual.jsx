import { Component, lazy, Suspense, useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { VtGraph } from "@/components/shared/VtGraph";
import { VesselColumns } from "./FluidScenes";
import { GasWorkPlot, GasStatePair, isPressureVolumeGraph } from "./GasProcesses";
import { GasReadings } from "./GasStudies";
import { GravityPair } from "./GravityScenes";
import { EnergyStageBars } from "./PhaseStudies";
import { CrestIntervals } from "./WaveStudies";
import { sheets } from "@/lessons/kit/sheets";
import { DecayTimeline, EnergyTransfer, IonizationBudget, RodBalanceReadings } from "./TrainerFigureReadings";
import { figureMeta } from "./ct-figure-meta";
import { trainerFigureDefinition, trainerPlateHeights } from "./trainer-figure-meta";

const trainerBodies = {
  VesselColumns, GasReadings, GasStatePair, GravityPair, EnergyStageBars, CrestIntervals,
  DecayTimeline, EnergyTransfer, IonizationBudget, RodBalance: RodBalanceReadings,
};

function deferredFigure(importFigure) {
  let Figure;
  return () => Figure ??= lazy(() => importFigure().then(component => ({ default: component }), error => {
    Figure = undefined;
    throw error;
  }));
}

const getCtFigure = deferredFigure(() => import("./CtReviewFigures").then(module => module.CtReviewFigure));
const getTrainerFigure = deferredFigure(() => import("./TrainerFigures").then(module => module.TrainerFigure));

class FigureBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function FigurePlaceholder({ figureClass, tone, height, caption, body, retry, retryButtonRef }) {
  const reserved = Boolean(height || body);
  return <figure className={`${figureClass} ${retry ? "ct-review-figure--error" : "ct-review-figure--pending"}`}
    data-tone={tone} data-reserved={reserved || undefined}>
    {reserved && <div className="ct-figure-reserve" aria-hidden="true">
      {height && <svg viewBox={`0 0 288 ${height}`} />}
      {body}
    </div>}
    <div className="ct-figure-status">
      {retry ? <>
        <span role="alert">Схема не загрузилась</span>
        <Button ref={retryButtonRef} type="button" variant="secondary" className="ct-figure-retry" onClick={retry}>Повторить загрузку схемы</Button>
      </> : <span role="status">Схема загружается…</span>}
    </div>
    {caption && <figcaption className="ct-figure-reserve-caption" aria-hidden="true">{caption}</figcaption>}
  </figure>;
}

function DeferredFigure({ getFigure, figureProps, layout }) {
  const [attempt, setAttempt] = useState(() => ({ id:0, Figure:getFigure() }));
  const { id, Figure } = attempt;
  const restoreFocus = useRef(false);
  const retry = ({ currentTarget }) => {
    restoreFocus.current = currentTarget.ownerDocument.activeElement === currentTarget;
    setAttempt({ id:id + 1, Figure:getFigure() });
  };
  const retryButtonRef = useCallback(button => {
    if (!button || !restoreFocus.current) return;
    restoreFocus.current = false;
    const doc = button.ownerDocument;
    doc.defaultView.requestAnimationFrame(() => {
      if (doc.activeElement === doc.body) button.focus({ preventScroll:true });
    });
  }, []);
  return <FigureBoundary key={id} fallback={<FigurePlaceholder {...layout} retry={retry} retryButtonRef={retryButtonRef} />}>
    <Suspense fallback={<FigurePlaceholder {...layout} />}><Figure {...figureProps} /></Suspense>
  </FigureBoundary>;
}

export function ReviewVisual({ task, item, guide }) {
  const custom = guide?.figure;
  if (task?.graph) {
    const g = task.graph;
    const graph = custom === "area" ? { ...g, fill_from: g.points[0][0], fill_to: g.points.at(-1)[0] } : g;
    return <figure className="ct-report-graph">
      {isPressureVolumeGraph(g)
        ? <GasWorkPlot points={g.points} description={g.alt} showArea />
        : <VtGraph graph={graph} theme="study" compact />}
      {guide?.caption && <figcaption>{guide.caption}</figcaption>}
    </figure>;
  }
  if (custom) {
    const meta = Object.hasOwn(figureMeta, custom) && figureMeta[custom];
    if (!meta) return null;
    // The placeholder keeps the proportions of the sheet the figure is drawn on.
    const [sheetWidth, sheetHeight] = sheets[meta.sheet];
    const layout = { figureClass:"ct-review-figure", ...meta, height:288 * sheetHeight / sheetWidth };
    return <DeferredFigure key={custom} getFigure={getCtFigure}
      figureProps={{ name:custom, caption:meta.caption, tone:meta.tone }} layout={layout} />;
  }
  const figureId = task?.trainerTaskId;
  if (!figureId || figureId !== item.trainerTaskId) return null;
  const phase = "solution", fallbackToQuestion = true;
  const definition = trainerFigureDefinition(task, phase, figureId, fallbackToQuestion);
  if (!definition) return null;
  const { kind, caption, tone, props } = definition;
  const Body = trainerBodies[kind];
  const layout = { figureClass:"trainer-task-figure", tone, caption, height:trainerPlateHeights[kind],
    body:Body && <Body solved reserve {...props} /> };
  return <DeferredFigure key={figureId} getFigure={getTrainerFigure}
    figureProps={{ task, figureId, phase, fallbackToQuestion }} layout={layout} />;
}
