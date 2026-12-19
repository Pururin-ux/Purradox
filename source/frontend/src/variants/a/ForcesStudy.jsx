import { useState } from "react";
import { Tex } from "@/components/shared/Tex";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Arrow, Figure, Ground, Label, Prop, palette, propSize, stroke } from "@/lessons/kit/index";
import "./forces-study.css";

const rear = { mass: 3, x: 52, width: 76 };
const front = { mass: 1, x: 208, width: 52 };
const pull = 8;
const acceleration = pull / (rear.mass + front.mass);
const tension = rear.mass * acceleration;
const forceScale = 9; // единиц листа на ньютон
const surface = 105, thread = 85;

function Block({ block, dim }) {
  const { x, width, mass } = block;
  const { height } = propSize("wood-crate", { width });
  return <g>
    <Prop name="wood-crate" x={x} y={surface} width={width} anchor="bottom" state={dim ? "ghost" : undefined} />
    <Label x={x} y={surface - height - 12} anchor="middle" text={`${mass} кг`} color={dim ? palette.muted : palette.ink} />
  </g>;
}

export function CoupledBlocks() {
  const [body, setBody] = useState("both");
  const frontOnly = body === "front", rearOnly = body === "rear";
  const left = rear.x + rear.width / 2, right = front.x - front.width / 2;
  const free = front.x + front.width / 2;
  const force = frontOnly ? `${pull}-${tension}` : rearOnly ? tension : pull;
  const mass = frontOnly ? front.mass : rearOnly ? rear.mass : `${rear.mass}+${front.mass}`;
  const desc = rearOnly ? "Задний брусок тянет вправо нить с силой 6 Н."
    : frontOnly ? "Передний брусок тянут вправо с силой 8 Н. Нить тянет его влево с силой 6 Н."
      : "Два бруска связаны натянутой нитью. Внешняя сила 8 Н тянет их вправо.";

  return <div className="forces-study" data-nodrag>
    <Figure sheet="strip" title="Силы вдоль стола" desc={desc}>
      <Ground from={[8, surface]} to={[312, surface]} hatch={false} color={palette.guide} />
      <path className={stroke.line} stroke={palette.guide} d={`M${left} ${thread}H${right}`} />
      <Block block={rear} dim={frontOnly} />
      <Block block={front} dim={rearOnly} />
      <g key={body} className="forces-vectors">
        {!rearOnly && <Arrow kind="force" from={[free, thread]} to={[free + pull * forceScale, thread]} label={`${pull} Н`} />}
        {body !== "both" && <>
          <Arrow kind="force" from={[rearOnly ? left : right, thread]}
            to={[rearOnly ? left + tension * forceScale : right - tension * forceScale, thread]} />
          <Label x={(left + right) / 2} y={thread - 15} anchor="middle" text={`$T$ = ${tension} Н`} color={palette.force} />
        </>}
      </g>
    </Figure>
    <ToggleGroup type="single" className="lesson-experiment-options" aria-label="Для каких брусков показать силы"
      value={body} onValueChange={value => value && setBody(value)}>
      <ToggleGroupItem value="both">Вместе</ToggleGroupItem>
      <ToggleGroupItem value="rear">{rear.mass} кг</ToggleGroupItem>
      <ToggleGroupItem value="front">{front.mass} кг</ToggleGroupItem>
    </ToggleGroup>
    <p className="lesson-experiment-result" aria-live="polite">
      <Tex tex={`a = \\dfrac{${force}}{${mass}} = ${acceleration}\\,\\text{м/с}^2`} />
    </p>
  </div>;
}

