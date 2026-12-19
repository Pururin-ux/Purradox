import { useCallback, useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, X, Zap } from "lucide-react";
import { ART_BY_ID, artThumbnail } from "@/lib/artifacts";
import { formatJoules } from "@/lib/format";
import { haptic, useSfx } from "@/lib/sound";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DialogPortal, DialogOverlay, DialogSurface, DialogClose, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ArtifactArt, RarityBadge } from "./ArtifactUi";

const capsuleArt = "/art/cast-reactions/20261127-capsule/cat-opens-capsule-";
const catScene = {
  src: capsuleArt + "360.webp",
  srcSet: `${capsuleArt}360.webp 360w, ${capsuleArt}720.webp 720w`,
  sizes: "(max-width: 420px) 250px, 310px",
  width: 720,
  height: 480,
  alt: "",
};

// Подъём находки из капсулы длится 0,62 с; после него сцена сообщает, что капсула открыта.
const SCENE_RISE_MS = 700;
const SCENE_WAIT_MS = 1800;

function CapsuleScene({ art, energy = false, still = false, onOpened }) {
  const layers = useRef(null);
  const [ready, setReady] = useState(false);
  // Рисунок не успел за SCENE_WAIT_MS или движение выключено: сцена сразу открытая и неподвижная.
  const [late, setLate] = useState(still);
  useEffect(() => {
    let active = true;
    const images = Array.from(layers.current.querySelectorAll("img"));
    Promise.all(images.map(image => image.decode?.())).then(() => {
      if (active) setReady(true);
    }, () => { /* Keep the static fallback if a layer fails. */ });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => setLate(true), SCENE_WAIT_MS);
    return () => clearTimeout(timer);
  }, [ready]);
  useEffect(() => {
    if (!onOpened || !(ready || late)) return;
    // Если рисунок не загрузился, список всё равно появится.
    const timer = setTimeout(onOpened, late ? 0 : SCENE_RISE_MS);
    return () => clearTimeout(timer);
  }, [ready, late, onOpened]);
  // Пока слоёв нет, на месте сцены закрытая капсула, а после тайм-аута уже сама находка:
  // список находок рядом с закрытой капсулой противоречил бы ему.
  const fallback = energy ? <Zap className="shop-capsule-energy-still" />
    : <ArtifactArt id={late ? art.id : "capsule"} sizes="144px" eager />;
  return <div className="shop-capsule-scene" aria-hidden="true" data-ready={ready || undefined} data-late={late || undefined} data-energy={energy || undefined}>
    {!ready && fallback}
    <div ref={layers} className="shop-capsule-scene-layers">
      <img {...catScene} className="shop-capsule-scene-cat" />
      {energy ? <Zap className="shop-capsule-scene-energy" /> :
        <img className="shop-capsule-scene-prize" src={artThumbnail(art.id, 180)} width="180" height="180" alt="" />}
      <img {...catScene} className="shop-capsule-scene-rim" />
    </div>
  </div>;
}

function CapsulePrize({ art, bonus, onShelf, showFact, onInspect }) {
  const details = useId();
  return <Card className="shop-capsule-prize" data-rarity={art.rarity} data-single={showFact || undefined}
    data-testid={bonus ? "capsule-first-bonus" : "capsule-main-prize"}>
    <Button type="button" variant="ghost" className="shop-capsule-inspect" onClick={() => onInspect(art.id)}
      aria-label={`Осмотреть «${art.name}»`} aria-describedby={details} data-testid={`capsule-inspect-${art.id}`}>
      <ArtifactArt id={art.id} sizes={showFact ? "130px" : "58px"} eager />
      <span className="shop-capsule-prize-copy">
        {bonus && <span className="shop-capsule-prize-source">За первую капсулу</span>}
        <strong className="shop-prize-name" data-testid={bonus ? undefined : "capsule-reveal-name"}>{art.name}</strong>
        <span className="shop-capsule-prize-meta" id={details}>
          <RarityBadge rarity={art.rarity} />
          <span>{onShelf ? "На полке" : "В коллекции"}</span>
        </span>
      </span>
      <ArrowRight aria-hidden="true" />
    </Button>
    {showFact && <p className="shop-prize-fact">{art.fact}</p>}
  </Card>;
}

