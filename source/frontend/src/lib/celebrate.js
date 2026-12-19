// Очередь моментов награды поверх событий игры.
//
// Событие игры или вызов celebrate() превращается во «фрагмент». Фрагменты первого
// уровня сразу дают штрих (маленький чип у места действия). Всё, что пришло за
// COALESCE_MS, складывается в одну карточку второго уровня: заголовок берётся у
// самого весомого фрагмента второго уровня, строк не больше четырёх. Новая карточка
// заменяет прежнюю, но не раньше CARD_MIN_MS. Пока идёт попытка ЦТ, ничего не показывается.
//
// Там, где у действия уже есть свой чек на месте (награда квеста в панели, покупка в окне
// предмета), карточка его не повторяет: остаётся штрих. Обычный день серии тоже штрих,
// карточку получают только вехи из STREAK_MILESTONES.
import { useEffect, useSyncExternalStore } from "react";
import { onFx } from "@/lib/game";
import { plural } from "@/lib/format";

export const COALESCE_MS = 600;
export const CARD_MS = 4500;
export const CARD_MIN_MS = 1200;
export const STROKE_MS = 700;
export const STROKE_STILL_MS = 1400;
export const STROKE_GAP_MS = 140;
export const RELEASE_SETTLE_MS = 400;
export const MAX_LINES = 4;
export const STREAK_MILESTONES = [3, 7, 14, 30];
const MAX_STROKES = 3;
const MAX_BATCH = 12;
const MAX_CREDITS = 60;

// Вес выбирает заголовок среди фрагментов второго уровня и порядок строк начислений.
const WEIGHT = {
  levelup: 90, exam: 80, lesson: 70, "quest-claim": 60, artifact: 55, set: 50,
  capsule: 48, "quest-ready": 45, streak: 40, reward: 15, task: 10,
};
const SOUND_RANK = ["pop", "coin", "chime", "win", "level"];
// В одной пачке штрихов первым идёт начисление, за ним прогресс квеста и серия.
const STROKE_ORDER = { joules: 0, quests: 1, streak: 2 };
const CREDIT_REASON = {
  task: ["за задачу", "за задачи"],
  quest: ["за квест", "за квесты"],
  lesson: ["за урок", "за уроки"],
  exam: ["за ЦТ", "за ЦТ"],
};
const CREDIT_KIND = { task: "task", quest: "quest-claim", lesson: "lesson", exam: "exam" };
// Задача и награда квеста дают только штрих, поэтому заголовка у них нет.
const CREDIT_VIEW = {
  lesson: { title: "Урок пройден", pose: "cat-gift", sound: null },
  exam: { title: "Работа сдана", pose: "girl-win", sound: "win" },
  reward: { title: "Награда", pose: "cat-gift", sound: "coin" },
};

const days = n => `${n} ${plural(n, "день", "дня", "дней")}`;
const amounts = (joules, xp) => [joules > 0 && `+${joules} Дж`, xp > 0 && `+${xp} XP`].filter(Boolean).join(" и ");
const line = (icon, text, rank, order) => ({ icon, text, rank, order });

