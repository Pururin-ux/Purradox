import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const directory = "/art/objects-transparent-20261107/inspection/";
const motionPreference = "(prefers-reduced-motion: reduce)";
const glassSize = 512;
const tile = { x: 143, y: 147, width: 226, height: 166 };
const columns = 6;
const framesPerQuarter = 24;
const framesPerTurn = framesPerQuarter * 4;
const turnDuration = 4200;
const step = 6;
const rotorPosition = {
  left: `${tile.x / glassSize * 100}%`,
  top: `${tile.y / glassSize * 100}%`,
  width: `${tile.width / glassSize * 100}%`,
  height: `${tile.height / glassSize * 100}%`,
};
const labels = {
  overview: "Рассмотреть лопасти",
  loading: "Загружаем…",
  playing: "Остановить",
  paused: "Продолжить",
  complete: "Ещё раз",
  stepped: "Следующий шаг",
};
const captions = {
  overview: "Четыре лопасти вращаются вокруг вертикальной оси.",
  loading: "Загружаем крупный план…",
  playing: "Вращение показано медленно. Тёмная сторона каждой лопасти идёт сзади.",
  paused: "Вращение приостановлено.",
  complete: "Показан один полный оборот.",
  error: "Крупный план не загрузился. Можно попробовать ещё раз.",
};
const angleFormat = new Intl.NumberFormat("ru", { maximumFractionDigits: 1 });

async function decodeArtwork(filename) {
  const image = new Image();
  image.src = directory + filename;
  await image.decode();
  return image;
}

export function RadiometerInspection({ rarity, children }) {
  const picture = useId();
  const [phase, setPhase] = useState("overview");
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionPreference).matches);
  const [angle, setAngle] = useState(0);
  const action = useRef(null);
  const glass = useRef(null);
  const rotor = useRef(null);
  const artwork = useRef(null);
  const pending = useRef(null);
  const request = useRef(null);
  const position = useRef(0);
  const detail = phase === "playing" || phase === "paused" || phase === "complete";
  const stepped = detail && reducedMotion;
  const label = stepped ? "stepped" : phase === "error" ? "overview" : phase;
  const caption = stepped ? `Поворот от начала ${angleFormat.format(angle)}°. Шаг 22,5°.` : captions[phase];

  const stop = useCallback(() => {
    if (request.current !== null) cancelAnimationFrame(request.current);
    request.current = null;
  }, []);

  useEffect(() => {
    const media = window.matchMedia(motionPreference);
    function onPreferenceChange() {
      setReducedMotion(media.matches);
      if (!media.matches) return;
      setAngle(Math.floor(position.current) % framesPerTurn * 360 / framesPerTurn);
      if (request.current !== null) {
        stop();
        setPhase("paused");
      }
    }
    media.addEventListener("change", onPreferenceChange);
    return () => {
      media.removeEventListener("change", onPreferenceChange);
      pending.current = null;
      stop();
    };
  }, [stop]);

  function paintRotor(value) {
    const canvas = rotor.current;
    const index = Math.floor(value) % framesPerQuarter;
    if (Number(canvas.dataset.frame) === index) return;
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, tile.width, tile.height);
    context.drawImage(artwork.current[1], index % columns * tile.width, Math.floor(index / columns) * tile.height,
      tile.width, tile.height, 0, 0, tile.width, tile.height);
    canvas.dataset.frame = index;
  }

  function playTurn(from) {
    setPhase("playing");
    let start;
    function advance(now) {
      start ??= now;
      position.current = Math.min(framesPerTurn, from + (now - start) / turnDuration * framesPerTurn);
      paintRotor(position.current);
      if (position.current < framesPerTurn) request.current = requestAnimationFrame(advance);
      else {
        request.current = null;
        setPhase("complete");
      }
    }
    request.current = requestAnimationFrame(advance);
  }

  async function openDetail() {
    const load = artwork.current ? Promise.resolve(artwork.current)
      : Promise.all([decodeArtwork("radiometer-glass.webp"), decodeArtwork("radiometer-rotor.webp")]);
    pending.current = load;
    setPhase("loading");
    try {
      const layers = await load;
      if (pending.current !== load) return;
      const context = glass.current.getContext("2d");
      if (!context || !rotor.current.getContext("2d")) throw new Error("Canvas is unavailable");
      artwork.current = layers;
      context.clearRect(0, 0, glassSize, glassSize);
      context.drawImage(layers[0], 0, 0, glassSize, glassSize);
      position.current = 0;
      paintRotor(0);
      setAngle(0);
      const reduced = window.matchMedia(motionPreference).matches;
      setReducedMotion(reduced);
      if (reduced) setPhase("paused");
      else playTurn(0);
    } catch {
      if (pending.current === load) setPhase("error");
    } finally {
      if (pending.current === load) pending.current = null;
    }
  }

  function act() {
    if (pending.current) return;
    if (!detail) return openDetail();
    if (reducedMotion) {
      position.current = (Math.floor(position.current) + step) % framesPerTurn;
      paintRotor(position.current);
      setAngle(position.current / framesPerTurn * 360);
      setPhase("paused");
    } else if (request.current !== null) {
      stop();
      setPhase("paused");
    } else playTurn(position.current === framesPerTurn ? 0 : position.current);
  }

  function showOverview() {
    stop();
    setPhase("overview");
    action.current?.focus({ preventScroll: true });
  }

  return <figure className="shop-radiometer-inspection" data-phase={phase}>
    <div id={picture} className="shop-object-stage shop-radiometer-picture" data-rarity={rarity}>
      <div className="shop-radiometer-overview" hidden={detail}>{children}</div>
      <div className="shop-radiometer-crop" hidden={!detail} role="img"
        aria-label="Крупный план четырёх лопастей радиометра на вертикальной оси">
        <div className="shop-radiometer-plate">
          <canvas ref={glass} className="shop-radiometer-glass" width={glassSize} height={glassSize} aria-hidden="true" />
          <canvas ref={rotor} className="shop-radiometer-rotor" width={tile.width} height={tile.height}
            style={rotorPosition} aria-hidden="true" />
        </div>
      </div>
    </div>
    <div className="shop-radiometer-controls">
      <Button ref={action} type="button" variant="secondary" className="shop-radiometer-action" aria-controls={picture}
        onClick={act} aria-disabled={phase === "loading" || undefined}>
        <span>{Object.entries(labels).map(([key, text]) => <span key={key} aria-hidden={label !== key || undefined}>{text}</span>)}</span>
      </Button>
      <Button type="button" variant="ghost" className="shop-radiometer-return" aria-controls={picture}
        aria-hidden={!detail || undefined} tabIndex={detail ? undefined : -1} onClick={showOverview}>Общий вид</Button>
    </div>
    <figcaption className="shop-radiometer-note">
      <span aria-hidden="true">{captions.playing}</span>
      <span role="status">{caption}</span>
    </figcaption>
  </figure>;
}