export function CrateForces({ figure }) {
  const [pullN, setPull] = useState(18);
  const friction = 6;
  const net = pullN - friction;
  const scale = 10;
  const origin = 106, halfWidth = 37;
  const reading = net === 0 ? "Сумма сил равна нулю" : `Сумма сил ${Math.abs(net)} Н ${net > 0 ? "вправо" : "влево"}`;
  return <div className="forces-study" data-nodrag>
    <Figure sheet="wide" title="Ящик скользит вправо"
      desc={`Тяга ${pullN} Н, трение ${friction} Н влево. ${reading}.`}>
      <Prop name="wood-crate" x={origin} y={75} width={2 * halfWidth} />
      <Label x={64} y={22} text={`Трение ${friction} Н`} anchor="middle" color={palette.force} />
      <Label x={222} y={22} text={`Тяга ${pullN} Н`} anchor="middle" color={palette.accent} />
      <g className="forces-vectors">
        <path d={"M" + (origin - halfWidth) + " 75H" + (origin + (pullN ? halfWidth : 0))} fill="none" stroke={palette.paper}
          vectorEffect="non-scaling-stroke" strokeWidth="5" opacity=".8" />
        <Arrow kind="force" from={[origin, 75]} to={[origin - friction * scale, 75]} />
        <Arrow kind="force" from={[origin, 75]} to={[origin + pullN * scale, 75]} color={palette.accent} />
        <ForceOrigin x={origin} y={75} />
      </g>
      <Arrow kind="force" from={[origin, 131]} to={[origin + net * scale, 131]} color={palette.acceleration} />
      <Label x={160} y={165} anchor="middle" weight={650} text={reading} color={palette.acceleration} />
    </Figure>
    {figure.study?.compare && <>
      <ToggleGroup type="single" className="lesson-experiment-options" aria-label="Сила тяги вправо"
        value={String(pullN)} onValueChange={value => value && setPull(Number(value))}>
        {[18, 6, 0].map(n => <ToggleGroupItem key={n} value={String(n)}>{n} Н</ToggleGroupItem>)}
      </ToggleGroup>
      <p className="lesson-experiment-result" aria-live="polite">
        {net > 0 ? "Ящик разгоняется." : net === 0 ? "Скорость сохраняется." : "Ящик замедляется."}
      </p>
    </>}
  </div>;
}

function ForceOrigin({ x, y }) {
  return <circle cx={x} cy={y} r="3" fill={palette.ink} stroke={palette.paper} className={stroke.solid} />;
}

function ForcePairs() {
  return <>
    <Ground from={[13, 110]} to={[147, 110]} color={palette.guide} />
    <Prop name="closed-book" x={80} y={110} width={112} anchor="bottom" />
    <Prop name="closed-book" x={240} y={54} width={112} />
    <Prop name="earth-disk" x={240} y={155} width={56} />
    <Label x={80} y={22} anchor="middle" text="Стол → книга" color={palette.force} />
    <Label x={240} y={22} anchor="middle" text="Земля → книга" color={palette.velocity} />
    <Label x={80} y={206} anchor="middle" text="Книга → стол" color={palette.force} />
    <Label x={240} y={206} anchor="middle" text="Книга → Земля" color={palette.velocity} />
    <Arrow kind="force" from={[80, 110]} to={[80, 66]} />
    <Arrow kind="force" from={[80, 110]} to={[80, 154]} />
    <Arrow kind="force" from={[240, 54]} to={[240, 98]} color={palette.velocity} />
    <Arrow kind="force" from={[240, 155]} to={[240, 111]} color={palette.velocity} />
    <ForceOrigin x={80} y={110} />
    <ForceOrigin x={240} y={54} />
    <ForceOrigin x={240} y={155} />
  </>;
}

function OnBook() {
  return <>
    <Ground from={[36, 122]} to={[284, 122]} color={palette.guide} />
    <Prop name="closed-book" x={160} y={122} width={164} anchor="bottom" />
    <Label x={160} y={22} anchor="middle" text="Стол давит вверх" color={palette.force} />
    <Arrow kind="force" from={[160, 108]} to={[160, 36]} />
    <Arrow kind="force" from={[160, 108]} to={[160, 180]} color={palette.velocity} />
    <ForceOrigin x={160} y={108} />
    <Label x={160} y={206} anchor="middle" text="Земля тянет вниз" color={palette.velocity} />
  </>;
}

export function BookForces() {
  const [mode, setMode] = useState("pair");
  const pair = mode === "pair";
  const reading = pair ? "Слева книга и стол давят друг на друга. Справа книга и Земля притягиваются."
    : "На книгу действуют две силы из разных пар. Их сумма равна нулю.";
  return <div className="forces-study" data-nodrag>
    <Figure sheet="standard" title={pair ? "Две пары сил" : "Силы, приложенные к книге"}
      desc={pair ? "Стол давит на книгу вверх, книга на стол вниз. Земля тянет книгу вниз, книга тянет Землю вверх."
        : "Стол давит на книгу вверх, Земля притягивает её вниз с такой же по модулю силой."}>
      <g key={mode} className="forces-vectors">
        {pair ? <ForcePairs /> : <OnBook />}
      </g>
    </Figure>
    <ToggleGroup type="single" className="lesson-experiment-options" aria-label="Какие силы сравнить"
      value={mode} onValueChange={value => value && setMode(value)}>
      <ToggleGroupItem value="pair">По парам</ToggleGroupItem>
      <ToggleGroupItem value="book">На книгу</ToggleGroupItem>
    </ToggleGroup>
    <p className="lesson-experiment-result" aria-live="polite">{reading}</p>
  </div>;
}
