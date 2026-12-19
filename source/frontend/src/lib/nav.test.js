import { practiceTopicOf, savedPracticeTopic, sharesPracticeRule, sharesPracticeTopic } from "./nav";

const task = (id, fields) => ({ id: "lesson:" + id, ...fields });

describe("practice kinship", () => {
  test("tasks without a practice topic are grouped by their theory card", () => {
    const first = task("t1", { lessonBlock: "density" });
    expect(practiceTopicOf(first)).toBe("density");
    expect(sharesPracticeTopic(first, task("t5", { lessonBlock: "density" }))).toBe(true);
    expect(sharesPracticeTopic(first, task("t3", { lessonBlock: "third" }))).toBe(false);
  });

  test("an explicit practice topic joins tasks that open different theory cards", () => {
    const net = task("t2", { lessonBlock: "net", practiceTopic: "second" });
    const coupled = task("t6", { lessonBlock: "coupled", practiceTopic: "second" });
    expect(practiceTopicOf(net)).toBe("second");
    expect(sharesPracticeTopic(net, coupled)).toBe(true);
    // A sibling that still opens the card the topic is named after needs no field of its own.
    expect(sharesPracticeTopic(net, task("t4", { lessonBlock: "second" }))).toBe(true);
    expect(sharesPracticeTopic(task("t4", { lessonBlock: "second" }), coupled)).toBe(true);
  });

  test("an explicit practice topic separates tasks that open the same theory card", () => {
    const speed = task("t2", { lessonBlock: "centripetal", practiceTopic: "speed" });
    const acceleration = task("t3", { lessonBlock: "centripetal", practiceTopic: "acceleration" });
    expect(sharesPracticeTopic(speed, acceleration)).toBe(false);
    expect(sharesPracticeTopic(speed, task("t6", { lessonBlock: "centripetal" }))).toBe(false);
  });

  test("a task is not its own sibling, and a task without any key has none", () => {
    const one = task("t1", { lessonBlock: "density", practiceTopic: "density" });
    expect(sharesPracticeTopic(one, one)).toBe(false);
    expect(sharesPracticeTopic(one, { ...one })).toBe(false);
    expect(sharesPracticeTopic(task("t1"), task("t2"))).toBe(false);
    expect(sharesPracticeTopic(one, undefined)).toBe(false);
    expect(sharesPracticeTopic(undefined, one)).toBe(false);
  });

  test("an equivalent check needs the same topic and the same practice group", () => {
    const origin = task("t1", { lessonBlock: "period", practiceTopic: "oscillation", practiceGroup: "lc-find-period" });
    expect(sharesPracticeRule(origin, task("t7", { lessonBlock: "energy", practiceTopic: "oscillation", practiceGroup: "lc-find-period" }))).toBe(true);
    expect(sharesPracticeRule(origin, task("t5", { lessonBlock: "period", practiceTopic: "oscillation", practiceGroup: "lc-period-scaling" }))).toBe(false);
    expect(sharesPracticeRule(origin, task("t3", { lessonBlock: "period", practiceTopic: "ac", practiceGroup: "lc-find-period" }))).toBe(false);
  });

  test("a saved stamp keeps the topic under its first field name", () => {
    const old = { checkedAt: 1, attemptId: "a", lessonBlock: "second", method: "wrong" };
    expect(savedPracticeTopic(old)).toBe("second");
    expect(savedPracticeTopic(old)).toBe(practiceTopicOf(task("t2", { lessonBlock: "net", practiceTopic: "second" })));
    expect(savedPracticeTopic({ checkedAt: 1, attemptId: "a" })).toBeUndefined();
    expect(savedPracticeTopic(undefined)).toBeUndefined();
  });
});
