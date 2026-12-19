import { withProgressWrite } from "@/lib/progressLock";
import { Fragment, lazy, Suspense, useEffect, useId, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleAlert, Lightbulb, Zap } from "lucide-react";
import { Equation, Rich } from "@/components/shared/Tex";
import { VtGraph } from "@/components/shared/VtGraph";
import { Vectors } from "@/components/shared/Vectors";
import { checkLesson, useReviewItems } from "@/lib/hooks";
import { answerUnit } from "@/lib/format";
import { TypoFlag } from "@/components/shared/TypoFlag";
import { completeLesson, learningResultStatus, onFx, trackUnique, useGame } from "@/lib/game";
import { ART_BY_ID, artThumbnail } from "@/lib/artifacts";
import { collectionItem } from "@/lib/nav";
import { useSfx, haptic } from "@/lib/sound";
import { AnswerA } from "./AnswerA";
import { QuizReaction } from "./QuizReaction";
import ChargeTransfer from "./ChargeTransfer";
import { LessonArtwork } from "./LessonArt";
import { hasLawFormula, LawFormula } from "./LawFormula";
import { LessonPitfall } from "./LessonPitfall";
import { lessonEditorial } from "@/lib/lessonEditorial";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";

const MotionModel = lazy(() => import("@/components/shared/MotionModel").then(module => ({ default: module.MotionModel })));
const Figures = lazy(() => import("./LessonFigures").then(module => ({ default: module.LessonFigure })));
const StudyLab = lazy(() => import("./StudyLab").then(module => ({ default: module.StudyLab })));
const HeatingStudy = lazy(() => import("./HeatingStudy").then(module => ({ default: module.HeatingStudy })));

function VisualLoading() {
  return <div role="status" className="lesson-visual-loading">
    <Skeleton className="h-full w-full rounded-2xl" />
    <span className="sr-only">Загружаем рисунок…</span>
  </div>;
}

export function LessonFigure({ figure, heading, experimentJournal }) {
  if (figure?.kind === "charge-transfer") return <ChargeTransfer />;
  return <Suspense fallback={<>{heading}<VisualLoading /></>}><Figures figure={figure} heading={heading} experimentJournal={experimentJournal} /></Suspense>;
}

function LabCard({ block, lesson }) {
  const fallback = <><Title>{block.title}</Title><VisualLoading /></>;
  return <Suspense fallback={fallback}><StudyLab block={block} lesson={lesson} /></Suspense>;
}

const Title = ({children, as: Heading = "h2"}) => <Heading id="lesson-step-title" className="lesson-step-title">{children}</Heading>;
const Para = ({text, glossary, lead}) => <p className={lead ? "lesson-paragraph lesson-lead" : "lesson-paragraph"}><Rich text={text} glossary={glossary} /></p>;
const Why = ({text}) => text ? <aside className="lesson-why"><Lightbulb aria-hidden="true" /><p><Rich text={text} /></p></aside> : null;

const HOOK_FALLBACK = { src: "/art/lesson-hooks/dver-u-otmetki-v1.webp", alt: "До отправления стык дверей электрички точно над жёлтой меткой на платформе." };
function HookCard({block}) {
  // Урок может задать свою заставку: block.art — имя файла в /art/lesson-hooks/.
  // Пока файла нет, показывается общая сцена с электричкой.
  const art = block.art ? { src: "/art/lesson-hooks/" + block.art, alt: block.title } : HOOK_FALLBACK;
  return <>
    <Title>{block.title}</Title>
    <figure className="lesson-opening-scene" data-testid="lesson-platform-art">
      <img src={art.src} width="1280" height="720" alt={art.alt} draggable="false" />
    </figure>
    {block.paragraphs.map(p => <Para key={p} text={p} />)}
  </>;
}

const meniscus = {
  src: "/art/lesson-hooks/cilindr-menisk-v1.webp",
  compact: "/art/lesson-hooks/cilindr-menisk-v1-768.webp",
  width: 1536,
  height: 1024,
  alt: "Вода в мерном цилиндре. Нижняя точка поверхности воды совпадает с третьим штрихом после отметки 10 мл по направлению к 20 мл.",
};