// Переводит одно событие игры или вызов celebrate() во фрагменты момента.
export function rewardFragments(event) {
  if (!event || typeof event !== "object") return [];
  switch (event.type) {
    case "reward": {
      const joules = Number(event.joules) || 0, xp = Number(event.xp) || 0;
      if (joules <= 0 && xp <= 0) return [];
      const kind = CREDIT_KIND[event.source] ?? "reward";
      const view = CREDIT_VIEW[kind];
      const fragment = { kind, level: view ? 2 : 1, title: null, pose: null, sound: null, ...view, receipt: kind === "quest-claim",
        credit: { by: event.source in CREDIT_REASON ? event.source : "", joules, xp, count: 1 }, lines: [] };
      if (!view && joules > 0) fragment.stroke = { icon: "zap", text: `+${joules} Дж`, target: "joules" };
      return [fragment];
    }
    case "levelup": {
      const lines = [line("level", `Уровень ${event.level}${event.title ? `: ${event.title}` : ""}`, 90, 30)];
      const capsules = event.capsules > 0 ? (event.capsules === 1 ? "капсула" : `${event.capsules} ${plural(event.capsules, "капсула", "капсулы", "капсул")}`) : "";
      const bonus = [event.bonus > 0 && `+${event.bonus} Дж`, capsules].filter(Boolean).join(" и ");
      // Бонус за уровень больше нигде не написан, поэтому в тесной карточке его не вытесняют
      // строки, которые повторяют страницу результата.
      if (bonus) lines.push(line("gift", `${bonus} за уровень`, 89, 31));
      return [{ kind: "levelup", level: 2, title: "Новый уровень", pose: "girl-win", sound: "level", lines }];
    }
    case "streak": {
      if (!(event.streak > 0)) return [];
      const text = `Серия: ${days(event.streak)}`;
      const fragment = { kind: "streak", title: "Серия растёт", pose: "cat-blink", lines: [line("streak", text, 40, 40)] };
      return [STREAK_MILESTONES.includes(event.streak) ? { ...fragment, level: 2, sound: "chime" }
        : { ...fragment, level: 1, sound: null, stroke: { icon: "streak", text, target: "streak" } }];
    }
    case "capsule":
      return [{ kind: "capsule", level: 2, title: "Капсула за серию", pose: "cat-offers-capsule", sound: "chime",
        lines: [line("capsule", "+1 капсула ждёт в магазине", 48, 41)] }];
    case "artifact":
      return event.name ? [{ kind: "artifact", level: 2, title: "Новый предмет", pose: "cat-gift", sound: "chime",
        lines: [line("item", `«${event.name}» в коллекции`, 55, 50)] }] : [];
    case "quest": {
      const prize = amounts(event.reward?.joules, event.reward?.xp);
      const lines = [line("gift", prize ? `${prize} ждут в квестах дня` : "Награда ждёт в квестах дня", 45, 21)];
      if (event.title) lines.unshift(line("check", event.title, 8, 20));
      return [{ kind: "quest-ready", level: 2, title: "Квест выполнен", pose: "cat-gift", sound: "chime", quest: event.id, lines }];
    }
    case "quest-progress":
      return [{ kind: "quest-progress", level: 1, title: "Квест", pose: null, sound: null, lines: [],
        stroke: { icon: "quest", text: `Квест: ${event.progress} из ${event.target}`, target: "quests" } }];
    case "exam": {
      if (!(event.correct > 0)) return [];
      const score = event.total > 0 ? `Верно ${event.correct} из ${event.total}` : `Верных ответов: ${event.correct}`;
      return [{ kind: "exam", level: 2, ...CREDIT_VIEW.exam, lines: [line("check", score, 81, 5)] }];
    }
    case "purchase":
      // Сам момент покупки — чек в окне предмета. Штрих показывает, что джоули ушли со счёта.
      return event.price > 0 ? [{ kind: "purchase", level: 1, title: null, pose: null, sound: null, lines: [], receipt: true,
        stroke: { icon: "zap", text: `−${event.price} Дж`, target: "joules" } }] : [];
    case "shelf":
      return [{ kind: "shelf", level: 1, title: "На полке", pose: null, sound: null, lines: [],
        stroke: { icon: "shelf", text: "На полке", target: null } }];
    case "set": {
      if (!(event.total > 0) || !(event.right > 0)) return [];
      const all = event.right === event.total;
      return [{ kind: "set", level: 2, title: all ? "Вся подборка решена" : "Подборка позади", pose: all ? "girl-win" : "cat-blink",
        sound: all ? "win" : "pop", lines: [line("check", `Верно ${event.right} из ${event.total}`, 50, 5)] }];
    }
    default:
      return [];
  }
}

