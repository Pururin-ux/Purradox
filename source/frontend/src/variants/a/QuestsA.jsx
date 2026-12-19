import { withProgressWrite } from "@/lib/progressLock";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Clock3, ListChecks, X, Zap } from "lucide-react";
import { ART_BY_ID, artThumbnail } from "@/lib/artifacts";
import { formatJoules, plural } from "@/lib/format";
import { claimQuest, msToReset, questView, refreshGame, useGame } from "@/lib/game";
import { LINKS } from "@/lib/nav";
import { useSfx, haptic } from "@/lib/sound";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogClose, DialogDescription, DialogOverlay, DialogPortal, DialogSurface, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { ProfilePortrait } from "./ProfileA";

const QUEST_ART = "/art/cast-reactions/20261127-quest/";
const DESTINATIONS = {
  solve3: { to: LINKS.practice, label: "Выбрать задачи" },
  nohint: { to: LINKS.practice, label: "Выбрать задачи" },
  lesson: { to: LINKS.textbook, label: "Выбрать урок" },
  formula: { to: LINKS.textbook, label: "К учебнику" },
  model: { to: "/lesson/gazovye-zakony?block=lab", label: "К модели газа" },
  play: { to: LINKS.collection, label: "К полке" },
  ct5: { to: LINKS.ct, label: "К вариантам ЦТ" },
};

function useQuestReset() {
  const [remaining, setRemaining] = useState(msToReset);
  useEffect(() => {
    let timer;
    const update = () => {
      // A long-open drawer must also replace yesterday's quests. This only reads.
      refreshGame();
      const ms = msToReset();
      setRemaining(ms);
      timer = setTimeout(update, Math.min(60000, ms + 50));
    };
    update();
    return () => clearTimeout(timer);
  }, []);
  const minutes = Math.ceil(remaining / 60000);
  const hours = Math.floor(minutes / 60);
  return hours ? `Новые задания через ${hours} ч ${minutes % 60} мин` : `Новые задания через ${minutes} мин`;
}

function QuestCapsuleArt() {
  const reducedMotion = useReducedMotion();
  const layers = useRef(null);
  const [ready, setReady] = useState(null);
  useEffect(() => {
    let active = true;
    const [offering, bringing] = layers.current.querySelectorAll("img[data-pose]");
    const start = bringing?.decode?.().then(() => true, () => false);
    Promise.all([offering.decode?.(), start]).then(([, canAnimate]) => {
      if (active) setReady(canAnimate ? "animated" : "still");
    }, () => { /* Keep the closed capsule if the final pose cannot load. */ });
    return () => { active = false; };
  }, [reducedMotion]);

  return <div className="study-quest-capsule-art" ref={layers} data-ready={ready || undefined} aria-hidden="true">
    {!ready && <img src={artThumbnail("capsule", 144)} width="144" height="144" alt="" />}
    {(reducedMotion ? ["offers"] : ["offers", "brings"]).map(pose => {
      const stem = `${QUEST_ART}cat-${pose}-capsule-`;
      return <img key={pose} data-pose={pose} src={`${stem}240.webp`} srcSet={`${stem}240.webp 240w, ${stem}480.webp 480w`}
        sizes="(max-width: 360px) 104px, 140px" width="240" height="170" alt="" />;
    })}
  </div>;
}