function ScaleDiagram() {
  const [readingVisible, setReadingVisible] = useState(false);
  const readingId = useId();
  // The painted water surface reaches its lowest point at y = 571/1024.
  const reading = 16;
  const readingY = 100 * 571 / meniscus.height;
  const position = volume => readingY - (volume - reading) * 3.65;
  return <figure className="lesson-scale lesson-meniscus">
    <div className="lesson-meniscus-photo" style={{ "--meniscus-reading": `${readingY}%` }}>
      <LessonArtwork art={meniscus} sizes="(max-width: 740px) calc(100vw - 60px), 460px" />
      <div className="lesson-meniscus-scale" aria-hidden="true">
        {[10, 12, 14, 16, 18, 20, 22, 24].map(volume => {
          const major = volume % 10 === 0;
          const highlight = readingVisible && volume === reading;
          return <span key={volume} className="lesson-meniscus-tick"
            data-major={major || undefined} data-reading={highlight || undefined} style={{ top: `${position(volume)}%` }}>
            {(major || highlight) && <b>{volume}{highlight ? " мл" : ""}</b>}
          </span>;
        })}
        {readingVisible && <i className="lesson-meniscus-guide" />}
      </div>
    </div>
    <figcaption className="lesson-meniscus-caption">
      <Button type="button" variant="secondary" className="lesson-meniscus-toggle" aria-expanded={readingVisible}
        aria-controls={readingId} onClick={() => setReadingVisible(visible => !visible)}>
        {readingVisible ? "Скрыть отметку" : "Показать отметку"}<ChevronDown aria-hidden="true" />
      </Button>
      <span id={readingId} aria-live="polite">{readingVisible && <>Три деления от 10 мл. Показание <b>{reading} мл</b>.</>}</span>
    </figcaption>
  </figure>;
}

const RayConstruction = lazy(() => import("./RayConstruction"));

export function OpticalPractice({ slug, focused = false }) {
  return <Suspense fallback={<div role="status" className="lesson-visual-loading">Открываем оптический стол…</div>}>
    <RayConstruction slug={slug} focused={focused} cardId={lessonEditorial[slug].practiceCard} />
  </Suspense>;
}