function creditLines(fragments) {
  const groups = new Map();
  for (const { credit, kind } of fragments) {
    if (!credit) continue;
    const group = groups.get(credit.by) ?? { by: credit.by, kind, joules: 0, xp: 0, count: 0, weight: 0 };
    group.joules += credit.joules; group.xp += credit.xp; group.count += credit.count;
    group.weight = Math.max(group.weight, WEIGHT[kind] ?? 0);
    groups.set(credit.by, group);
  }
  const lines = [];
  for (const { by, kind, joules, xp, count, weight } of groups.values()) {
    const reason = CREDIT_REASON[by]?.[count > 1 ? 1 : 0] ?? "";
    const tail = by === "quest" || !reason ? "на баланс" : reason;
    const both = joules > 0 && xp > 0;
    if (joules > 0) lines.push({ ...line("zap", `+${joules} Дж ${tail}`, weight + 1, 10), kind,
      fold: both ? `${amounts(joules, xp)}${reason ? ` ${reason}` : ""}` : undefined });
    if (xp > 0) lines.push({ ...line("xp", `+${xp} XP`, weight, 11), kind, folded: both });
  }
  return lines;
}

// Складывает фрагменты одного окна в карточку. Без фрагмента второго уровня карточки нет.
export function composeMoment(fragments) {
  const moments = fragments.filter(fragment => fragment.level === 2);
  if (!moments.length) return null;
  const lead = moments.reduce((best, fragment) => (WEIGHT[fragment.kind] ?? 0) > (WEIGHT[best.kind] ?? 0) ? fragment : best);
  let lines = [...creditLines(fragments), ...fragments.flatMap(fragment => fragment.lines.map(row => ({ ...row, kind: fragment.kind })))];
  // Тесно: сначала «+Дж» и «+XP» одной причины сливаются в строку, потом уходят слабые строки.
  if (lines.length > MAX_LINES) lines = lines.filter(row => !row.folded).map(row => row.fold ? { ...row, text: row.fold } : row);
  if (lines.length > MAX_LINES) lines = [...lines].sort((a, b) => b.rank - a.rank).slice(0, MAX_LINES);
  // Под заголовком сначала идут строки о нём самом, затем остальное по порядку причин.
  const own = row => row.kind === lead.kind ? 0 : 1;
  lines = [...lines].sort((a, b) => own(a) - own(b) || a.order - b.order).map(({ icon, text }) => ({ icon, text }));
  const sound = fragments.map(fragment => fragment.sound).filter(Boolean)
    .sort((a, b) => SOUND_RANK.indexOf(b) - SOUND_RANK.indexOf(a))[0] ?? null;
  const quests = fragments.map(fragment => fragment.quest).filter(id => id !== undefined);
  return { kind: lead.kind, level: 2, title: lead.title, lines, pose: lead.pose ?? "cat-blink", sound, quests };
}

const systemReducedMotion = () => typeof window !== "undefined"
  && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
// Интервалы считаем по монотонным часам: перевод системного времени не должен задерживать карточку.
const steadyNow = () => typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();

