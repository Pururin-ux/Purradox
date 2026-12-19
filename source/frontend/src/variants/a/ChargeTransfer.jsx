import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const reducedMotion = "(prefers-reduced-motion: reduce)";
const resting = "translate(0, 0)";
// Match the painted edges of the cuff and balloon at the moment of contact.
const contact = "translate(-14.5%, 4%)";
const rubbing = "translate(-15%, 7%)";
const actionLabels = ["Потереть шарик", "Трение", "Сначала"];
const result = "Три электрона перешли на шарик. Суммарный заряд пары равен нулю.";

export default function ChargeTransfer() {
  const [phase, setPhase] = useState("neutral");
  const [artworkFailed, setArtworkFailed] = useState(false);
  const cuff = useRef(null);
  const balloon = useRef(null);
  const active = useRef(null);
  const busy = phase === "approach" || phase === "contact";
  const transferred = phase === "contact" || phase === "charged";
  const action = busy ? 1 : transferred ? 2 : 0;

  useEffect(() => {
    const preference = window.matchMedia(reducedMotion);
    function cancel() {
      active.current?.motion?.cancel();
      active.current = null;
    }
    function onPreferenceChange() {
      if (preference.matches && active.current) {
        cancel();
        setPhase("charged");
      }
    }
    preference.addEventListener("change", onPreferenceChange);
    return () => {
      preference.removeEventListener("change", onPreferenceChange);
      cancel();
    };
  }, []);

  async function act() {
    if (active.current) return;
    if (phase === "charged") {
      setPhase("neutral");
      return;
    }
    const rubber = balloon.current;
    const wool = cuff.current;
    if (artworkFailed || window.matchMedia(reducedMotion).matches || !rubber?.animate) {
      setPhase("charged");
      return;
    }

    const run = { motion: null };
    active.current = run;
    setPhase("approach");
    try {
      await Promise.all([wool.decode(), rubber.decode()]);
      if (active.current !== run) return;
      const approach = rubber.animate([
        { transform: resting }, { transform: contact },
      ], { duration: 390, easing: "ease-in-out", fill: "forwards" });
      run.motion = approach;
      await approach.finished;
      if (active.current !== run) return;

      setPhase("contact");
      run.motion = rubber.animate([
        { transform: contact, easing: "ease-in-out" },
        { transform: rubbing, offset: .23, easing: "ease-in-out" },
        { transform: contact, offset: .48, easing: "ease-in-out" },
        { transform: resting },
      ], { duration: 750, fill: "both" });
      approach.cancel();
      await run.motion.finished;
    } catch {
      // A missing image still allows the example to show its result.
    } finally {
      if (active.current === run) {
        run.motion?.cancel();
        active.current = null;
        setPhase("charged");
      }
    }
  }

  return <figure className="lesson-figure" data-figure="charge-transfer">
    <div className="charge-transfer" data-phase={phase} data-nodrag>
      <div className="charge-transfer-stage" hidden={artworkFailed}>
        <img ref={cuff} className="charge-transfer-wool" src="/art/lesson-plates/wool-cuff-384.webp"
          srcSet="/art/lesson-plates/wool-cuff-384.webp 384w, /art/lesson-plates/wool-cuff-640.webp 640w"
          sizes="(min-width: 1100px) 180px, (min-width: 560px) 212px, calc(47vw - 38px)"
          width="384" height="190" alt="Синяя шерстяная манжета" draggable="false" onError={() => setArtworkFailed(true)} />
        <img ref={balloon} className="charge-transfer-balloon" src="/art/lesson-plates/polarized-balloon-v1.webp"
          width="440" height="320" alt="Бордовый резиновый шарик" draggable="false" onError={() => setArtworkFailed(true)} />
      </div>
      <dl className="charge-transfer-readings" aria-label="Заряды тел">
        <div><dt>Шерсть</dt><dd>{transferred ? "+3e" : "0"}</dd></div>
        <div><dt>Шарик</dt><dd>{transferred ? "−3e" : "0"}</dd></div>
      </dl>
      <Button type="button" className="study-next charge-transfer-action" aria-disabled={busy || undefined} onClick={act}>
        <span className="charge-transfer-action-label">
          {actionLabels.map((label, index) => <span key={label} aria-hidden={index !== action || undefined}>{label}</span>)}
        </span>
      </Button>
    </div>
    <figcaption className="charge-transfer-caption">
      <span aria-hidden="true">{result}</span>
      <span role="status">{transferred ? result : "В модели проследим за тремя электронами."}
        <span className="sr-only"> {transferred ? "У шерсти заряд плюс три элементарных заряда, у шарика минус три." : "Оба заряда равны нулю."}</span>
      </span>
    </figcaption>
  </figure>;
}