function TextCard({block,lesson,ctx}) {
  const editorial = lessonEditorial[lesson.slug];
  const art = editorial?.cardArt?.[block.id];
  const selected = editorial?.cardFigures?.[block.id] ?? block.figure;
  const figures = selected ? [selected].flat() : [];
  if (selected?.keepBlockFigure && block.figure) figures.push(block.figure);
  const formula = block.formula && (hasLawFormula(block) ? <LawFormula block={block} /> : <div className="lesson-equation" data-titled={block.formulaHeading ? "" : undefined}
    data-boxed={block.formulaBoxed || undefined} data-captioned={block.formulaCaption ? "" : undefined}>
    {block.formulaHeading ? <h3 className="lesson-equation-heading">{block.formulaHeading}</h3>
      : <span className="lesson-equation-label">Формула</span>}
    <Equation tex={block.formula} label={block.formulaHeading} className="math-centered" />
    {block.formulaCaption && <p className="lesson-equation-caption"><Rich text={block.formulaCaption} glossary={block.glossary} /></p>}
  </div>);
  if (selected?.kind === "heating-comparison") {
    const heading = <>
      <Title>{block.title}?</Title>
      <Para text={block.paragraphs[0]} glossary={block.glossary} lead />
    </>;
    return <Suspense fallback={<header className="heating-heading">{heading}<VisualLoading /></header>}>
      <HeatingStudy heading={heading} conditions={selected.caption} note={block.note}>
        {block.paragraphs.slice(2).map(p => <Para key={p} text={p} glossary={block.glossary} />)}
      </HeatingStudy>
    </Suspense>;
  }
  const mirrorReading = lesson.slug === "sfericheskie-zerkala" && block.id === "rays" && figures.some(f => f.kind === "mirror-concave");
  return <>
    {mirrorReading ? <header className="mirror-reading-head">
      <div><Title>{block.title}</Title><Para text={block.paragraphs[0]} glossary={block.glossary} lead /></div>
      <img src="/art/optics/study/spoon-480.webp" srcSet="/art/optics/study/spoon-480.webp 480w, /art/optics/study/spoon-960.webp 960w"
        sizes="(max-width:740px) 87vw, 475px" width="960" height="480" alt="Кот заглядывает в ложку. В её вогнутой чашечке видна его мордочка ушами вниз." draggable="false"/>
    </header> : <Title as={ctx?.headingTag}>{block.title}</Title>}
    {figures.filter(figure => figure.beforeText).map(figure => (
      <LessonFigure key={figure.kind} figure={figure} experimentJournal={ctx?.experimentJournal} />
    ))}
    {block.paragraphs.map((p,index) => <Fragment key={p}>
      {!(mirrorReading && index < 2) && <Para text={p} glossary={block.glossary} lead={index === 0} />}
      {index === block.formulaAfterParagraph && formula}
      {index === 0 && block.scale && <ScaleDiagram />}
      {figures.filter(figure => !figure.beforeText && index === (figure.afterParagraph ?? 0))
        .map(figure => mirrorReading && figure.kind === "mirror-concave" ? <Fragment key={figure.kind}>
          <div className="mirror-reading-study"><LessonFigure figure={figure} /></div>
          <Para text={block.paragraphs[1]} glossary={block.glossary} />
        </Fragment> : <LessonFigure key={figure.kind} figure={figure} experimentJournal={ctx?.experimentJournal} />)}
      {art && index === art.afterParagraph && <figure className="lesson-scene">
        <LessonArtwork art={art} sizes="(max-width: 740px) calc(100vw - 76px), 660px" />
      </figure>}
    </Fragment>)}
    {block.id === editorial?.practiceCard && <OpticalPractice slug={lesson.slug} />}
    {block.comparison && <dl className="lesson-comparison">{block.comparison.map(item => <div key={item.label}>
      <dt>{item.label}</dt><dd><Rich text={item.detail} glossary={block.glossary} /></dd>
    </div>)}</dl>}
    {block.formulaAfterParagraph === undefined && formula}
    {block.after?.map(p => <Para key={p} text={p} glossary={block.glossary} />)}
    {block.vectors && <figure className="lesson-diagram"><Vectors theme="study" /></figure>}
    {block.graph && <figure className="lesson-diagram lesson-graph">
      <VtGraph graph={block.graph} theme="study" />
      <figcaption><Rich text={"За 4 с перемещение равно $\\frac{2+10}{2}\\cdot4=24\\,\\text{м}$."} /></figcaption>
    </figure>}
    <LessonPitfall pitfall={block.pitfall} glossary={block.glossary} />
    {block.note && <Alert className="lesson-observation"><Lightbulb aria-hidden="true" /><AlertDescription><Rich text={block.note} glossary={block.glossary} /></AlertDescription></Alert>}
    <Why text={block.why} />
  </>;
}

function ModelCard({block,lesson}) {
  const play = useSfx();
  return <>
    <Title>{block.title}</Title>
    <Para text={block.paragraphs[0]} lead />
    <Suspense fallback={<VisualLoading />}>
      <MotionModel theme="study" onTap={() => play("tap")} onExperiment={() => trackUnique("model",lesson.slug)} />
    </Suspense>
    {block.paragraphs.slice(1).map(p => <Para key={p} text={p} />)}
  </>;
}

function FormulaTile({f,i,onOpen}) {
  const [open,setOpen] = useState(false);
  return <Collapsible open={open} onOpenChange={value => {setOpen(value); if(value) onOpen(i);}}
    className="lesson-formula" data-testid={`formula-tile-${i}`}>
    <CollapsibleTrigger asChild><Button variant="ghost" className="lesson-formula-trigger">
      <span>{f.label}</span><ChevronDown aria-hidden="true" />
    </Button></CollapsibleTrigger>
    <div className="lesson-formula-tex"><Equation tex={f.tex} label={f.label} /></div>
    <CollapsibleContent className="lesson-formula-detail"><p><Rich text={f.when} /></p></CollapsibleContent>
  </Collapsible>;
}

function FormulasCard({block,lesson}) {
  const play = useSfx();
  const open = i => {
    play("pop");
    const { questSourceTex, tex } = block.items[i];
    trackUnique("formula",JSON.stringify([lesson.slug,block.id,questSourceTex ?? tex]));
  };
  return <>
    <Title>{block.title}</Title>
    {block.intro && <Para text={block.intro} lead />}
    <div className="lesson-formula-list">{block.items.map((f,i) => <Fragment key={f.tex}>
      {f.groupTitle && <h3>{f.groupTitle}</h3>}
      <FormulaTile f={f} i={i} onOpen={open} />
    </Fragment>)}</div>
  </>;
}

