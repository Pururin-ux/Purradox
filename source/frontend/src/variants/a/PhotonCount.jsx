import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { plural } from "@/lib/format";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { playStudy } from "@/lib/playStudy";
import { LessonArtwork } from "./LessonArt";
import "./photon-count.css";

// Частота света одинакова. В модели различается только интервал регистрации.
const channels = [
  { title: "Слабый пучок", interval: 2 },
  { title: "Яркий пучок", interval: 1 },
];
const ticks = [1, 2, 3, 4, 5, 6];

export default function PhotonCount({ figure }) {
  const reduced = useReducedMotion();
  const [{ run, step }, setCount] = useState({ run: 0, step: ticks.length });
  const running = step < ticks.length;
  const counts = channels.map(({ interval }) => Math.floor(step / interval));

  useEffect(() => {
    if (!running) return;
    if (reduced) {
      setCount({ run, step: ticks.length });
      return;
    }
    let last = 0;
    return playStudy(1000, t => {
      const next = Math.floor(t * ticks.length);
      if (next === last) return;
      last = next;
      setCount(current => current.run === run ? { run, step: next } : current);
    });
  }, [run, running, reduced]);

  function replay() {
    setCount(current => ({ run: current.run + 1, step: reduced ? ticks.length : 0 }));
  }

  return <div className="photon-count-study" data-nodrag>
    {figure.observation && <div className="photon-receivers">
      <LessonArtwork art={figure.observation} sizes="(max-width: 760px) 94vw, 660px" />
      {run > 0 && !reduced && counts.map((count, i) => count > 0 &&
        <span key={`${i}-${count}`} className="photon-contact" data-channel={i} aria-hidden="true" />)}
    </div>}
    <table className="photon-count">
      <caption>Фотоны за одну секунду</caption>
      <tbody>{channels.map(({ title, interval }, i) => <tr key={title}>
        <th scope="row">{title}</th>
        <td>
          <div className="photon-record" aria-hidden="true">
            {ticks.map(tick => <i key={tick} data-hit={tick <= step && tick % interval === 0 || undefined} />)}
          </div>
          <span><strong>{counts[i]}</strong> {plural(counts[i], "фотон", "фотона", "фотонов")}</span>
        </td>
      </tr>)}</tbody>
    </table>
    <p className="photon-count-note">В этой модели фотоны каждого пучка приходят равномерно. Частота света у обоих пучков одинакова.</p>
    <div className="photon-count-replay">
      <Button type="button" size="sm" variant="outline" className="photon-count-button" onClick={replay}><RotateCcw aria-hidden="true" />Повторить 1 секунду</Button>
      <span role="status" aria-atomic="true">{run > 0 && !running && <>
        Готово<span className="sr-only">. Отсчёт {run}. Слабый пучок — 3 фотона, яркий — 6 фотонов за одну секунду.</span>
      </>}</span>
    </div>
  </div>;
}
