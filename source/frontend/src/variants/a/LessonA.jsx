import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { motion, useDragControls, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, FlaskConical, List, ListChecks, LockKeyhole, PencilLine, X } from "lucide-react";
import { ShellA, LoadingA, Logo } from "./ShellA";
import { CARDS, LessonFigure, OpticalPractice, QuizExplanation } from "./cardsA";
import { checkLesson, useCatalog, useLesson } from "@/lib/hooks";
import { LINKS, reviewReturn } from "@/lib/nav";
import { ARTIFACT_LESSONS } from "@/lib/artifacts";
import { afterPaint } from "@/lib/afterPaint";
import { useSfx } from "@/lib/sound";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { learningDraftKey, useLearningDraft } from "@/lib/learningDraft";
import { DraftResume, DraftSaveNotice } from "./DraftPanels";
import { AnswerA } from "./AnswerA";
import { QuizReaction } from "./QuizReaction";
import { Rich } from "@/components/shared/Tex";
import { learningResultStatus, useGame, useProfileGeneration } from "@/lib/game";
import { canonicalQuizId } from "@/lib/progressIds";
import { lessonEditorial } from "@/lib/lessonEditorial";
import { lessonTransitions } from "@/lib/lessonTransitions";
import { EditionOpening, LessonEdition } from "./LessonEdition";
import "./lesson.css";
import "./heating-study.css";

const shortTitles = {
  hook:"Электричка трогается", idea:"Что такое ускорение", direction:"Разгон и торможение",
  model:"Движение и график", formulas:"Формулы", graph:"График скорости",
  ex1:"Сколько проехала электричка", ex2:"Тормозной путь", check:"Проверить себя", finish:"Итог урока",
};
const cardTitle = (item,slug) => (slug === "ravnouskorennoe-dvizhenie" ? shortTitles[item.id] : null) || item.title || (item.kind === "check" ? "Проверить себя" : "Итог урока");
const V = {
  enter:d => ({x:d*18,opacity:0.86}), center:{x:0,opacity:1},
};

function NotFound() {
  return <div className="lesson-empty"><BookOpen aria-hidden="true" />
    <h1>Этой темы пока нет</h1><p>Можно перейти к доступным задачам.</p>
    <Button asChild className="study-next"><Link to={LINKS.trainer}>К тренажёру <ArrowRight aria-hidden="true" /></Link></Button>
  </div>;
}

function LessonOriginBack({ artifact, trainerCode }) {
  const navigate = useNavigate();
  return <Button type="button" variant="ghost" className="lesson-close lesson-origin-back whitespace-normal text-left"
    data-artifact-return={artifact || undefined} data-testid="lesson-close-btn" onClick={() => navigate(-1)}>
    <ArrowLeft aria-hidden="true" /><span>{trainerCode ? `К разбору ${trainerCode}` : artifact ? "К предмету" : "К вопросу"}</span>
  </Button>;
}