function ExampleCard({block,lesson}) {
  const [shown,setShown] = useState(1);
  const play = useSfx();
  const all = shown >= block.steps.length;
  const figure = lessonEditorial[lesson.slug]?.exampleFigures?.[block.id] ?? block.figure;
  const figureStep = figure?.afterStep;
  return <>
    <Title>{block.title}</Title>
    {block.intro && <Para text={block.intro} lead />}
    {figure && !figureStep && <LessonFigure figure={figure} />}
    <div className="lesson-example">
      <aside className="lesson-given" aria-label="Условие задачи">
        <h3>Дано</h3>
        {block.given.map(g => <div key={g}><Equation tex={g} label="Величина из условия" /></div>)}
        <div className="lesson-find"><span>Найти</span><Equation tex={block.find} label="Искомая величина" /></div>
      </aside>
      <div className="lesson-example-work">
        <ol className="lesson-steps">
          {block.steps.slice(0,shown).map((st,index) => {
            const stepFigure = st.figure ?? (figureStep === index + 1 ? figure : null);
            return <li key={index}>
              <span className="lesson-step-number" aria-hidden="true">{index+1}</span>
              <div>
                <p><Rich text={st.text} /></p>
                {st.tex && <div className="lesson-step-equation"><Equation tex={st.tex} label={`Формула в шаге ${index + 1}`} /></div>}
                {stepFigure && <LessonFigure figure={stepFigure} />}
              </div>
            </li>;
          })}
        </ol>
        {!all ? <Button className="study-next lesson-step-button"
          onClick={() => {play("tap");setShown(s => s+1);}} data-testid={`${block.id}-next-step-btn`}>
          Показать шаг {shown + 1} <ArrowRight aria-hidden="true" />
        </Button> : <Alert className="lesson-example-answer" data-testid={`${block.id}-answer`}><Check aria-hidden="true" /><AlertDescription><Rich text={block.answer} /></AlertDescription></Alert>}
      </div>
    </div>
  </>;
}

function QuizAnswerComparison({ item, result }) {
  const entries = [["Твой ответ", result.given], ["Верный ответ", result.answer]];
  return <dl className="lesson-quiz-comparison">
    {entries.map(([label, value]) => {
      if (value == null || value === "" || (Array.isArray(value) && value.length === 0)) return null;
      return <div key={label}>
        <dt>{label}</dt>
        <dd>{item.kind === "number" ? [value, answerUnit(item)].filter(Boolean).join(" ") :
          [].concat(value).map(position => <Rich key={position} text={item.options[position - 1]} />)}</dd>
      </div>;
    })}
  </dl>;
}

// Меняем только пояснение. Оценка, выбор и время остаются у исходной попытки.
export function QuizExplanation({ item, result }) {
  const { feedbackVersion } = item;
  const id = "quiz:" + item.id;
  const refresh = feedbackVersion && feedbackVersion !== result.feedbackVersion;
  const query = useReviewItems(refresh ? [id] : [], { feedbackVersion });
  const current = refresh
    ? query.data?.items.find(row => row.id === id && row.feedbackVersion === feedbackVersion && row.explanation)
    : result;
  const shown = current ?? result;
  return <AlertDescription>
    {!current && <p>{query.isFetching ? "Обновляем сохранённое пояснение…" : "Показано пояснение из прежней версии урока."}</p>}
    <Rich text={shown.explanation} glossary={shown.glossary ?? item.glossary} />
    {!current && !query.isFetching && <Button type="button" variant="secondary" className="mt-2 min-h-11 h-auto rounded-xl whitespace-normal" onClick={() => query.refetch()}>
      Обновить пояснение
    </Button>}
  </AlertDescription>;
}