export function createRewardMoments({
  now = steadyNow,
  schedule = (callback, delay) => setTimeout(callback, delay),
  cancel = id => clearTimeout(id),
  prefersReducedMotion = systemReducedMotion,
} = {}) {
  let sequence = 0;
  let view = { card: null, strokes: [] };
  const listeners = new Set();
  const credits = new Map();
  const strokeTimers = new Map();
  let batch = [], batchDue = 0, batchTimer = null;
  let cardTimer = null, cardArmedAt = 0, cardShownAt = 0, cardLeft = 0, paused = false;
  let lastStrokeAt = -Infinity, burst = [];
  let holds = 0, renderers = 0;

  const publish = next => { view = next; listeners.forEach(listener => listener()); };
  const stopCardTimer = () => { if (cardTimer !== null) cancel(cardTimer); cardTimer = null; };
  const armCard = () => {
    stopCardTimer();
    if (!view.card || paused || !renderers) return;
    cardArmedAt = now();
    cardTimer = schedule(() => { cardTimer = null; dismiss(); }, cardLeft);
  };
  const armBatch = () => {
    if (batchTimer !== null || !renderers || holds || !batch.length) return;
    const replaceAt = view.card ? cardShownAt + CARD_MIN_MS : 0;
    batchTimer = schedule(flush, Math.max(0, batchDue - now(), replaceAt - now()));
  };

  function flush() {
    batchTimer = null;
    if (holds || !renderers) return;
    const fragments = batch;
    batch = [];
    const composed = composeMoment(fragments);
    if (!composed) return;
    const card = { id: ++sequence, ...composed, reducedMotion: Boolean(prefersReducedMotion()),
      text: [composed.title, ...composed.lines.map(row => row.text)].join(". ") };
    cardShownAt = now(); cardLeft = CARD_MS; paused = false;
    publish({ ...view, card });
    armCard();
  }

  function dismiss(id) {
    if (!view.card || (id !== undefined && view.card.id !== id)) return;
    stopCardTimer();
    paused = false;
    publish({ ...view, card: null });
    armBatch();
  }

  function removeStroke(id) {
    const timer = strokeTimers.get(id);
    if (timer !== undefined) cancel(timer);
    strokeTimers.delete(id);
    if (view.strokes.some(stroke => stroke.id === id)) publish({ ...view, strokes: view.strokes.filter(stroke => stroke.id !== id) });
  }

  function addStroke(fragment) {
    if (!renderers || holds || view.strokes.length >= MAX_STROKES) return;
    const time = now(), reducedMotion = Boolean(prefersReducedMotion());
    // Штрих к действию со своим чеком нужен, только пока он летит к счётчику. Неподвижный
    // штрих лёг бы поверх этого чека и повторил его.
    if (fragment.receipt && reducedMotion) return;
    if (!view.strokes.length || time - lastStrokeAt >= STROKE_GAP_MS) burst = [];
    lastStrokeAt = time;
    const stroke = { id: ++sequence, kind: fragment.kind, level: 1, title: fragment.stroke.text,
      lines: [{ icon: fragment.stroke.icon, text: fragment.stroke.text }], pose: null, sound: fragment.sound,
      target: reducedMotion ? null : fragment.stroke.target, order: STROKE_ORDER[fragment.stroke.target] ?? 3, slot: 0, delay: 0, reducedMotion };
    burst.push(stroke.id);
    // Штрихи одного действия выходят лесенкой: каждый на своей ступени и чуть позже прежнего.
    // Пачка приходит в одном тике, поэтому ступени можно раздать заново до первой отрисовки.
    const earlier = view.strokes.filter(item => !burst.includes(item.id));
    const steps = [...Array(MAX_STROKES).keys()].filter(step => !earlier.some(item => item.slot === step));
    const together = [...view.strokes.filter(item => burst.includes(item.id)), stroke].sort((a, b) => a.order - b.order)
      .map((item, index) => ({ ...item, slot: steps[index], delay: reducedMotion ? 0 : index * STROKE_GAP_MS }));
    publish({ ...view, strokes: [...earlier, ...together] });
    for (const item of together) {
      const timer = strokeTimers.get(item.id);
      if (timer !== undefined) cancel(timer);
      strokeTimers.set(item.id, schedule(() => removeStroke(item.id), (reducedMotion ? STROKE_STILL_MS : STROKE_MS) + item.delay));
    }
  }

  function emit(event) {
    const fragments = rewardFragments(event);
    if (!fragments.length) return;
    if (event.type === "reward" && event.source === "quest") {
      // Награду забрали: «ждёт в квестах дня» про этот квест уже неправда, и на экране,
      // и в карточке, которая ещё собирается.
      if (view.card?.quests.includes(event.id)) dismiss();
      batch = batch.filter(fragment => fragment.kind !== "quest-ready" || fragment.quest !== event.id);
      // Штрихи прошлого действия легли бы поверх чека, который квест показывает в панели.
      // Штрих предыдущей награды квеста уже летит к счётчику, его не обрываем.
      for (const stroke of view.strokes) if (stroke.kind !== "quest-claim") removeStroke(stroke.id);
    }
    if (event.type === "reward" && event.source && event.id !== undefined) {
      credits.set(`${event.source}:${event.id}`, { joules: event.joules, xp: event.xp });
      if (credits.size > MAX_CREDITS) credits.delete(credits.keys().next().value);
      // Строка результата читает начисление через подписку, даже если карточки не будет.
      listeners.forEach(listener => listener());
    }
    for (const fragment of fragments) {
      if (fragment.stroke) addStroke(fragment);
      // Строки первого уровня попадают в карточку, только если та выйдет в это же окно.
      if (fragment.level === 2 || ((fragment.credit || fragment.lines.length) && renderers)) {
        if (!batch.length) batchDue = now() + COALESCE_MS;
        batch.push(fragment);
      }
    }
    if (batch.length > MAX_BATCH) batch = batch.slice(-MAX_BATCH);
    armBatch();
  }

  return {
    emit,
    celebrate: (kind, payload = {}) => emit({ ...payload, type: kind }),
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    getView: () => view,
    creditFor: (source, id) => credits.get(`${source}:${id}`) ?? null,
    dismiss,
    pause() {
      if (!view.card || paused) return;
      paused = true;
      if (cardTimer !== null) cardLeft = Math.max(CARD_MIN_MS, cardLeft - (now() - cardArmedAt));
      stopCardTimer();
    },
    resume() {
      if (!paused) return;
      paused = false;
      armCard();
    },
    // Попытка ЦТ: всё копится и выходит одной карточкой после сдачи.
    hold() {
      holds += 1;
      if (batchTimer !== null) cancel(batchTimer);
      batchTimer = null;
      for (const id of [...strokeTimers.keys()]) removeStroke(id);
      dismiss();
      let released = false;
      return () => {
        if (released) return;
        released = true;
        holds -= 1;
        if (!holds && batch.length) batchDue = Math.max(batchDue, now() + RELEASE_SETTLE_MS);
        armBatch();
      };
    },
    // Таймеры идут только пока слой смонтирован; без него очередь ждёт.
    attach() {
      renderers += 1;
      if (renderers === 1) { armCard(); armBatch(); }
      let detached = false;
      return () => {
        if (detached) return;
        detached = true;
        renderers -= 1;
        if (renderers) return;
        if (batchTimer !== null) cancel(batchTimer);
        batchTimer = null;
        if (cardTimer !== null) cardLeft = Math.max(CARD_MIN_MS, cardLeft - (now() - cardArmedAt));
        stopCardTimer();
        for (const timer of strokeTimers.values()) cancel(timer);
        strokeTimers.clear();
        if (view.strokes.length) publish({ ...view, strokes: [] });
      };
    },
  };
}

const store = createRewardMoments();
let wired = false;
function wire() {
  if (wired) return;
  wired = true;
  onFx(store.emit);
}

// Для мест, где игра не шлёт события: покупка, предмет на полке, итог подборки.
export const celebrate = (kind, payload) => store.celebrate(kind, payload);
export const holdRewardMoments = () => store.hold();

// Единственный слой RewardMoments читает очередь этим хуком.
export function useRewardMoments() {
  wire();
  const current = useSyncExternalStore(store.subscribe, store.getView);
  useEffect(() => store.attach(), []);
  return { card: current.card, strokes: current.strokes, dismiss: store.dismiss, pause: store.pause, resume: store.resume };
}

export function useRewardHold(active = true) {
  useEffect(() => active ? store.hold() : undefined, [active]);
}

// Что начислено за конкретную задачу, урок или вариант в этой вкладке; null, если ничего.
export function useRewardCredit(source, id) {
  return useSyncExternalStore(store.subscribe, () => store.creditFor(source, id));
}
