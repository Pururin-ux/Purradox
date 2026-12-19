import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Award, Check, Flame, Gem, Gift, Package, ScrollText, Sparkles, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRewardMoments } from "@/lib/celebrate";
import { Companion, companionArt } from "./CompanionActing";
import { haptic, useSfx } from "@/lib/sound";

const ICONS = { zap: Zap, xp: Sparkles, level: Award, streak: Flame, gift: Gift, quest: ScrollText, check: Check, capsule: Package, item: Gem, shelf: Gem };
const graphic = "/art/cast-reactions/20261106-graphic/";
const quest = "/art/cast-reactions/20261127-quest/";
const pose = (root, name, widths, width, height) => ({
  src: `${root}${name}-${widths[0]}.webp`,
  srcSet: widths.map(size => `${root}${name}-${size}.webp ${size}w`).join(", "),
  width, height,
});
const POSES = {
  "cat-blink": companionArt("cat-content"),
  "girl-win": pose(graphic, "girl-win", [192, 384], 192, 144),
  "cat-gift": pose(quest, "cat-gift", [240], 240, 207),
  "cat-offers-capsule": pose(quest, "cat-offers-capsule", [240, 480], 240, 170),
};
const greeting = {
  "cat-blink": companionArt("cat-comfort").src,
  "girl-win": companionArt("girl-notice").src,
  "cat-gift": companionArt("cat-think").src,
  "cat-offers-capsule": quest + "cat-brings-capsule-240.webp",
};
// Кнопки основного действия, которые карточка не закрывает.
const PRIMARY = ".study-next, .a-btn, .edition-forward, .study-quest-claim";
const MODAL = '[role="dialog"][aria-modal="true"], [role="alertdialog"]';
const TARGETS = { joules: '[data-testid="hud-joules-balance"]', quests: '[data-testid="hud-quests-button"]', streak: '[data-testid="hud-streak-count"]' };
const amount = /^([+−]\d+ (?:Дж|XP)(?: и \+\d+ XP)?)(.*)$/;

const lastAction = { x: 0, y: 0, at: -Infinity };
const steadyNow = () => typeof performance !== "undefined" ? performance.now() : Date.now();
function rememberPointer(event) {
  lastAction.x = event.clientX; lastAction.y = event.clientY; lastAction.at = steadyNow();
}
function rememberKey(event) {
  if (event.key !== "Enter" && event.key !== " ") return;
  const box = document.activeElement?.getBoundingClientRect?.();
  if (!box || !box.width) return;
  lastAction.x = box.left + box.width / 2; lastAction.y = box.top; lastAction.at = steadyNow();
}

const shown = box => box.width > 0 && box.height > 0 && box.bottom > 0 && box.top < window.innerHeight;
const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
  * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

function strokeGeometry(stroke) {
  const width = window.innerWidth, height = window.innerHeight;
  const recent = steadyNow() - lastAction.at < 6000;
  const x = Math.min(width - 56, Math.max(56, recent ? lastAction.x : width / 2));
  const y = Math.min(height - 40, Math.max(96, (recent ? lastAction.y : height * .6) - 34 - stroke.slot * 32));
  const goal = stroke.target && document.querySelector(TARGETS[stroke.target])?.getBoundingClientRect();
  if (!goal || !shown(goal)) return { x, y, dx: 0, dy: -24, travel: false };
  return { x, y, dx: goal.left + goal.width / 2 - x, dy: goal.top + goal.height / 2 - y, travel: true };
}

// В уроке текст прокручивается под неподвижной шапкой. Полёт от места
// последнего нажатия закрыл бы следующую формулу или разбор ответа.
function LessonProgress({ strokes, quest }) {
  const latest = new Map(strokes.map(item => [item.kind, item]));
  if (quest) latest.delete("quest-progress");
  return <div className="edition-progress-note" role="status">
    {quest && <span aria-hidden="true">
      <Gift />{latest.size ? quest.title : quest.prize}
    </span>}
    {Array.from(latest.values(), item => {
      const Icon = ICONS[item.lines[0].icon] ?? Zap;
      return <span key={item.id} data-kind={item.kind} data-testid="reward-stroke">
        <Icon aria-hidden="true" />{item.title}
      </span>;
    })}
  </div>;
}