function CheckCard({lesson,ctx}) {
  const {quiz,setQuiz} = ctx;
  const total = lesson.quiz.length;
  const q = lesson.quiz[quiz.idx];
  const res = quiz.results[q.id];
  const previous = quiz.idx > 0 && quiz.results[lesson.quiz[quiz.idx - 1].id];
  const [freshId, setFreshId] = useState(null);
  const revision = lesson._assessment?.revision;
  const check = useMemo(() => checkLesson(lesson.slug, revision),[lesson.slug, revision]);
  const progress = useGame();
  const status = learningResultStatus(progress, "quiz:" + q.id, res);
  const needsSave = !ctx.draftConflict && status === "retry";
  const answerArea = useRef(null);
  const verdict = useRef(null);
  const moveFocus = useRef(false);
  const question = useRef(null);
  const revealQuestion = useRef(false);
  useEffect(() => {
    if (!revealQuestion.current) return;
    revealQuestion.current = false;
    question.current?.focus();
  }, [q.id]);
  useEffect(() => {
    if (!res || !moveFocus.current) return;
    moveFocus.current = false;
    verdict.current?.focus();
  }, [res]);
  const onResult = result => {
    moveFocus.current = document.activeElement === document.body || answerArea.current?.contains(document.activeElement);
    setFreshId(q.id);
    ctx.saveQuiz(q.id, result, true);
  };
  const next = () => {
    if (quiz.idx === total - 1) return ctx.go(1);
    revealQuestion.current = true;
    setQuiz(s => ({ ...s, idx: s.idx + 1 }));
  };
  return <>
    <div className="lesson-check-heading"><Title>Проверь себя</Title>
      <span className="lesson-check-counter">{quiz.idx+1}/{total}</span>
    </div>
    <div className="lesson-quiz-tools">
      <ol className="lesson-quiz-progress" data-testid="lesson-quiz-progress" aria-label="Результаты вопросов">
        {lesson.quiz.map((x,index) => { const result = quiz.results[x.id]; return <li key={x.id}
          data-outcome={result ? result.correct ? "right" : "wrong" : undefined}
          aria-current={index === quiz.idx ? "step" : undefined}>
          <Button variant="ghost" className="lesson-quiz-step" disabled={!result && index !== quiz.idx}
            aria-label={`Вопрос ${index+1}: ${result ? result.correct ? "верно" : "ошибка" : "без ответа"}`}
            onClick={() => { setFreshId(null); setQuiz(s => ({...s,idx:index})); }} data-testid={`lesson-quiz-review-${x.id}`}>
            {result ? result.correct ? <Check aria-hidden="true" /> : <CircleAlert aria-hidden="true" /> : <span aria-hidden="true">{index+1}</span>}
          </Button>
        </li>;})}
      </ol>
      <TypoFlag key={q.id} id={`quiz:${q.id}`} text={q.text} compact />
    </div>
    <p ref={question} tabIndex={-1} className="lesson-question" data-testid="lesson-quiz-question">{quiz.idx+1}. <Rich text={q.text} /></p>
    {q.figure && <LessonFigure figure={q.figure} />}
    {!res && <div className="study-trainer lesson-answer" ref={answerArea}>
      <AnswerA key={q.id} item={q} check={check} onResult={onResult} tid={`lesson-${q.id}`}
        draft={ctx.answerDrafts[q.id]} onDraftChange={value => ctx.setAnswerDraft(q.id,value)} />
    </div>}
    {res && <Alert ref={verdict} tabIndex={-1} className="lesson-check-result" data-outcome={res.correct ? "right" : "wrong"} data-testid="lesson-quiz-verdict" role="status">
      <QuizReaction correct={res.correct} afterMistake={previous?.correct === false} fresh={freshId === q.id} />
      {!res.correct && <QuizAnswerComparison item={q} result={res} />}
      <QuizExplanation item={q} result={res} />
      {needsSave && <Button type="button" variant="secondary" onClick={() => ctx.saveQuiz(q.id, res)}>Сохранить результат</Button>}
      {status === "stale" && <AlertDescription>В прогрессе уже есть более свежий ответ.</AlertDescription>}
      <Button className="study-next" onClick={next} data-testid="lesson-quiz-next-btn">
        {quiz.idx < total-1 ? "Следующий вопрос" : "Завершить урок"}<ArrowRight aria-hidden="true" />
      </Button>
    </Alert>}
  </>;
}

const finishPortraits = "/art/cast-reactions/20261106-graphic/";

