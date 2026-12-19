import { BookOpen, Gem, RotateCcw, Store, Target, Timer } from "lucide-react";
import { LINKS, practiceReturn } from "@/lib/nav";

export const NAV = [
  { to: LINKS.textbook, label: "Учебник", mobileLabel: "Уроки", icon: BookOpen, id: "textbook", mobile: true },
  { to: LINKS.practice, label: "Тренажёр", mobileLabel: "Задачи", icon: Target, id: "trainer", mobile: true },
  { to: LINKS.review, label: "Повторение", mobileLabel: "Повтор", icon: RotateCcw, id: "review", mobile: true },
  { to: LINKS.shop, label: "Магазин", icon: Store, id: "shop", mobile: true },
  { to: LINKS.collection, label: "Коллекция", mobileLabel: "Полка", icon: Gem, id: "collection", mobile: true },
  { to: LINKS.ct, label: "ЦТ", icon: Timer, id: "ct-demo", mobile: true },
];

// На обеих панелях у страницы один активный пункт. У магазина и полки общий путь.
export function currentDestination({ pathname, search }) {
  if (pathname.startsWith("/lesson/")) return "textbook";
  if (pathname.startsWith("/trainer/")) return "trainer";
  if (pathname.startsWith("/ct/")) return "ct-demo";
  if (pathname === LINKS.shop && new URLSearchParams(search).get("tab") === "collection") return "collection";
  return NAV.find(item => item.to === pathname)?.id;
}

export function navTo(item, location) {
  return item.id === "trainer" && location.pathname.startsWith("/trainer/") ? practiceReturn(location) : item.to;
}