export default function LessonA() {
  const {slug} = useParams();
  const [params] = useSearchParams();
  const blockId = params.get("block");
  const { state } = useLocation();
  const artifactId = typeof state?.artifactLesson === "string" && ARTIFACT_LESSONS[state.artifactLesson]?.slug === slug
    ? state.artifactLesson : undefined;
  const fromQuiz = state?.quizConsultation === slug;
  const consultation = state?.trainerConsultation;
  const trainerCode = blockId && consultation?.slug === slug && consultation.block === blockId
    && typeof consultation.code === "string" ? consultation.code : undefined;
  const backAction = (artifactId || fromQuiz || trainerCode) && <LessonOriginBack artifact={Boolean(artifactId)} trainerCode={trainerCode} />;
  const catalog = state?.catalog;
  const returnTo = [LINKS.textbook, LINKS.practice].includes(catalog?.pathname) ? catalog : LINKS.textbook;
  const {data,isError,error,isFetching,refetch} = useLesson(slug);
  if (!data && isError) return <ShellA>
    {backAction}
    {error?.response?.status === 404 ? <NotFound /> :
      <Alert className="lesson-empty" data-testid="lesson-load-error" aria-busy={isFetching}>
        <AlertTitle role="heading" aria-level={1}>Урок не загрузился</AlertTitle>
        <AlertDescription>Попробуй загрузить его ещё раз.</AlertDescription>
        <Button className="study-next" disabled={isFetching} onClick={() => refetch()} data-testid="lesson-load-retry">
          {isFetching ? "Загружаем…" : "Повторить загрузку"}
        </Button>
      </Alert>}
  </ShellA>;
  if (!data) return <ShellA bare><LoadingA /></ShellA>;
  const block = blockId && data.blocks.find(item => item.id === blockId && item.kind !== "check");
  const practiceCard = lessonEditorial[slug]?.practiceCard;
  if (practiceCard && params.get("mode") === "practice" && (block?.id === practiceCard || block?.id === "rays")) {
    return <ShellA bare><div className="lesson-optics-focus">
      <header className="lesson-topbar"><Logo /><Link className="ray-return" to={"/lesson/"+slug+"?block="+practiceCard} state={state}>
        <ArrowLeft size={16} aria-hidden="true" />К объяснению</Link></header>
      <OpticalPractice slug={slug} focused />
    </div></ShellA>;
  }
  if (block) return <Explanation key={slug + ":" + block.id} lesson={data} block={block} origin={state?.reviewOrigin}
    backAction={(artifactId || trainerCode) && backAction} trainerConsultation={trainerCode ? consultation : undefined} />;
  if (params.has("question")) {
    const item = data.quiz.find(question => question.id === canonicalQuizId(params.get("question")));
    return <QuizRetry key={learningDraftKey("lesson",slug,data) + ":" + item?.id} data={data} item={item} />;
  }
  return <LessonContent key={learningDraftKey("lesson",slug,data)} data={data} slug={slug} returnTo={returnTo}
    artifactId={artifactId} fromQuiz={fromQuiz} backAction={backAction} />;
}

function Explanation({ lesson, block, origin, backAction, trainerConsultation }) {
  const Content = CARDS[block.kind];
  const heatingStudy = block.figure?.kind === "heating-comparison";
  const taskId = trainerConsultation?.taskId;
  const preview = block.consultations && taskId && Object.hasOwn(block.consultations, taskId)
    ? block.consultations[taskId] : undefined;
  const reading = preview ? {
    ...block,
    title: preview.title,
    paragraphs: [preview.lead, ...block.paragraphs.slice(1)],
    figure: { ...block.figure, study: { ...block.figure.study, ...preview.study } },
  } : block;
  const returnTo = typeof origin === "string" && /^\/ct\/(?:demo|variant\/[0-9]+)\?/.test(origin) ? origin : null;
  const editorial = lessonEditorial[lesson.slug];
  if (editorial && !heatingStudy && !preview) {
    const close = backAction || <Button asChild variant="ghost" className="edition-nav-link">
      <Link to={returnTo || ("/lesson/" + lesson.slug)}><ArrowLeft aria-hidden="true" />{returnTo ? "К разбору задания" : "К уроку"}</Link>
    </Button>;
    return <ShellA bare>
      <LessonEdition data={lesson} editorial={editorial} backAction={close}>
        <article className="lesson-stage lesson-explanation" data-testid={"lesson-card-" + block.id} data-trainer-consultation={Boolean(trainerConsultation) || undefined}>
          <Card className="edition-paper" data-kind={block.kind}><Content block={reading} lesson={lesson} /></Card>
        </article>
      </LessonEdition>
    </ShellA>;
  }
  return <ShellA bare mainClassName={heatingStudy ? "lesson-sheet-shell" : undefined}>
    <div className="lesson-page lesson-explanation" data-heating-study={heatingStudy || undefined}
      data-trainer-consultation={Boolean(trainerConsultation) || undefined}>
    <header className="lesson-topbar"><Logo />{backAction || <Button asChild variant="secondary">
      <Link to={returnTo || ("/lesson/" + lesson.slug)}><ArrowLeft aria-hidden="true" />{returnTo ? "К разбору задания" : "К уроку"}</Link>
    </Button>}</header>
    {!preview && <div className="lesson-heading"><h1>{lesson.title}</h1></div>}
    <article className="lesson-stage" data-testid={"lesson-card-" + block.id}>
      <Card className="lesson-card" data-kind={block.kind} data-composition={heatingStudy ? "heating-study" : undefined}>
        <Content key={preview ? taskId : undefined} block={reading} lesson={lesson}
          ctx={{ headingTag: preview ? "h1" : undefined }} />
      </Card>
    </article>
  </div></ShellA>;
}

