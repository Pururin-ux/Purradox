// Галерея фигур для просмотра глазами. Только для разработки: маршрут /figure-gallery
// подключён в app/AppRoutes.jsx под условием NODE_ENV === "development".
//   ?set=ct|trainer|lessons — семейство фигур (по умолчанию ct)
//   ?only=<ключ>            — одна фигура: имя из figureMeta или kind фигуры урока/тренажёра
import { lazy, Suspense } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api, submitCt, submitVariant, useCatalog, useLesson, useTrainerTasks } from "@/lib/hooks";
import { lessonEditorial } from "@/lib/lessonEditorial";
import { Button } from "@/components/ui/button";
import { preloadFormulaMarkup } from "@/components/shared/Tex";
import { figureMeta } from "@/variants/a/ct-figure-meta";
import { lessonFigurePlacements, trainerFigurePlacements } from "@/variants/a/figurePlacements";
import "@/variants/a/lesson.css";
import "./figure-gallery.css";

const CtReviewFigure = lazy(() => import("@/variants/a/CtReviewFigures").then(module => ({ default: module.CtReviewFigure })));
const LessonFigure = lazy(() => import("@/variants/a/LessonFigures").then(module => ({ default: module.LessonFigure })));
const TrainerFigure = lazy(() => import("@/variants/a/TrainerFigures").then(module => ({ default: module.TrainerFigure })));

const sets = {
  ct: { title: "Разбор ЦТ", desktop: 365 },
  trainer: { title: "Тренажёр", desktop: 410 },
  lessons: { title: "Уроки", desktop: 675 },
};
const phone = 342;

function Tile({ name, where, desktop, children }) {
  return <section className="fg-tile" data-figure-key={name}>
    <header><code className="fg-key">{name}</code><span className="fg-where">{where}</span></header>
    <div className="fg-frames">
      {[["phone", "Телефон", phone], ["desktop", "Компьютер", desktop]].map(([id, label, width]) =>
        <div key={id} className="fg-frame" data-frame={id} style={{ "--frame": `${width}px` }}>
          <p>{label} · {width} px</p>
          <Suspense fallback={<p role="status">Фигура загружается…</p>}>{children}</Suspense>
        </div>)}
    </div>
  </section>;
}

// The review guides name the figure of a task. They arrive only with a checked form, so the
// gallery checks every form with no answers given. The server keeps nothing of such a check.
function useCtUsage() {
  return useQuery({ queryKey: ["figure-gallery", "ct-usage"], staleTime: Infinity, queryFn: async () => {
    const usage = {};
    const note = (form, review) => review.forEach(({ code, id, guide }) => {
      if (guide?.figure) (usage[guide.figure] ??= []).push(`${form}, ${code ?? id}: «${guide.title}»`);
    });
    note("демо", (await submitCt({}, 0)).review);
    const { variants } = (await api.get("/ct/variants")).data;
    for (const { variantId } of variants) note(`вариант ${variantId}`, (await submitVariant(variantId)({}, 0)).review);
    return usage;
  } });
}

function CtSet({ only }) {
  const usage = useCtUsage();
  const names = Object.keys(figureMeta).filter(name => !only || name === only);
  if (!names.length) return <p role="alert">В figureMeta нет фигуры «{only}».</p>;
  return <div className="fg-group">
    {names.map(name => {
      const { caption, tone } = figureMeta[name];
      const where = usage.isPending ? "ищу задания…" : usage.isError ? "задания не загрузились"
        : usage.data[name]?.join("; ") ?? "ни одно задание не называет эту фигуру";
      return <Tile key={name} name={name} where={where} desktop={sets.ct.desktop}>
        <CtReviewFigure name={name} caption={caption} tone={tone} />
      </Tile>;
    })}
  </div>;
}

function LessonGroup({ slug, title, only }) {
  const { data, isError } = useLesson(slug);
  if (isError) return <p role="alert">{slug}: урок не загрузился</p>;
  if (!data) return null;
  const placements = lessonFigurePlacements(slug, { blocks: data.blocks, quiz: data.quiz, editorial: lessonEditorial[slug] })
    .filter(placement => typeof placement.kind === "string" && (!only || placement.kind === only));
  if (!placements.length) return null;
  return <div className="fg-group">
    <h2>{title} <small>{slug}</small></h2>
    {placements.map((placement, index) => <Tile key={index} name={placement.kind} where={`${slug} / ${placement.where}`} desktop={sets.lessons.desktop}>
      <LessonFigure figure={placement.figure} />
    </Tile>)}
  </div>;
}

function TrainerGroup({ slug, title, only }) {
  const { data, isError } = useTrainerTasks(slug);
  if (isError) return <p role="alert">{slug}: задачи не загрузились</p>;
  if (!data) return null;
  const placements = trainerFigurePlacements(slug, data.tasks).placements.filter(placement => !only || placement.kind === only);
  if (!placements.length) return null;
  return <div className="fg-group">
    <h2>{title} <small>{slug}</small></h2>
    {placements.map((placement, index) => <Tile key={index} name={placement.kind} where={`${slug} / ${placement.where}`} desktop={sets.trainer.desktop}>
      <div className="trainer-graphic"><TrainerFigure task={placement.task} {...placement.props} /></div>
    </Tile>)}
  </div>;
}

function CourseSet({ Group, only }) {
  const { data, isError } = useCatalog();
  if (isError) return <p role="alert">Каталог не загрузился.</p>;
  if (!data) return <p role="status">Каталог загружается…</p>;
  return data.lessons.map(row => <Group key={row.slug} slug={row.slug} title={row.title} only={only} />);
}

export default function FigureGallery() {
  const [params] = useSearchParams();
  const set = Object.hasOwn(sets, params.get("set")) ? params.get("set") : "ct";
  const only = params.get("only");
  // Captions of lesson figures carry TeX.
  if (set !== "ct") preloadFormulaMarkup();
  return <div className="va va-study figure-gallery">
    <main id="main-content">
      <div className="fg-head">
        <h1>Фигуры: {sets[set].title}{only && <> · <code>{only}</code></>}</h1>
        <nav className="fg-sets" aria-label="Семейство фигур">
          {Object.entries(sets).map(([id, { title }]) => <Button key={id} asChild variant={id === set ? "default" : "secondary"} size="sm">
            <Link to={`/figure-gallery?set=${id}`} aria-current={id === set ? "page" : undefined}>{title}</Link>
          </Button>)}
        </nav>
        <p>Каждая фигура показана на ширине колонки телефона и компьютера. Правила, которые зависят от ширины окна, срабатывают по окну: телефонный вид сверяй в узком окне.</p>
      </div>
      {set === "ct" && <CtSet only={only} />}
      {set === "lessons" && <CourseSet Group={LessonGroup} only={only} />}
      {set === "trainer" && <CourseSet Group={TrainerGroup} only={only} />}
    </main>
  </div>;
}