function QuestGift({ gift, questId, receiptRef, onNavigate }) {
  const id = useId();
  const [artReady, setArtReady] = useState(false);
  const levelUp = gift.level !== null;
  const hasCapsule = gift.capsules > 0;
  const streakCapsules = gift.capsules - gift.levelCapsules;
  const title = levelUp ? `Уровень ${gift.level}`
    : hasCapsule ? `${gift.streak} ${plural(gift.streak, "день", "дня", "дней")} подряд`
    : "Квест закрыт";
  const revealArt = async ({ currentTarget }) => {
    try {
      await currentTarget.decode();
      setArtReady(true);
    } catch {
      // The saved reward and its destinations are already visible.
    }
  };
  return (
    <div className="study-quest-gift" data-capsule-gift={hasCapsule || undefined} role="group" tabIndex={-1} ref={receiptRef}
      aria-labelledby={id + "-title"} aria-describedby={hasCapsule ? `${id}-prize ${id}-details` : id + "-details"} data-testid={`quest-receipt-${questId}`}>
      {hasCapsule && <QuestCapsuleArt />}
      <div className="study-quest-gift-heading">
        <h4 className="study-quest-gift-title" id={id + "-title"}>{title}</h4>
        {hasCapsule && <div id={id + "-prize"}>
          <p className="study-quest-capsule-prize">+{gift.capsules} {plural(gift.capsules, "капсула", "капсулы", "капсул")}</p>
          {levelUp && streakCapsules > 0 && <p className="study-quest-capsule-sources">
            <span>{gift.levelCapsules} за уровень</span>{" "}<span>{streakCapsules} за серию</span>
          </p>}
        </div>}
      </div>
      <div className="study-quest-gift-details" id={id + "-details"}>
        {hasCapsule ? (
          <p className="study-quest-capsule-reward"><span><strong>+{gift.joules} Дж</strong> за квест</span>{" "}<strong>+{gift.xp} XP</strong></p>
        ) : <>
          <p><strong>+{gift.joules} Дж</strong> на баланс</p>
          <p><strong>+{gift.xp} XP</strong> в профиль</p>
        </>}
        {gift.levelBonus > 0 && <p>+{gift.levelBonus} Дж за новый уровень</p>}
        <p className="study-quest-gift-balance">Баланс {formatJoules(gift.balance)}</p>
        {gift.artifacts.map(artifact => <p key={artifact}>«{ART_BY_ID[artifact].name}» в коллекции</p>)}
      </div>
      {hasCapsule ? (
        <Button asChild variant="ghost" className="study-quest-open study-quest-capsules-link">
          <Link to={LINKS.capsules} onClick={onNavigate}>К капсулам<ArrowRight aria-hidden="true" /></Link>
        </Button>
      ) : <img className="study-quest-gift-cat" data-ready={artReady || undefined}
        src={`${QUEST_ART}cat-gift-240.webp`} width="240" height="207" alt="" onLoad={revealArt} />}
    </div>
  );
}

function QuestRow({ q, gift, onClaimed, onNavigate }) {
  const play = useSfx();
  const titleId = useId();
  const receiptRef = useRef(null);
  const [error, setError] = useState(null);
  const destination = DESTINATIONS[q.id];
  useEffect(() => {
    const receipt = receiptRef.current;
    if (q.claimed && gift && receipt) {
      receipt.focus({ preventScroll:true });
      receipt.scrollIntoView?.({ block:"nearest", inline:"nearest" });
    }
  }, [q.claimed, gift]);
  const claim = () => withProgressWrite(() => {
    const result = claimQuest(q.id);
    if (!result.ok) {
      setError(result.reason === "storage"
        ? "Не удалось сохранить награду. Проверь место и доступ к данным браузера, затем попробуй ещё раз."
        : "Эта награда уже получена или набор заданий сменился.");
      return;
    }
    setError(null);
    onClaimed(result.gift);
    play("coin");
    haptic([12, 30, 12]);
  });
  return (
    <Card className="study-quest" data-testid={`quest-${q.id}`} data-quest-id={q.id} data-ready={q.done && !q.claimed || undefined} data-claimed={q.claimed || undefined} aria-labelledby={titleId}>
      <CardContent className="study-quest-body">
        <div className="study-quest-heading">
          <h3 id={titleId}>{q.title}</h3>
          <span className="study-quest-progress" data-testid={`quest-progress-${q.id}`}>{q.progress}/{q.target}</span>
        </div>
        <Progress className="study-quest-track" value={q.progress / q.target * 100} aria-label={q.title} aria-valuenow={q.progress} aria-valuemin={0} aria-valuemax={q.target} aria-valuetext={`${q.progress} из ${q.target}`} />
        {q.claimed && gift ? <QuestGift gift={gift} questId={q.id} receiptRef={receiptRef} onNavigate={onNavigate} /> : <div className="study-quest-bottom">
          <div className="study-quest-rewards" aria-label="Награда">
            <Badge className="study-quest-reward"><Zap aria-hidden="true" />+{q.reward.joules} Дж</Badge>
            <Badge className="study-quest-reward">+{q.reward.xp} XP</Badge>
          </div>
          {q.claimed ? (
            <span className="study-quest-receipt" role="status" data-testid={`quest-receipt-${q.id}`}><Check aria-hidden="true" />Получено</span>
          ) : q.done ? (
            <Button type="button" className="study-quest-claim" onClick={claim} data-testid={`quest-claim-reward-btn-${q.id}`}>Забрать</Button>
          ) : destination && (
            <Button asChild variant="ghost" className="study-quest-open">
              <Link to={destination.to} onClick={onNavigate} data-testid={`quest-open-${q.id}`}>{destination.label}<ArrowUpRight aria-hidden="true" /></Link>
            </Button>
          )}
        </div>}
        {error && !q.claimed && <Alert className="study-quest-error" data-testid={`quest-claim-error-${q.id}`}><AlertDescription>{error}</AlertDescription></Alert>}
      </CardContent>
    </Card>
  );
}

