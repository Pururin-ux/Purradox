import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { playStudy } from "@/lib/playStudy";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function updateTrialReading(node, value) {
  if (!node || node.textContent === value) return;
  const child = node.firstChild;
  if (child?.nodeType === Node.TEXT_NODE && !child.nextSibling) child.nodeValue = value;
  else node.textContent = value;
}

export function useExperimentObservations(journal, completedObservation) {
  const [local, setLocal] = useState([]);
  const observed = journal?.observed ?? local;
  const record = journal?.record;
  useEffect(() => {
    if (!completedObservation || observed.includes(completedObservation)) return;
    if (record) record(completedObservation);
    else setLocal(previous => previous.includes(completedObservation) ? previous : [...previous, completedObservation]);
  }, [completedObservation, observed, record]);
  return observed;
}

// Draw every frame. Publish time to React at the boundaries used by the reading.
export function useLessonTrial(duration, { drawFrame, readAt, initialTime = 0 }) {
  const reduceMotion = useReducedMotion();
  const [time, setTime] = useState(initialTime);
  const [playing, setPlaying] = useState(false);
  const animation = useRef(null);
  const instant = useRef(initialTime);
  const painter = useRef(drawFrame);
  const reading = useRef(readAt?.(initialTime));

  useLayoutEffect(() => {
    painter.current = drawFrame;
    drawFrame(instant.current);
  }, [drawFrame]);

  const show = useCallback((elapsed, boundary) => {
    instant.current = elapsed;
    painter.current(elapsed, !boundary);
    const nextReading = readAt?.(elapsed);
    if (boundary || nextReading !== reading.current) {
      reading.current = nextReading;
      setTime(elapsed);
    }
  }, [readAt]);

  const stop = useCallback(() => {
    animation.current?.();
    animation.current = null;
  }, []);
  useLayoutEffect(() => stop, [stop]);

  const seek = useCallback(value => {
    if (!Number.isFinite(value)) return;
    stop();
    show(Math.max(0, Math.min(value, duration)), true);
    setPlaying(false);
  }, [duration, show, stop]);
  useLayoutEffect(() => {
    if (reduceMotion && animation.current !== null) seek(duration);
  }, [duration, reduceMotion, seek]);

  function playFrom(offset) {
    if (animation.current !== null) return;
    if (reduceMotion || offset >= duration) {
      seek(duration);
      return;
    }
    show(offset, true);
    setPlaying(true);
    const remaining = duration - offset;
    animation.current = playStudy(remaining * 1000, progress => {
      const done = progress === 1;
      show(done ? duration : offset + progress * remaining, done);
      if (done) {
        animation.current = null;
        setPlaying(false);
      }
    });
  }

  return { time, playing, complete: time === duration, launch: () => playFrom(0), playFrom, seek };
}
