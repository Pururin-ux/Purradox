import { Link } from "react-router-dom";
import { ArrowDown, ArrowLeft, BookOpen, ChevronDown, Clock3, List } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Rich } from "@/components/shared/Tex";
import { LINKS } from "@/lib/nav";
import { Logo } from "./ShellA";
import { LessonArtwork } from "./LessonArt";
import "./lesson-edition.css";

function findSection(id) {
  const section = document.getElementById(id);
  if (!section) return;
  section.focus({ preventScroll: true });
  section.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
}

export function EditionOpening({ editorial, lesson, previousTopic, courseLinkState, children }) {
  return <section className="edition-opening">
    <h2 className="edition-title" id="lesson-step-title">{editorial.title}</h2>
    {(lesson.opening ?? [lesson.description]).map(text =>
      <p className="edition-lead" key={text}><Rich text={text} /></p>)}
    {lesson.recallPrev && <Collapsible className="edition-reminder">
      <CollapsibleTrigger asChild>
        <Button type="button" variant="ghost">Вспомнить пройденное<ChevronDown aria-hidden="true" /></Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <p className="edition-recall" data-testid="lesson-recall"><Rich text={lesson.recallPrev} /></p>
      </CollapsibleContent>
    </Collapsible>}
    {editorial.cover && editorial.art && editorial.figure?.observation !== editorial.art && <LessonArtwork art={editorial.art} className="edition-observation-art" sizes="(max-width: 760px) 94vw, 660px" loading="lazy" />}
    {children}
    {previousTopic && <Link className="edition-previous" to={"/lesson/" + previousTopic.slug} state={courseLinkState}
      aria-label={`Предыдущая тема «${previousTopic.title}»`} data-testid="lesson-previous-topic"><ArrowLeft />К предыдущей теме</Link>}
  </section>;
}

export function LessonEdition({ data, editorial, index, total, returnTo, backAction, contents, notice, children }) {
  const intro = index === 0;
  const cover = editorial.cover;
  return <div className="edition">
    <div className="edition-inner">
      <header className="edition-nav">
        <Logo />
        <div className="edition-nav-end">
          {backAction || <Button asChild variant="ghost" className="edition-nav-link">
            <Link to={returnTo} data-testid="lesson-close-btn"><BookOpen aria-hidden="true" />{returnTo?.pathname === LINKS.practice ? "Задачи" : "Учебник"}</Link>
          </Button>}
          {contents && <Button type="button" variant="ghost" className="edition-nav-link" onClick={() => findSection("edition-index")}><List />Содержание</Button>}
        </div>
      </header>
      {intro ? <section className={cover ? "edition-jacket" : "edition-spread"} aria-labelledby="edition-title">
        {cover ? <img className="edition-cover-image" src={cover.src} srcSet={cover.compact + " 800w, " + cover.src + " 1600w"}
          sizes="(max-width: 1200px) 100vw, 1200px" width="1600" height="800" alt="" /> :
          editorial.art && <LessonArtwork art={editorial.art} className="edition-spread-art" sizes="(max-width: 760px) 94vw, 660px" />}
        <div className="edition-cover-type">
          <p className="edition-series">{data.chapter}<span aria-hidden="true">/</span>Урок {data.order}</p>
          <h1 id="edition-title">{cover?.title ?? data.title}</h1>
          {cover && <p className="edition-subtitle">{cover.subtitle}</p>}
          <p className="edition-facts"><span>{data.grade} класс</span><span><Clock3 />{data.minutes} мин</span></p>
          <Button type="button" className="edition-start" onClick={() => findSection("edition-reading")}>
            Читать урок<ArrowDown />
          </Button>
        </div>
      </section> : <header className="edition-running-head">
        <p>{data.chapter}<span aria-hidden="true"> / </span>Урок {data.order}</p>
        <h1>{data.title}</h1>
      </header>}
      {notice}
      <div className="edition-layout">
        <div id="edition-reading" className="edition-reading lesson-page" data-editorial tabIndex={-1}>{children}</div>
        {contents && <aside className="edition-index" id="edition-index" tabIndex={-1} aria-labelledby="edition-index-title">
          <div className="edition-index-title"><h2 id="edition-index-title">В этом уроке</h2><span data-testid="lesson-card-counter">{index+1}/{total}</span></div>
          <Progress className="edition-progress" value={(index+1)/total*100} aria-label="Позиция в уроке"
            aria-valuetext={`Карточка ${index+1} из ${total}`} data-testid="lesson-progress" />
          {contents}
        </aside>}
      </div>
    </div>
  </div>;
}