export function QuestList({ onNavigate }) {
  const g = useGame();
  const [receipt, setReceipt] = useState(null);
  const day = g.quests.day;
  return (
    <div className="study-quest-list" data-testid="quest-list">
      {questView(g).map(q => <QuestRow key={`${day}:${q.id}`} q={q} onNavigate={onNavigate}
        gift={receipt?.day === day && receipt.id === q.id ? receipt.gift : null}
        onClaimed={gift => setReceipt({ day, id:q.id, gift })} />)}
    </div>
  );
}

function Head({ dialog = false }) {
  const reset = useQuestReset();
  const Title = dialog ? DialogTitle : "h2";
  const Description = dialog ? DialogDescription : "p";
  return (
    <div className="study-quests-heading">
      {!dialog && <span className="study-quest-emblem" aria-hidden="true"><ListChecks /></span>}
      <div className="study-quests-heading-copy">
        <Title className="study-quests-title">Квесты дня</Title>
        <Description className="study-quests-reset" data-testid="quest-reset-label"><Clock3 aria-hidden="true" /><span>{reset}</span></Description>
      </div>
    </div>
  );
}

export function QuestsCard() {
  return <Card className="study-quests-card" data-testid="quests-card"><Head /><QuestList /></Card>;
}

export function QuestsDrawer({ open, onClose, returnFocusRef }) {
  const closeRef = useRef(null);
  const goingToCapsules = useRef(false);
  const closeForLink = event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    goingToCapsules.current = event.currentTarget.getAttribute("href") === LINKS.capsules;
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={value => { if (!value) onClose(); }}>
      <DialogPortal>
        <DialogOverlay className="study-quests-overlay" data-testid="quests-drawer-overlay" />
        <DialogSurface className="study-quests-dialog" data-testid="quests-drawer" aria-modal="true"
          onOpenAutoFocus={event => { event.preventDefault(); closeRef.current?.focus(); }}
          onCloseAutoFocus={event => {
            if (goingToCapsules.current) {
              goingToCapsules.current = false;
              event.preventDefault();
              return;
            }
            const trigger = returnFocusRef?.current;
            if (trigger?.isConnected) { event.preventDefault(); trigger.focus(); }
          }}>
          <div className="study-quests-top">
            <Head dialog />
            <ProfilePortrait id="cat" className="study-quests-cat" sizes="(max-width: 355px) 72px, (max-width: 600px) 87px, 99px" />
            <DialogClose asChild><Button ref={closeRef} type="button" variant="ghost" size="icon" className="study-quests-close" aria-label="Закрыть квесты" data-testid="quests-drawer-close-btn"><X aria-hidden="true" /></Button></DialogClose>
          </div>
          <div className="study-quests-scroll"><QuestList onNavigate={closeForLink} /></div>
        </DialogSurface>
      </DialogPortal>
    </Dialog>
  );
}
