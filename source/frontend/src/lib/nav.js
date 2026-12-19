import { LESSON_SLUG } from "@/lib/hooks";

export const LINKS = {
  textbook: "/learn",
  practice: "/practice",
  lesson: `/lesson/${LESSON_SLUG}`,
  trainer: `/trainer/${LESSON_SLUG}`,
  review: "/review",
  shop: "/shop",
  capsules: "/shop#capsules",
  collection: "/shop?tab=collection",
  ct: "/ct",
};

export const collectionItem = id => LINKS.collection + "&" + new URLSearchParams({ item:id });

export function practiceReturn({ state }) {
  const catalog = state?.catalog;
  if (catalog?.pathname !== LINKS.practice) return LINKS.practice;
  const search = typeof catalog.search === "string" && catalog.search.startsWith("?") ? catalog.search : "";
  const hash = typeof catalog.hash === "string" && catalog.hash.startsWith("#course-") ? catalog.hash : "";
  return search || hash ? { pathname: LINKS.practice, search, hash } : LINKS.practice;
}

export function reviewReturn(id) {
  return id ? `${LINKS.review}#review-task-${encodeURIComponent(id)}` : LINKS.review;
}

// A task answers two separate questions. `lessonBlock` is the theory card to open.
// `practiceTopic` says which tasks train the same thing; a task without one is
// grouped by its card, as before the two were told apart.
export const practiceTopicOf = task => task?.practiceTopic || task?.lessonBlock || undefined;

// Check stamps in saved progress keep the practice topic of the answered task in a
// field named `lessonBlock` (see saveLearningResult). It is a kinship key from the day
// of the answer and may no longer be a card id: compare it, never link to theory with it.
export const savedPracticeTopic = mark => mark?.lessonBlock || undefined;

export function sharesPracticeTopic(task, other) {
  const topic = practiceTopicOf(task);
  return Boolean(topic && topic === practiceTopicOf(other) && task.id !== other.id);
}

export function sharesPracticeRule(task, other) {
  return sharesPracticeTopic(task, other) && Boolean(task.practiceGroup && task.practiceGroup === other.practiceGroup);
}

export const TG_PLACEHOLDER = "[ссылка на ТГК]";