function QuizRetry({ data, item }) {
  const [attempt, setAttempt] = useState(0);
  const [fresh, setFresh] = useState(false);
  const heading = useRef(null);
  const progress = useGame();
  const generation = useProfileGeneration();
  const scope = data.slug + "-" + (item?.id.split(":").at(-1) ?? "question");
  const draft = useLearningDraft("lesson", scope, data);
  const result = draft.value.quiz.results[item?.id];
  const revision = data._assessment?.revision;
  const check = checkLesson(data.slug, revision);
  const options = { revision, profileGeneration: generation };
  const progressId = "quiz:" + item?.id;
  const returnLink = reviewReturn(progress.mistakes.includes(progressId) ? progressId : null);
  const status = learningResultStatus(progress, progressId, result);
  const needsSave = !draft.conflicted && status === "retry";

  useEffect(() => afterPaint(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }), []);

  return <ShellA><div className="lesson-page lesson-retry">
    <DraftSaveNotice error={draft.error ?? draft.warning} />
    <header className="lesson-topbar"><Button asChild variant="secondary" className="h-auto min-h-11 whitespace-normal">
      <Link to={returnLink}><ArrowLeft aria-hidden="true" />К повторению</Link>
    </Button></header>
    <div className="lesson-heading"><div><h1 ref={heading} tabIndex={-1}>Вопрос из урока</h1><p>{data.title}</p></div></div>
    <Card className="lesson-card study-trainer">
      {item ? <>
        <p className="lesson-question"><Rich text={item.text} /></p>
        {item.figure && <LessonFigure figure={item.figure} />}
        <AnswerA key={attempt} item={item} check={check} tid={"retry-" + item.id} initialResult={result} focusOnMount={attempt > 0}
          draft={draft.value.answers[item.id]}
          onDraftChange={answer => draft.update(saved => ({ ...saved, answers: { [item.id]: answer } }))}
          onResult={outcome => {
            setFresh(true);
            return draft.saveResult(progressId, outcome, options, saved => ({
              ...saved, quiz: { ...saved.quiz, results: { [item.id]: outcome } },
            }));
          }} />
        {result && <Alert className="lesson-check-result" data-outcome={result.correct ? "right" : "wrong"} role="status">
          <QuizReaction correct={result.correct} afterMistake fresh={fresh} />
          <QuizExplanation item={item} result={result} />
          {needsSave && <Button type="button" variant="secondary" onClick={() => draft.saveResult(progressId, result, options)}>Сохранить результат</Button>}
          {status === "stale" && <AlertDescription>В прогрессе уже есть более свежий ответ.</AlertDescription>}
          <Button type="button" variant="ghost" onClick={() => {
            draft.update(saved => ({ ...saved, answers: {}, quiz: { ...saved.quiz, results: {} } }));
            setAttempt(n => n + 1);
          }}>Попробовать ещё раз</Button>
        </Alert>}
      </> : <p>В текущей версии урока этого вопроса нет.</p>}
      <Button asChild variant="ghost"><Link to={"/lesson/" + data.slug} state={item ? { quizConsultation: data.slug } : undefined}>
        Открыть урок<ArrowRight aria-hidden="true" />
      </Link></Button>
    </Card>
  </div></ShellA>;
}