function FinishCard({lesson,ctx}) {
  const [fresh,setFresh] = useState(undefined);
  const [awardedTrain,setAwardedTrain] = useState(false);
  const [earned,setEarned] = useState(null);
  const trainOnShelf = useGame().shelf.includes("train");
  const ran = useRef(false);
  const play = useSfx();
  const save = () => withProgressWrite(() => {
    if (ctx.draftConflict || !ctx.canComplete()) { setFresh(null); return; }
    let unlockedTrain = false, credit = null;
    const stop = onFx(event => {
      if (event.type === "artifact" && event.id === "train") unlockedTrain = true;
      if (event.type === "reward" && event.source === "lesson") credit = event;
    });
    try {
      const result = completeLesson(lesson.joules, lesson.slug);
      setFresh(result);
      setAwardedTrain(result === true && unlockedTrain);
      setEarned(result === true ? credit : null);
      if (result === true) { play("win"); haptic([20,40,60]); }
    } finally { stop(); }
  });
  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    save();
    // A completion is charged once by the game store. Retry is explicit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  const correct = lesson.quiz.filter(q => ctx.quiz.results[q.id]?.correct).length;
  const mistakes = lesson.quiz.map((q, index) => ({ q, index })).filter(({ q }) => ctx.quiz.results[q.id]?.correct === false);
  const firstMistake = mistakes[0];
  const total = lesson.quiz.length;
  const editorial = lessonEditorial[lesson.slug];
  const portrait = firstMistake ? "cat-curious" : "girl-win";
  const portraitWidth = firstMistake ? 144 : 192;
  const reviewQuestion = index => {
    ctx.setQuiz(quiz => ({ ...quiz, idx:index }));
    ctx.go(-1);
  };
  return <div className="lesson-finish" data-section={lesson.section}>
    <div className="lesson-finish-head">
      <p className="lesson-finish-caption">Занятие завершено</p>
      <Title>Верно {correct} из {total}</Title>
      <div className="lesson-earned" data-testid="lesson-joules-reward" role="status"><Zap aria-hidden="true" />
        {fresh === undefined ? "Сохраняем результат…" : fresh === null ? "Не удалось сохранить результат" : fresh === false ? "Награда за урок уже получена"
          : `За урок: +${earned?.joules ?? lesson.joules} Дж${earned?.xp > 0 ? ` и +${earned.xp} XP` : ""}`}
      </div>
      {fresh === true ? <img className="lesson-finish-art lesson-finish-companion"
        src={`${finishPortraits}${portrait}-${portraitWidth}.webp`}
        srcSet={`${finishPortraits}${portrait}-${portraitWidth}.webp ${portraitWidth}w, ${finishPortraits}${portrait}-${portraitWidth * 2}.webp ${portraitWidth * 2}w`}
        sizes="(max-width: 740px) 78px, 160px" width={portraitWidth} height={portraitWidth * .75} alt="" />
        : editorial?.art && <LessonArtwork art={editorial.art} className="lesson-finish-art" sizes="(max-width: 740px) 98px, 230px" decorative />}
      <div className="lesson-finish-primary">
        {firstMistake ? <Button type="button" className="study-next" onClick={() => reviewQuestion(firstMistake.index)} data-testid="lesson-back-to-questions">
          Разобрать вопрос {firstMistake.index + 1}<ArrowRight aria-hidden="true" />
        </Button> : <Button asChild className="study-next">
          <Link to={'/trainer/' + lesson.slug} data-testid="lesson-to-trainer-btn">К задачам<ArrowRight aria-hidden="true" /></Link>
        </Button>}
        {fresh === null && <Button type="button" variant="secondary" onClick={save}>Сохранить ещё раз</Button>}
      </div>
      {awardedTrain && <Button asChild variant="ghost" className="lesson-finish-train">
        <Link to={collectionItem("train")} data-testid="lesson-train-receipt">
          <img src={artThumbnail("train", 180)} width="180" height="180" alt="" />
          <span role="status"><strong>{ART_BY_ID.train.name}</strong><span>{trainOnShelf ? "На полке" : "В коллекции"}</span></span>
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>}
    </div>
    {firstMistake && <Collapsible className="lesson-finish-recap lesson-finish-errors">
      <CollapsibleTrigger asChild><Button type="button" variant="ghost" className="lesson-finish-errors-toggle">
        <ChevronDown aria-hidden="true" />Все вопросы с ошибками ({mistakes.length})
      </Button></CollapsibleTrigger>
      <CollapsibleContent>
        {mistakes.map(({ q, index }) => <Button key={q.id} type="button" variant="ghost"
          className="lesson-missed-question" onClick={() => reviewQuestion(index)}>
          <span>{index + 1}.</span><Rich text={q.text} /><ArrowRight aria-hidden="true" />
        </Button>)}
      </CollapsibleContent>
    </Collapsible>}
    {lesson.summary?.length > 0 && <section className="lesson-finish-recap" aria-labelledby="lesson-recap-title">
      <h3 id="lesson-recap-title">Что пригодится в задачах</h3>
      <ul className="lesson-summary">{lesson.summary.map((text,index)=><li key={index}><span><Rich text={text} /></span></li>)}</ul>
    </section>}
    <div className="lesson-finish-actions">
      {firstMistake ? <Button asChild variant="ghost" className="lesson-back">
        <Link to={'/trainer/' + lesson.slug} data-testid="lesson-to-trainer-btn">К задачам<ArrowRight aria-hidden="true" /></Link>
      </Button> : <Button variant="ghost" className="lesson-back" onClick={() => ctx.go(-1)} data-testid="lesson-back-to-questions">К вопросам</Button>}
    </div>
    {editorial?.closingArt && <figure className="lesson-scene">
      <LessonArtwork art={editorial.closingArt} sizes="(max-width:740px) 94vw, 660px" loading="lazy" />
    </figure>}
    {ctx.nextTopic && <section className="lesson-topic-bridge" aria-labelledby="lesson-next-topic-title">
      <h3 id="lesson-next-topic-title">Следующая тема</h3>
      {ctx.bridge && <p>{ctx.bridge}</p>}
      <Button asChild variant="ghost" className="lesson-back">
        <Link to={"/lesson/" + ctx.nextTopic.slug} state={ctx.courseLinkState} data-testid="lesson-next-topic">
          {ctx.nextTopic.title}<ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </section>}
  </div>;
}

