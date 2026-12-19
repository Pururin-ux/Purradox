import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { playStudy } from "@/lib/playStudy";
import "./observation-studies.css";

const unchanged = position => position;

// The scrubber remains available with reduced motion. In that case the button
// advances between observations without playing the intervals between them.
export function Observation({ name, duration, stops, initial, reading, describe, children, step = 1, max = 100, pauseAt = unchanged, holdAt = max, startOnMount = false }) {
  const [position, setPosition] = useState(initial);
  const still = useReducedMotion();
  const [start, setStart] = useState(startOnMount && !still ? initial : null);
  useEffect(() => {
    if (start === null) return;
    if (still) { setPosition(pauseAt); setStart(null); return; }
    const end = start < holdAt ? holdAt : max;
    const remaining = end - start;
    return playStudy(duration * remaining / max, t => {
      setPosition(t === 1 ? end : start + remaining * t);
      if (t === 1) setStart(null);
    });
  }, [start, duration, still, max, pauseAt, holdAt]);

  const seek = value => { setStart(null); setPosition(value); };
  const playing = start !== null;
  const action = playing ? "Пауза" : still ? position === max ? "В начало" : "Следующий момент" : position === max ? "Повторить" : "Пуск";
  const Icon = playing ? Pause : position === max ? RotateCcw : Play;
  const toggle = () => {
    if (playing) seek(pauseAt(position));
    else if (still) seek(stops.find(mark => mark > position) ?? 0);
    else if (position === max) { setPosition(0); setStart(0); }
    else setStart(position);
  };
  const value = reading(position, playing);
  return <div className="observation" data-nodrag>
    {children(position, playing)}
    <div className="observation-controls">
      <Button type="button" className="observation-toggle" variant="ghost" aria-label={action}
        title={action} onClick={toggle}><Icon size={18} aria-hidden="true" /></Button>
      <Slider className="lesson-reflection-slider" min={0} max={max} step={step} value={[position]}
        onValueChange={([v]) => seek(v)} thumbProps={{ "aria-label": name, "aria-valuetext": describe?.(position) ?? value.replaceAll("\n", ", ") }} />
    </div>
    <div className="observation-reading">{value}</div>
  </div>;
}