export function CapsuleOpen({ result, shelf, onCloseAutoFocus, onViewCollection, onInspect }) {
  const reducedMotion = useReducedMotion();
  const play = useSfx(), art = result.art;
  const bonus = result.first ? ART_BY_ID.quark : null;
  const energyOnly = !art && !bonus;
  const [revealed, setRevealed] = useState(energyOnly || Boolean(reducedMotion));
  // В первой капсуле находку показывает сцена с котом. Названия появляются после неё.
  const sceneReveal = Boolean(art && bonus);
  const [sceneDone, setSceneDone] = useState(Boolean(reducedMotion));
  const finishScene = useCallback(() => setSceneDone(true), []);
  const opened = revealed && (sceneDone || !sceneReveal);
  const findings = [art, bonus].filter(Boolean);
  const seriesComplete = "Собраны все предметы из капсул";
  const credit = !art ? formatJoules(result.refund) : null;
  const amount = result.refund > 0 ? "+" + credit : credit;
  const creditNote = result.refund > 0 ? "Джоули зачислены на баланс" : "Баланс достиг предела";
  const announcement = findings.map(prize => prize.name);
  if (!art) announcement.push(result.refund > 0 ? `На баланс зачислено ${credit}` : creditNote);
  if (!art || result.lastFinding) announcement.push(seriesComplete);
  const title = findings.length === 2 ? "Две находки" : result.lastFinding ? "Последняя находка" : art ? "Новая находка" : "Находка и джоули";
  useEffect(() => {
    if (reducedMotion) { setRevealed(true); setSceneDone(true); return; }
    if (energyOnly) { play("chime"); return; }
    play("charge");
    const timer = setTimeout(() => { setRevealed(true); play("win"); haptic(25); }, 1150);
    return () => clearTimeout(timer);
  }, [energyOnly, play, reducedMotion]);
  return <DialogPortal>
    <DialogOverlay className="shop-dialog-overlay" />
    <DialogSurface className="shop-dialog shop-capsule-dialog" aria-modal="true" onCloseAutoFocus={onCloseAutoFocus} data-testid="capsule-open-overlay">
      <header className="shop-capsule-head">
        <DialogClose asChild><Button type="button" variant="ghost" className="shop-dialog-close" aria-label="Закрыть капсулу" data-testid="capsule-close-btn"><X aria-hidden="true" /></Button></DialogClose>
        {energyOnly ? <DialogTitle className="shop-dialog-title shop-capsule-credit" data-testid="capsule-reveal-name">{amount}</DialogTitle> :
          <DialogTitle className="shop-dialog-title">{opened ? title : "Открываем капсулу"}</DialogTitle>}
      </header>
      <div className="shop-capsule-body">
        <DialogDescription className="sr-only" role="status">{opened
          ? announcement.join(". ")
          : "Содержимое капсулы уже сохранено. Можно закрыть окно в любой момент."}</DialogDescription>
        {!revealed ? <motion.div className="shop-capsule-opening" animate={{rotate:[0,-4,4,-3,0],y:[0,-4,0]}} transition={{duration:1.1,ease:"easeOut"}}><ArtifactArt id="capsule" alt="Капсула" eager /></motion.div>
          : <div className="shop-capsule-result" data-opened={opened || undefined}>
            {sceneReveal && <CapsuleScene art={art} still={Boolean(reducedMotion)} onOpened={sceneDone ? undefined : finishScene} />}
            {!art && <>
              <CapsuleScene energy still={Boolean(reducedMotion)} />
              {!energyOnly && <p className="shop-capsule-credit" data-testid="capsule-reveal-name">{amount}</p>}
              <p className="shop-capsule-caption">{seriesComplete}. {creditNote}.</p>
            </>}
            {findings.map(prize => <CapsulePrize key={prize.id} art={prize} bonus={prize === bonus}
              onShelf={shelf.includes(prize.id)} showFact={prize === art && !bonus} onInspect={onInspect} />)}
            {result.lastFinding && <p className="shop-capsule-caption" data-testid="capsule-series-finished">{seriesComplete}.</p>}
            {energyOnly ? <DialogClose asChild>
              <Button type="button" className="study-next" data-testid="capsule-claim-btn">Готово</Button>
            </DialogClose> : <Button type="button" className="study-next" onClick={onViewCollection} data-testid="capsule-claim-btn">К коллекции</Button>}
          </div>}
      </div>
    </DialogSurface>
  </DialogPortal>;
}