function IntroCard({lesson,ctx}) {
  const editorial = lessonEditorial[lesson.slug];
  const art = editorial?.figure?.observation === editorial?.art ? null : editorial?.art;
  const artSizes = editorial?.composition === "window"
    ? "(max-width: 740px) calc(100vw - 36px), (max-width: 1020px) 64vw, 870px"
    : "(max-width: 740px) calc(100vw - 64px), (max-width: 1020px) 60vw, 680px";
  return <div className="lesson-intro" data-composition={editorial?.composition}>
    <div className="lesson-intro-copy">
      <Title>{editorial?.title ?? lesson.blocks[0]?.title ?? "Что разберём"}</Title>
      {(lesson.opening ?? [lesson.description]).map(p => <Para key={p} text={p} lead />)}
      {lesson.minutes > 0 && <p className="lesson-intro-time">{lesson.minutes} мин</p>}
      {ctx?.previousTopic && <Button asChild variant="ghost" className="lesson-back lesson-previous-topic">
        <Link to={"/lesson/" + ctx.previousTopic.slug} state={ctx.courseLinkState}
          aria-label={`Предыдущая тема «${ctx.previousTopic.title}»`} data-testid="lesson-previous-topic">
          <ArrowLeft aria-hidden="true" />К предыдущей теме
        </Link>
      </Button>}
      {!art && !editorial?.figure && lesson.coverage?.length > 0 && <ul className="lesson-roadmap" aria-label="Темы урока">
        {lesson.coverage.map(item => <li key={item}>{item}</li>)}
      </ul>}
    </div>
    {art && <figure className="lesson-intro-art" data-crop={editorial.crop}><LessonArtwork art={art} sizes={artSizes} /></figure>}
    {editorial?.figure && <LessonFigure figure={editorial.figure} />}
  </div>;
}

export const CARDS = {intro:IntroCard,hook:HookCard,text:TextCard,model:ModelCard,lab:LabCard,formulas:FormulasCard,example:ExampleCard,check:CheckCard,finish:FinishCard};
