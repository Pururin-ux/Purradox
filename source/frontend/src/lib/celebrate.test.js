import { CARD_MIN_MS, CARD_MS, COALESCE_MS, MAX_LINES, RELEASE_SETTLE_MS, STREAK_MILESTONES, STROKE_MS, STROKE_STILL_MS,
  composeMoment, createRewardMoments, rewardFragments } from "./celebrate";

// Ручные часы: таймеры очереди срабатывают только при advance().
function setup({ reduced = false, attach = true } = {}) {
  let time = 0, lastId = 0;
  const timers = new Map();
  const motion = { reduced };
  const store = createRewardMoments({
    now: () => time,
    schedule: (callback, delay) => { timers.set(++lastId, { callback, at: time + delay }); return lastId; },
    cancel: id => timers.delete(id),
    prefersReducedMotion: () => motion.reduced,
  });
  const advance = ms => {
    const end = time + ms;
    for (;;) {
      const next = [...timers.entries()].filter(([, timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      timers.delete(next[0]);
      time = next[1].at;
      next[1].callback();
    }
    time = end;
  };
  const detach = attach ? store.attach() : null;
  return { store, advance, timers, motion, detach, card: () => store.getView().card, strokes: () => store.getView().strokes,
    lines: () => store.getView().card.lines.map(row => row.text) };
}

const task = { type: "reward", joules: 25, xp: 20, label: "Задача решена", source: "task", id: "topic:t1" };
const questClaim = { type: "reward", joules: 30, xp: 15, label: "Квест выполнен", source: "quest", id: "model" };
const questReady = { type: "quest", id: "nohint", title: "Реши новую задачу без подсказки", reward: { joules: 40, xp: 20 } };
const levelUp = { type: "levelup", level: 3, title: "Экспериментатор", bonus: 50, capsules: 1 };
const streakDay = { type: "streak", streak: 4 };
const streakMilestone = { type: "streak", streak: 14 };

describe("coalescing", () => {
  test("events inside the window become one card; the strongest title wins", () => {
    const h = setup();
    h.store.emit(task);
    h.advance(200);
    h.store.emit(questReady);
    h.advance(300);
    h.store.emit(levelUp);
    expect(h.card()).toBeNull();
    expect(h.strokes().map(stroke => stroke.title)).toEqual(["+25 Дж"]);

    h.advance(COALESCE_MS - 500);
    const card = h.card();
    expect(card).toMatchObject({ level: 2, kind: "levelup", title: "Новый уровень", pose: "girl-win", sound: "level" });
    expect(h.lines()).toEqual([
      "Уровень 3: Экспериментатор",
      "+50 Дж и капсула за уровень",
      "+25 Дж и +20 XP за задачу",
      "+40 Дж и +20 XP ждут в квестах дня",
    ]);
    expect(card.text).toBe(["Новый уровень", ...h.lines()].join(". "));
  });

  test("joules and XP share a line only when the card is tight", () => {
    const roomy = setup();
    roomy.store.emit(questClaim);
    roomy.store.emit(levelUp);
    roomy.advance(COALESCE_MS);
    expect(roomy.lines()).toEqual(["Уровень 3: Экспериментатор", "+50 Дж и капсула за уровень", "+30 Дж на баланс", "+15 XP"]);
    expect(roomy.card().lines[2]).toEqual({ icon: "zap", text: "+30 Дж на баланс" });

    const tight = setup();
    tight.store.emit(questClaim);
    tight.store.emit(levelUp);
    tight.store.emit(streakDay);
    tight.advance(COALESCE_MS);
    expect(tight.card().lines.length).toBeLessThanOrEqual(MAX_LINES);
    expect(tight.lines()).toEqual(["Уровень 3: Экспериментатор", "+50 Дж и капсула за уровень", "+30 Дж и +15 XP за квест", "Серия: 4 дня"]);
  });

  test("a first-level event alone gives a stroke and no card", () => {
    const h = setup();
    h.store.emit(task);
    h.store.emit({ type: "quest-progress", id: "solve3", title: "Реши 3 новые задачи", progress: 1, target: 3 });
    expect(h.strokes().map(stroke => [stroke.kind, stroke.title, stroke.target, stroke.slot])).toEqual([
      ["task", "+25 Дж", "joules", 0], ["quest-progress", "Квест: 1 из 3", "quests", 1],
    ]);
    h.advance(COALESCE_MS * 3);
    expect(h.card()).toBeNull();
    expect(h.strokes()).toEqual([]);
    expect(h.timers.size).toBe(0);
  });

  test("two claims in one window add up instead of repeating lines", () => {
    const h = setup();
    h.store.emit(questClaim);
    h.advance(300);
    h.store.emit({ ...questClaim, joules: 60, xp: 30, id: "solve3" });
    h.store.emit(levelUp);
    h.advance(COALESCE_MS);
    expect(h.lines()).toEqual(["Уровень 3: Экспериментатор", "+50 Дж и капсула за уровень", "+90 Дж на баланс", "+45 XP"]);
  });

  test("only a second-level moment can give the card its title", () => {
    const h = setup();
    h.store.emit(questClaim);
    h.store.emit(streakMilestone);
    h.advance(COALESCE_MS);
    expect(h.card()).toMatchObject({ kind: "streak", title: "Серия растёт", pose: "cat-blink" });
    expect(h.lines()).toEqual(["Серия: 14 дней", "+30 Дж на баланс", "+15 XP"]);
  });
});

describe("moments that already have a receipt in place", () => {
  test("a claimed quest reward is a stroke to the joule counter, not a card", () => {
    const h = setup();
    h.store.emit(questClaim);
    expect(h.strokes()).toHaveLength(1);
    expect(h.strokes()[0]).toMatchObject({ kind: "quest-claim", level: 1, title: "+30 Дж", target: "joules" });
    expect(h.store.creditFor("quest", "model")).toEqual({ joules: 30, xp: 15 });
    h.advance(COALESCE_MS * 3);
    expect(h.card()).toBeNull();
    expect(h.timers.size).toBe(0);
  });

  test("claiming a quest removes the card that still says its reward is waiting", () => {
    const h = setup();
    h.store.emit(questReady);
    h.advance(COALESCE_MS);
    expect(h.card()).toMatchObject({ kind: "quest-ready", quests: ["nohint"] });
    h.advance(2000);
    h.store.emit({ ...questClaim, id: "solve3" });
    expect(h.card()).not.toBeNull();
    h.store.emit({ ...questClaim, id: "nohint" });
    expect(h.card()).toBeNull();
    expect(h.strokes().map(stroke => stroke.title)).toEqual(["+30 Дж", "+30 Дж"]);
  });

  test("a purchase is a stroke with the spent amount, not a card", () => {
    const h = setup();
    h.store.celebrate("purchase", { price: 120 });
    expect(h.strokes()).toHaveLength(1);
    expect(h.strokes()[0]).toMatchObject({ kind: "purchase", level: 1, title: "−120 Дж", target: "joules" });
    h.advance(COALESCE_MS * 3);
    expect(h.card()).toBeNull();
    expect(rewardFragments({ type: "purchase", price: 0 })).toEqual([]);
  });

  test("a quest claimed before its card came out leaves no card and no strokes over the receipt", () => {
    // Верный ответ закрыл квест; через 423 мс награду уже забрали в панели.
    const h = setup();
    h.store.emit(task);
    h.store.emit({ type: "quest-progress", id: "nohint", title: questReady.title, progress: 1, target: 3 });
    h.store.emit(streakDay);
    h.store.emit(questReady);
    expect(h.strokes()).toHaveLength(3);
    h.advance(423);
    h.store.emit({ ...questClaim, id: "nohint", joules: 40, xp: 20 });
    expect(h.strokes().map(stroke => [stroke.kind, stroke.title])).toEqual([["quest-claim", "+40 Дж"]]);
    h.advance(COALESCE_MS * 3);
    expect(h.card()).toBeNull();
  });

  test("a claim takes out only its own quest from the card being assembled", () => {
    const h = setup();
    h.store.emit(questReady);
    h.store.emit({ type: "quest", id: "solve3", title: "Реши 3 новые задачи", reward: { joules: 60, xp: 30 } });
    h.store.emit({ ...questClaim, id: "nohint" });
    h.advance(COALESCE_MS);
    expect(h.card()).toMatchObject({ kind: "quest-ready", quests: ["solve3"] });
    expect(h.lines().join(" ")).not.toMatch(/без подсказки/);
  });

  test("without motion a receipt action gets no stroke: it would sit on the receipt", () => {
    const h = setup({ reduced: true });
    h.store.emit(questClaim);
    h.store.celebrate("purchase", { price: 120 });
    expect(h.strokes()).toEqual([]);
    expect(h.store.creditFor("quest", "model")).toEqual({ joules: 30, xp: 15 });
    h.store.emit(task);
    expect(h.strokes().map(stroke => stroke.title)).toEqual(["+25 Дж"]);
  });
});

describe("level-up after an exam", () => {
  test("the level bonus stays on the card; lines that repeat the result page give way", () => {
    // Вариант 01, пять верных: 200 → 325 Дж = 75 за ЦТ + 50 за уровень.
    const h = setup();
    h.store.emit({ type: "reward", joules: 75, xp: 100, label: "ЦТ", source: "exam", id: "01" });
    h.store.emit({ type: "levelup", level: 2, title: "Лаборант", bonus: 50, capsules: 1 });
    h.store.emit({ type: "artifact", id: "balance-clock", name: "Балансирные часы" });
    h.store.emit({ type: "exam", id: "01", correct: 5, total: 30 });
    h.advance(COALESCE_MS);
    expect(h.card()).toMatchObject({ kind: "levelup", title: "Новый уровень" });
    expect(h.lines()).toEqual(["Уровень 2: Лаборант", "+50 Дж и капсула за уровень", "Верно 5 из 30", "+75 Дж и +100 XP за ЦТ"]);
  });
});

describe("streak", () => {
  test("an ordinary day is a stroke to the streak counter and never a card by itself", () => {
    for (const streak of [1, 2, 4, 5, 6, 8, 13, 15, 29, 31]) {
      expect(rewardFragments({ type: "streak", streak })[0]).toMatchObject({ level: 1, stroke: { icon: "streak", target: "streak" } });
    }
    const h = setup();
    h.store.emit({ type: "streak", streak: 1 });
    expect(h.strokes().map(stroke => [stroke.kind, stroke.title, stroke.target])).toEqual([["streak", "Серия: 1 день", "streak"]]);
    h.advance(COALESCE_MS * 3);
    expect(h.card()).toBeNull();
    h.store.emit({ type: "streak", streak: 22 });
    expect(h.strokes()[0].title).toBe("Серия: 22 дня");
  });

  test("milestones get a card of their own and no stroke", () => {
    expect(STREAK_MILESTONES).toEqual([3, 7, 14, 30]);
    for (const streak of STREAK_MILESTONES) {
      const fragment = rewardFragments({ type: "streak", streak })[0];
      expect(fragment).toMatchObject({ level: 2, sound: "chime" });
      expect(fragment.stroke).toBeUndefined();
    }
    const h = setup();
    h.store.emit(streakMilestone);
    expect(h.strokes()).toEqual([]);
    h.advance(COALESCE_MS);
    expect(h.card()).toMatchObject({ kind: "streak", title: "Серия растёт", sound: "chime" });
    expect(h.lines()).toEqual(["Серия: 14 дней"]);
  });

  test("an ordinary day keeps its line when another moment makes the card", () => {
    const h = setup();
    h.store.emit(streakDay);
    h.store.emit(questReady);
    expect(h.strokes().map(stroke => stroke.title)).toEqual(["Серия: 4 дня"]);
    h.advance(COALESCE_MS);
    expect(h.card()).toMatchObject({ kind: "quest-ready", title: "Квест выполнен", pose: "cat-gift" });
    expect(h.lines()).toEqual(["Реши новую задачу без подсказки", "+40 Дж и +20 XP ждут в квестах дня", "Серия: 4 дня"]);
  });

  test("the third day brings its capsule in the same card", () => {
    const h = setup();
    h.store.emit({ type: "streak", streak: 3 });
    h.store.emit({ type: "capsule", text: "Серия 3 дней — капсула в лавке", streak: 3 });
    h.advance(COALESCE_MS);
    expect(h.card()).toMatchObject({ kind: "capsule", title: "Капсула за серию", pose: "cat-offers-capsule" });
    expect(h.lines()).toEqual(["+1 капсула ждёт в магазине", "Серия: 3 дня"]);
  });
});

describe("rate limit", () => {
  test("a later moment replaces the card, but not before the minimum time on screen", () => {
    const h = setup();
    h.store.emit(questReady);
    h.advance(COALESCE_MS);
    const first = h.card().id;

    h.advance(100);
    h.store.emit(streakDay);
    h.store.emit(levelUp);
    h.advance(COALESCE_MS);
    expect(h.card().id).toBe(first);

    h.advance(CARD_MIN_MS - COALESCE_MS - 100);
    expect(h.card().id).not.toBe(first);
    expect(h.card()).toMatchObject({ kind: "levelup", title: "Новый уровень" });
    expect(h.lines()).toEqual(["Уровень 3: Экспериментатор", "+50 Дж и капсула за уровень", "Серия: 4 дня"]);
  });

  test("the credited amount leads a burst of strokes, whatever order the events came in", () => {
    const h = setup();
    h.store.emit(streakDay);
    h.store.emit({ type: "quest-progress", id: "solve3", title: "Реши 3 новые задачи", progress: 1, target: 3 });
    h.store.emit(task);
    expect(h.strokes().map(stroke => [stroke.title, stroke.target, stroke.slot, stroke.delay])).toEqual([
      ["+25 Дж", "joules", 0, 0], ["Квест: 1 из 3", "quests", 1, 140], ["Серия: 4 дня", "streak", 2, 280],
    ]);
    h.advance(STROKE_MS);
    expect(h.strokes().map(stroke => stroke.title)).toEqual(["Квест: 1 из 3", "Серия: 4 дня"]);
    h.advance(280);
    expect(h.strokes()).toEqual([]);
    expect(h.timers.size).toBe(0);
  });

  test("a burst of strokes is capped and staggered", () => {
    const h = setup();
    for (let i = 0; i < 6; i++) h.store.emit({ ...task, id: "topic:t" + i });
    expect(h.strokes().map(stroke => stroke.slot)).toEqual([0, 1, 2]);
    expect(h.strokes().map(stroke => stroke.delay)).toEqual([0, 140, 280]);
    h.advance(STROKE_MS + 280);
    expect(h.strokes()).toEqual([]);
  });

  test("the card leaves by itself; hover or focus pauses it; dismiss is immediate", () => {
    const h = setup();
    h.store.emit(streakMilestone);
    h.advance(COALESCE_MS);
    h.advance(CARD_MS - 500);
    h.store.pause();
    h.advance(60000);
    expect(h.card()).not.toBeNull();
    h.store.resume();
    h.advance(CARD_MIN_MS - 1);
    expect(h.card()).not.toBeNull();
    h.advance(1);
    expect(h.card()).toBeNull();

    h.store.emit(streakMilestone);
    h.advance(COALESCE_MS);
    h.store.dismiss(h.card().id + 100);
    expect(h.card()).not.toBeNull();
    h.store.dismiss(h.card().id);
    expect(h.card()).toBeNull();
    expect(h.timers.size).toBe(0);
  });
});

describe("exam attempt", () => {
  test("nothing is shown while the attempt runs; one card follows the submission", () => {
    const h = setup();
    h.store.emit(streakMilestone);
    h.advance(COALESCE_MS);
    const release = h.store.hold();
    expect(h.card()).toBeNull();

    h.store.emit({ type: "quest-progress", id: "ct5", title: "Заполни ответы", progress: 4, target: 5 });
    h.store.emit({ type: "quest", id: "ct5", title: "Заполни ответы на 5 разных заданий ЦТ", reward: { joules: 70, xp: 40 } });
    h.advance(3600000);
    h.store.emit(streakDay);
    h.store.emit({ type: "reward", joules: 180, xp: 240, label: "ЦТ завершено", source: "exam", id: "01" });
    h.store.emit({ type: "exam", id: "01", correct: 12, total: 30, rewarded: true });
    h.advance(60000);
    expect(h.card()).toBeNull();
    expect(h.strokes()).toEqual([]);
    expect(h.timers.size).toBe(0);

    release();
    release();
    h.advance(RELEASE_SETTLE_MS - 1);
    expect(h.card()).toBeNull();
    h.advance(1);
    expect(h.card()).toMatchObject({ kind: "exam", title: "Работа сдана", sound: "win" });
    // День серии засчитан при сдаче: его строка входит в карточку, а штрих во время попытки не показан.
    expect(h.lines()).toEqual(["Верно 12 из 30", "+180 Дж и +240 XP за ЦТ", "+70 Дж и +40 XP ждут в квестах дня", "Серия: 4 дня"]);
    expect(h.strokes()).toEqual([]);
  });

  test("an attempt with no correct answers is not celebrated", () => {
    expect(rewardFragments({ type: "exam", id: "01", correct: 0, total: 30 })).toEqual([]);
  });
});

describe("reduced motion", () => {
  test("the flag reaches every moment and strokes lose their travel", () => {
    const h = setup({ reduced: true });
    h.store.emit(task);
    h.store.emit(questReady);
    expect(h.strokes()[0]).toMatchObject({ reducedMotion: true, target: null, delay: 0 });
    h.advance(COALESCE_MS);
    expect(h.card().reducedMotion).toBe(true);
    expect(h.strokes()).toHaveLength(1);
    h.advance(STROKE_STILL_MS - COALESCE_MS);
    expect(h.strokes()).toEqual([]);

    h.motion.reduced = false;
    h.advance(CARD_MS);
    h.store.emit(task);
    h.store.emit(questReady);
    expect(h.strokes()[0]).toMatchObject({ reducedMotion: false, target: "joules" });
    h.advance(COALESCE_MS);
    expect(h.card().reducedMotion).toBe(false);
  });
});

describe("layer lifetime and credits", () => {
  test("timers run only while the layer is mounted; the queue waits for it", () => {
    const h = setup({ attach: false });
    h.store.emit(task);
    h.store.emit(streakMilestone);
    expect(h.timers.size).toBe(0);
    expect(h.strokes()).toEqual([]);

    const detach = h.store.attach();
    h.advance(COALESCE_MS);
    expect(h.card()).toMatchObject({ kind: "streak", title: "Серия растёт" });
    expect(h.lines()).toEqual(["Серия: 14 дней"]);
    detach();
    expect(h.timers.size).toBe(0);
    h.advance(CARD_MS * 2);
    expect(h.card()).not.toBeNull();
    h.store.attach();
    h.advance(CARD_MS);
    expect(h.card()).toBeNull();
  });

  test("a credit is remembered per source for the result block and notifies subscribers", () => {
    const h = setup();
    const seen = jest.fn();
    h.store.subscribe(seen);
    expect(h.store.creditFor("task", "topic:t1")).toBeNull();
    h.store.emit(task);
    expect(h.store.creditFor("task", "topic:t1")).toEqual({ joules: 25, xp: 20 });
    expect(seen).toHaveBeenCalled();
    const first = h.store.creditFor("task", "topic:t1");
    h.store.emit(task);
    expect(h.store.creditFor("task", "topic:t1")).not.toBe(first);
  });

  test("celebrate() covers moments without a game event", () => {
    const h = setup();
    h.store.celebrate("shelf", { name: "Камертон" });
    expect(h.strokes()[0]).toMatchObject({ kind: "shelf", title: "На полке", target: null });
    h.store.celebrate("set", { right: 6, total: 6 });
    h.advance(COALESCE_MS);
    expect(h.card()).toMatchObject({ kind: "set", title: "Вся подборка решена", pose: "girl-win" });
    expect(composeMoment(rewardFragments({ type: "set", right: 4, total: 6 }))).toMatchObject({ title: "Подборка позади", lines: [{ icon: "check", text: "Верно 4 из 6" }] });
    expect(rewardFragments({ type: "set", right: 0, total: 6 })).toEqual([]);
    expect(rewardFragments({ type: "unknown" })).toEqual([]);
  });
});