function Stroke({ stroke, still }) {
  const [path] = useState(() => strokeGeometry(stroke));
  const Icon = ICONS[stroke.lines[0].icon] ?? Zap;
  const motionProps = still ? { initial: false } : {
    initial: { opacity: 0, x: 0, y: 8, scale: .9 },
    animate: path.travel
      ? { opacity: [0, 1, 1, 0], x: [0, 0, path.dx * .55, path.dx], y: [8, -12, path.dy * .55 - 12, path.dy], scale: [.9, 1, 1, .72] }
      : { opacity: [0, 1, 1, 0], x: 0, y: [8, -6, -18, -24], scale: 1 },
    transition: { duration: .6, delay: stroke.delay / 1000, times: [0, .2, .72, 1], ease: "easeInOut" },
  };
  return <motion.div className="reward-stroke" data-kind={stroke.kind} data-testid="reward-stroke"
    style={{ left: path.x, top: path.y }} {...motionProps}>
    <Icon aria-hidden="true" /><span>{stroke.title}</span>
  </motion.div>;
}

// Нижний угол занят кнопкой или окном — карточка уходит наверх, а если тесно и там, сжимается.
function choosePlace(card, previous) {
  const width = window.innerWidth, height = window.innerHeight;
  const phone = width <= 640, gap = phone ? 12 : 24;
  const nav = document.querySelector(".mobile-nav")?.getBoundingClientRect();
  const bottom = nav && shown(nav) ? Math.max(0, height - nav.top) : 0;
  const modals = [...document.querySelectorAll(MODAL)].map(node => node.getBoundingClientRect()).filter(shown);
  const header = modals.length ? null : document.querySelector(".a-top")?.getBoundingClientRect();
  const top = header && shown(header) ? header.bottom : 0;
  const scope = modals.length ? document.querySelectorAll(MODAL) : [document];
  const actions = [...scope].flatMap(root => [...root.querySelectorAll(PRIMARY)])
    .map(node => node.getBoundingClientRect()).filter(shown);
  const boxWidth = card.offsetWidth, left = phone ? (width - boxWidth) / 2 : width - gap - boxWidth;
  const box = (slot, boxHeight) => {
    const y = slot === "top" ? top + 12 : height - bottom - gap - boxHeight;
    return { left, right: left + boxWidth, top: y, bottom: y + boxHeight };
  };
  // В сжатом виде высота уже другая: полную помним с первого замера.
  const full = previous?.compact ? previous.fullHeight : card.offsetHeight;
  const options = [["bottom", false], ["top", false], ["bottom", true], ["top", true]]
    // Не возвращаемся вниз и не разворачиваемся: карточка не должна прыгать при прокрутке.
    .filter(([slot, compact]) => !(previous?.slot === "top" && slot === "bottom") && !(previous?.compact && !compact))
    .map(([slot, compact]) => {
      const area = box(slot, compact ? 56 : full);
      return { slot, compact, blocked: actions.some(rect => overlap(area, rect) > 0), covered: modals.reduce((sum, rect) => sum + overlap(area, rect), 0) };
    });
  const pick = options.find(option => !option.blocked && !option.covered)
    ?? options.filter(option => !option.blocked).sort((a, b) => a.covered - b.covered)[0]
    ?? options[options.length - 1];
  return { slot: pick.slot, compact: pick.compact, top, bottom, fullHeight: full };
}