function LessonContents({cards,current,quizDone,onSelect,slug}) {
  const groups = cards.reduce((all,item,index) => {
    const kind = item.kind === "example" ? "examples" : item.kind === "lab" ? "lab" : ["check","finish"].includes(item.kind) ? "check" : "ideas";
    if (all.at(-1)?.kind !== kind) all.push({kind,items:[]});
    all.at(-1).items.push({item,index});
    return all;
  },[]);
  const labels = {ideas:[BookOpen,"Понятия"],examples:[PencilLine,"Разбор задач"],lab:[FlaskConical,"Лаборатория"],check:[ListChecks,"Самопроверка"]};
  return <nav aria-label="Содержание урока" className="lesson-contents">
    {groups.map(group => {
      const [Icon,label] = labels[group.kind];
      return <section className="lesson-content-group" key={group.items[0].item.id}>
        <h3><Icon aria-hidden="true" />{label}</h3>
        <ol start={group.items[0].index+1}>{group.items.map(({item,index}) => <li key={item.id}>
      <Button variant="ghost" className="lesson-section-link" aria-current={index === current ? "step" : undefined}
        disabled={item.kind === "finish" && !quizDone} onClick={() => onSelect(index)} data-testid={`lesson-section-${item.id}`}>
        <span className="lesson-section-number" aria-hidden="true">{index+1}</span>
        <span>{cardTitle(item,slug)}</span>
        {item.kind === "finish" && !quizDone && <LockKeyhole className="lesson-section-lock" aria-hidden="true" />}
      </Button>
    </li>)}</ol>
      </section>;
    })}
    {!quizDone && <p className="lesson-contents-hint">Итог откроется после проверки.</p>}
  </nav>;
}

// Урок открывается вступлением: о чём тема и что будет в уроке. Затем блоки в порядке учебника.
const introCard = {id:"intro",kind:"intro",title:"Введение"};
const noObservations = [];

