import { useEffect } from "react";
import { matchPath, Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import VariantA from "@/variants/a/VariantA";
import DashboardA from "@/variants/a/DashboardA";
import { ShellA } from "@/variants/a/ShellA";
import { prefetchStudyPage, useCatalog } from "@/lib/hooks";
import { syncCourseCatalog, useProfileGeneration } from "@/lib/game";
import { LINKS } from "@/lib/nav";
import { preloadFormulaMarkup } from "@/components/shared/Tex";
import { deferredRoute } from "./deferredRoute";
import ProfileOverlay from "./ProfileOverlay";

const LessonA = deferredRoute(() => {
  preloadFormulaMarkup();
  return import("@/variants/a/LessonA");
});
const TrainerA = deferredRoute(() => import("@/variants/a/TrainerA"));
const ReviewA = deferredRoute(() => import("@/variants/a/ReviewA"));
const CourseCatalog = deferredRoute(() => import("@/variants/a/CourseCatalog"));
const CtA = deferredRoute(() => import("@/variants/a/CtA"));
const CtLobby = deferredRoute(() => import("@/variants/a/CtLobby"));
const ShopA = deferredRoute(() => import("@/variants/a/ShopA"));
const StyleLab = process.env.NODE_ENV === "development" ? deferredRoute(() => import("@/style-lab/CuteTrainer")) : null;
const FigureGallery = process.env.NODE_ENV === "development" ? deferredRoute(() => import("@/style-lab/FigureGallery")) : null;

// API хранит id варианта двумя цифрами: /1 канонизируем в /01.
function CtVariantRoute() {
  const { variantId } = useParams();
  if (/^[0-9]$/.test(variantId)) return <Navigate to={`/ct/variant/${variantId.padStart(2, "0")}`} replace />;
  return <CtA />;
}

// Для прямого входа заранее загружаем тот же экран, который откроет роутер.
// У переадресации загружается экран назначения.
function page(path, Screen, props) {
  return { path, element: <Screen {...props} />, load: Screen.load };
}

const routes = [
  page("/", DashboardA),
  page("/profile", ShellA, { bare: true, profileOpen: true }),
  { path: "/collection", element: <Navigate to={LINKS.collection} replace />, load: ShopA.load },
  page(LINKS.textbook, CourseCatalog),
  page(LINKS.practice, CourseCatalog, { practice: true }),
  { path: "/story/*", element: <Navigate to={LINKS.trainer} replace />, load: TrainerA.load },
  page("/lesson/:slug", LessonA),
  page("/trainer/:slug", TrainerA),
  page(LINKS.review, ReviewA),
  page(LINKS.shop, ShopA),
  page(LINKS.ct, CtLobby),
  page("/ct/demo", CtA),
  { path: "/ct/variant/:variantId", element: <CtVariantRoute />, load: CtA.load },
  ...(process.env.NODE_ENV === "development" ? [
    page("/style-lab", StyleLab),
    page("/figure-gallery", FigureGallery),
  ] : []),
  { path: "*", element: <Navigate to="/" replace /> },
];

export function prepareInitialRoute(pathname) {
  return routes.find(route => matchPath(route.path, pathname))?.load?.();
}

function CourseProgressSync({ generation }) {
  const { data: catalog } = useCatalog();
  useEffect(() => {
    if (!catalog) return;
    syncCourseCatalog({
      lessonSlugs: catalog.lessons.map(row => row.slug),
      taskIds: catalog.lessons.flatMap(row => row.taskIds),
    });
  }, [catalog, generation]);
  return null;
}

export default function AppRoutes() {
  const location = useLocation();
  const profileGeneration = useProfileGeneration();
  const client = useQueryClient();
  // При открытии профиля из шапки страница под ним остаётся смонтированной.
  const background = location.pathname === "/profile" ? location.state?.backgroundLocation : null;
  const current = background || location;
  const { pathname } = current;
  const routeKey = !background && pathname === "/profile" ? "profile" : profileGeneration ?? "local";
  const study = pathname === "/" || /^\/(trainer|lesson|review|ct|shop|learn|practice|profile)(\/|$)/.test(pathname);
  useEffect(() => { prefetchStudyPage(client, pathname); }, [client, pathname]);

  return (
    <ProfileOverlay routedOpen={Boolean(background)}>
      <VariantA study={study} ct={pathname.startsWith("/ct")}>
        <CourseProgressSync generation={profileGeneration} />
        <Routes location={current} key={routeKey}>
          {routes.map(({ path, element }) => <Route key={path} path={path} element={element} />)}
        </Routes>
      </VariantA>
    </ProfileOverlay>
  );
}