function Card({ card, still, onDismiss, onPause, onResume }) {
  const titleId = useId();
  const node = useRef(null);
  const [place, setPlace] = useState(null);
  const Mascot = POSES[card.pose] ?? POSES["cat-blink"];
  useLayoutEffect(() => {
    let frame = 0, current = null;
    const measure = () => {
      if (!node.current) return;
      const next = choosePlace(node.current, current);
      if (current && next.slot === current.slot && next.compact === current.compact && next.top === current.top && next.bottom === current.bottom) return;
      current = next;
      setPlace(next);
    };
    const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", later, { passive: true, capture: true });
    window.addEventListener("resize", later);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", later, { capture: true });
      window.removeEventListener("resize", later);
    };
  }, [card.id]);
  const slot = place?.slot ?? "bottom";
  const enter = still ? { initial: false, exit: { opacity: 0, transition: { duration: 0 } } } : {
    initial: { opacity: 0, y: slot === "top" ? -14 : 18, scale: .97 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: slot === "top" ? -8 : 10, transition: { duration: .16 } },
    transition: { type: "spring", stiffness: 420, damping: 34 },
  };
  return <motion.div ref={node} className="reward-card" role="group" aria-labelledby={titleId}
    data-kind={card.kind} data-slot={slot} data-compact={place?.compact || undefined}
    data-placed={place ? true : undefined} data-testid="reward-card"
    style={{ "--reward-top": `${place?.top ?? 0}px`, "--reward-bottom": `${place?.bottom ?? 0}px` }}
    onPointerDown={event => event.stopPropagation()} onPointerEnter={onPause} onPointerLeave={onResume}
    onFocus={onPause} onBlur={onResume} {...enter}>
    <span className="reward-card-mascot" data-pose={card.pose} data-acting={!still || undefined} aria-hidden="true">
      <Companion portrait={Mascot} from={greeting[card.pose]} still={still} sizes="96px" />
    </span>
    <div className="reward-card-copy">
      <p className="reward-card-title" id={titleId}>{card.title}</p>
      {card.lines.length > 0 && <ul className="reward-card-lines">
        {card.lines.map(row => {
          const Icon = ICONS[row.icon] ?? Check;
          const parts = row.text.match(amount);
          return <li key={row.icon + row.text} data-icon={row.icon}>
            <Icon aria-hidden="true" />
            <span>{parts ? <><strong>{parts[1]}</strong>{parts[2]}</> : row.text}</span>
          </li>;
        })}
      </ul>}
    </div>
    <Button type="button" variant="ghost" size="icon" className="reward-card-close" aria-label="Закрыть сообщение о награде"
      onClick={() => onDismiss(card.id)} data-testid="reward-card-close"><X aria-hidden="true" /></Button>
  </motion.div>;
}

export function RewardMoments() {
  const { card, strokes, dismiss, pause, resume } = useRewardMoments();
  const reducedMotion = useReducedMotion();
  const play = useSfx();
  const cardId = card?.id, sound = card?.sound;
  useEffect(() => {
    document.addEventListener("pointerdown", rememberPointer, true);
    document.addEventListener("keydown", rememberKey, true);
    return () => {
      document.removeEventListener("pointerdown", rememberPointer, true);
      document.removeEventListener("keydown", rememberKey, true);
    };
  }, []);
  useEffect(() => {
    if (cardId === undefined || !sound) return;
    play(sound);
    haptic(sound === "level" ? [20, 40, 60] : 16);
  }, [cardId, sound, play]);
  useEffect(() => {
    if (cardId === undefined) return;
    // Escape закрывает карточку, пока она одна на экране; у открытого окна свой Escape.
    const onKey = event => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector(MODAL) && !event.target?.closest?.(".reward-card")) return;
      dismiss(cardId);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [cardId, dismiss]);
  if (typeof document === "undefined") return null;
  const lessonNav = card || strokes.length ? document.querySelector(".edition-nav") : null;
  // Отдельный квест помещается в строке прогресса. Составную награду показываем целиком.
  const prize = lessonNav && card?.kind === "quest-ready" && card.quests.length === 1
    && card.lines.every(row => row.icon === "check" || row.icon === "gift")
    && card.lines.find(row => row.icon === "gift")?.text;
  return createPortal(<div className="reward-layer" data-testid="reward-moments">
    <div className="reward-live" aria-live="polite" aria-atomic="true" data-testid="reward-live">{card?.text ?? ""}</div>
    {lessonNav ? createPortal(<LessonProgress strokes={strokes} quest={prize && { title: card.title, prize }} />, lessonNav) : <AnimatePresence>
      {strokes.map(stroke => <Stroke key={stroke.id} stroke={stroke} still={Boolean(reducedMotion || stroke.reducedMotion)} />)}
    </AnimatePresence>}
    <AnimatePresence>
      {card && !prize && <Card key={card.id} card={card} still={Boolean(reducedMotion || card.reducedMotion)}
        onDismiss={dismiss} onPause={pause} onResume={resume} />}
    </AnimatePresence>
  </div>, document.body);
}