function LessonContent({data,slug,returnTo,artifactId,fromQuiz,backAction}) {
  const draft = useLearningDraft("lesson",slug,data);
  const { data:catalog } = useCatalog();
  const {quiz} = draft.value;
  const [dir,setDir] = useState(0);
  const [contentsOpen,setContentsOpen] = useState(false);
  const [consultationCard,setConsultationCard] = useState(null);
  const updateDraft = draft.update;
  const recordExperiment = useCallback(id => {
    void updateDraft(value => ({ ...value, experimentObservations: [...new Set([...(value.experimentObservations ?? []), id])] }));
  }, [updateDraft]);
  const experimentJournal = fromQuiz ? undefined : {
    observed: draft.value.experimentObservations ?? noObservations,
    record: recordExperiment,
  };
  const reduceMotion = useReducedMotion();
  const revealCard = useRef(null);
  const focusArticle = useCallback(node => {
    if (!node || revealCard.current !== node.dataset.cardId) return;
    revealCard.current = null;
    node.focus({preventScroll:true});
    const sheet = node.closest(".lesson-page[data-heating-study]");
    (sheet || node).scrollIntoView?.({block:"start",behavior:"instant"});
  },[]);
  const setQuiz = change => draft.update(s => ({...s,quiz:typeof change === "function" ? change(s.quiz) : change}));
  const profileGeneration = useProfileGeneration();
  const saveQuiz = (id, result, change) => draft.saveResult("quiz:" + id, result, {
    revision: data._assessment?.revision, profileGeneration,
  }, change && (s => ({ ...s, quiz: { ...s.quiz, results: { ...s.quiz.results, [id]: result } } })));
  const setAnswerDraft = (id,value) => draft.update(s => ({...s,answers:{...s.answers,[id]:value}}));
  const play = useSfx();
  const controls = useDragControls();
  const cards = [introCard,...data.blocks,{id:"finish",kind:"finish"}];
  const editorial = lessonEditorial[slug];
  const cardId = (fromQuiz && consultationCard) || draft.value.cardId;
  const i = Math.max(0,cards.findIndex(item => item.id === cardId));
  const card = cards[i];
  const ordered = catalog?.lessons ?? [];
  const courseIndex = ordered.findIndex(entry => entry.slug === slug);
  const previousTopic = !backAction && courseIndex > 0 ? ordered[courseIndex - 1] : undefined;
  const nextTopic = !backAction && courseIndex >= 0 ? ordered[courseIndex + 1] : undefined;
  // Мост к следующей теме хранится в уроке. Прежняя таблица остаётся запасным источником, пока тема не перенесена.
  const bridge = !nextTopic ? undefined : data.bridgeNext
    ?? (lessonTransitions[slug]?.to === nextTopic.slug ? lessonTransitions[slug]?.text : undefined);
  const courseLinkState = typeof returnTo === "object" ? { catalog:returnTo } : undefined;
  const nextCard = cards[i+1];
  const nextTitle = nextCard && cardTitle(nextCard,slug);
  const quizDone = Object.keys(quiz.results).length === data.quiz.length;
  const canNext = i < cards.length-1 && !(card.kind === "check" && !quizDone);
  const goTo = n => {
    if (draft.pending || n === i || n < 0 || n >= cards.length || (cards[n].kind === "finish" && !quizDone)) return;
    revealCard.current = cards[n].id;
    setDir(n > i ? 1 : -1);
    if (fromQuiz) setConsultationCard(cards[n].id);
    else draft.update(s => ({...s,cardId:cards[n].id}));
    setContentsOpen(false);
    play("swipe");
  };
  const go = d => { if (d > 0 && !canNext) return; goTo(i+d); };

  useEffect(() => {
    const onKey = e => {
      if (e.defaultPrevented || e.target.closest?.("input,textarea,select,button,a,[role='slider'],[role='button'],[contenteditable='true']")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown",onKey);
    return () => window.removeEventListener("keydown",onKey);
  });

  if (draft.pending) return <ShellA><DraftSaveNotice error={draft.error ?? draft.warning} /><DraftResume title={data.title} savedAt={draft.savedAt}
    results={quiz.results} position={{label:"Карточка",current:i+1,total:cards.length}} detail={cardTitle(card,slug)}
    contextNote={artifactId === "prism" ? "В призме свет меняет направление на входе и на выходе." : undefined}
    hasExperimentObservations={Boolean(draft.value.experimentObservations?.length)}
    backAction={backAction} onResume={() => { revealCard.current = card.id; draft.resume(); }} onRestart={draft.restart} /></ShellA>;
  const CardContent = CARDS[card.kind];
  const heatingStudy = card.figure?.kind === "heating-comparison";
  const useEdition = Boolean(editorial) && !heatingStudy;
  const composition = heatingStudy ? "heating-study" : card.kind === "intro" ? editorial?.composition : undefined;
  const contentsMenu = <Collapsible open={contentsOpen} onOpenChange={setContentsOpen}
    className={heatingStudy ? "lesson-sheet-contents" : "lesson-mobile-contents"}>
    <CollapsibleTrigger asChild>
      {heatingStudy ? <Button variant="ghost" aria-label={`Содержание урока, карточка ${i+1} из ${cards.length}`}>
        <span>Содержание</span><span data-testid="lesson-card-counter">{i+1}/{cards.length}</span><ChevronDown aria-hidden="true" />
      </Button> : <Button variant="ghost"><List aria-hidden="true" />
        <span className="lesson-contents-trigger-label">Содержание урока<span>{cardTitle(card,slug)}</span></span><ChevronDown aria-hidden="true" />
      </Button>}
    </CollapsibleTrigger>
    <CollapsibleContent className={heatingStudy ? "lesson-sheet-contents-menu" : "lesson-mobile-contents-menu"}>
      <LessonContents cards={cards} current={i} quizDone={quizDone} onSelect={goTo} slug={slug} />
    </CollapsibleContent>
  </Collapsible>;
  const stage = <motion.article ref={focusArticle} key={card.id} tabIndex={-1} aria-labelledby="lesson-step-title" className="lesson-stage"
    custom={dir} variants={reduceMotion ? undefined : V} initial={reduceMotion || !dir ? false : "enter"} animate="center"
    transition={{duration:0.18,ease:[0.16,1,0.3,1]}} drag={reduceMotion ? false : "x"} dragControls={controls} dragListener={false}
    dragConstraints={{left:0,right:0}} dragElastic={0.12}
    onDragEnd={(e,info) => { if(info.offset.x < -90) go(1); else if(info.offset.x > 90) go(-1); }}
    onPointerDown={e => { if(!e.target.closest("input,textarea,button,a,[role='button'],[role='slider'],[data-nodrag]")) controls.start(e); }}
    data-card-id={card.id} data-testid={`lesson-card-${card.id}`}>
    {useEdition && card.kind === "intro" ? <EditionOpening editorial={editorial} lesson={data} previousTopic={previousTopic} courseLinkState={courseLinkState}>
      {editorial.figure && <LessonFigure figure={editorial.figure} />}
    </EditionOpening> : <Card className={useEdition ? "edition-paper" : "lesson-card"} data-kind={card.kind} data-composition={composition}>
      <CardContent block={card} lesson={data} ctx={{quiz,setQuiz,go,answerDrafts:draft.value.answers,setAnswerDraft,
        saveQuiz,draftConflict:draft.conflicted,isCurrentProfile:draft.isCurrentProfile,canComplete:draft.canComplete,
        experimentJournal,index:i,total:cards.length,previousTopic,nextTopic,bridge,courseLinkState}} />
    </Card>}
  </motion.article>;
  const navigation = card.kind !== "finish" && <footer className={`lesson-controls ${card.kind === "check" ? "lesson-check-controls" : ""}`}>
    <Button type="button" variant="ghost" className="lesson-back" onClick={() => go(-1)} disabled={i === 0} data-testid="lesson-prev-btn" aria-label="Назад"><ArrowLeft aria-hidden="true" /><span>Назад</span></Button>
    {card.kind !== "check" && <Button type="button" className={useEdition ? "edition-forward" : "study-next lesson-next"} onClick={() => go(1)}
      disabled={!canNext} data-testid="lesson-next-btn">
      <span className="lesson-next-label"><span>{nextCard?.kind === "check" ? "К проверке" : card.kind === "example" ? "Следующая карточка" : "Дальше"}</span>
        {nextCard?.kind !== "check" && <span className="lesson-next-title">{nextTitle}</span>}
      </span><ArrowRight aria-hidden="true" />
    </Button>}
  </footer>;
  if (useEdition) return <ShellA bare>
    <LessonEdition data={data} editorial={editorial} index={i} total={cards.length} returnTo={returnTo} backAction={backAction}
      notice={<DraftSaveNotice error={draft.error ?? draft.warning} />}
      contents={<LessonContents cards={cards} current={i} quizDone={quizDone} onSelect={goTo} slug={slug} />}>
      {stage}
      {navigation}
    </LessonEdition>
  </ShellA>;
  return <ShellA bare mainClassName={heatingStudy ? "lesson-sheet-shell" : undefined}>
    <div className="lesson-page" data-editorial={editorial ? true : undefined} data-heating-study={heatingStudy || undefined}>
    <header className="lesson-topbar"><Logo />
      {backAction || <Button asChild variant="ghost" className="lesson-close">
        <Link to={returnTo} aria-label="Закрыть урок" data-testid="lesson-close-btn"><X aria-hidden="true" /><span>Закрыть урок</span></Link>
      </Button>}
    </header>
    <div className="lesson-heading">
      <div><h1>{data.title}</h1><p>{data.grade} класс <span aria-hidden="true">·</span> {data.chapter}</p></div>
      {heatingStudy ? contentsMenu : <div className="lesson-position"><BookOpen aria-hidden="true" /><span data-testid="lesson-card-counter">{i+1}/{cards.length}</span></div>}
    </div>
    <Progress className="lesson-progress" value={(i+1)/cards.length*100} aria-label="Позиция в уроке"
      aria-valuetext={`Карточка ${i+1} из ${cards.length}`} data-testid="lesson-progress" />
    <DraftSaveNotice error={draft.error ?? draft.warning} />
    <div className="lesson-layout">
      {!heatingStudy && <aside className="lesson-sidebar"><h2>Содержание</h2><LessonContents cards={cards} current={i} quizDone={quizDone} onSelect={goTo} slug={slug} /></aside>}
      <div className="lesson-main">
        {!heatingStudy && contentsMenu}
        {stage}
        {navigation}
      </div>
    </div>
  </div></ShellA>;
}
