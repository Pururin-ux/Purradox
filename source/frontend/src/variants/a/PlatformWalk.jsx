import { memo, useId } from "react";
import { Arrow, Figure, Label, linear, palette, stroke } from "@/lessons/kit";
import { Observation } from "./Observation";

const lamp = 12, bench = 5;
const arrival = 6, departure = 9, end = 16;
const outward = lamp / arrival, returning = (bench - lamp) / (end - departure);
const timeAt = percent => percent * end / 100;
const percentAt = seconds => seconds * 100 / end;
const stops = [0, 3, arrival, departure, 12, end].map(percentAt);
const decimal = new Intl.NumberFormat("ru", { maximumFractionDigits: 1 }).format;

function walkAt(t) {
  const out = outward * Math.min(t, arrival);
  const back = returning * Math.max(0, t - departure);
  return { x: out + back, path: out - back };
}

function reading(percent) {
  const t = Math.round(timeAt(percent) * 10) / 10;
  const { x, path } = walkAt(t);
  return `${decimal(t)} с · координата ${decimal(x)} м\nПройдено ${decimal(path)} м`;
}

// Ось платформы привязана к центру двери и стойке фонаря в оригинале 2172 × 724.
// При таком масштабе отметка 5 м приходится на середину скамейки.
const onPlatform = linear(0, lamp, 320 * 195 / 2172, 320 * 2023 / 2172);
const Platform = memo(function Platform() {
  const mask = useId();
  return <>
    <defs>
      <clipPath id={mask}><rect width="320" height={320 / 3} rx="13" /></clipPath>
    </defs>
    <image href="/art/lesson-plates/platform-scarf-v1.webp" width="320" height={320 / 3}
      clipPath={`url(#${mask})`} />
    {[0, bench, lamp].map(x => <g key={x}>
      <path d={`M${onPlatform(x)} 101v9`} className={stroke.line} stroke={palette.muted} />
      <Label x={onPlatform(x)} y={128} text={x + " м"} anchor="middle" halo={false} />
    </g>)}
  </>;
});

function PlatformRoute({ t }) {
  const at = onPlatform(walkAt(t).x);
  const reach = onPlatform(walkAt(Math.min(t, arrival)).x);
  const trace = `M${onPlatform(0)} 89H${reach}`;
  return <Figure sheet="strip" tone="cream" title="Прогулка по платформе"
    desc="Дверь у нуля, скамейка на отметке 5 м, фонарь на 12 м. На обратном пути пунктир отмечает участок, пройденный дважды.">
    <Platform />
    <path d={trace} className={stroke.bold} stroke={palette.ink} opacity=".68" />
    <path d={trace} className={stroke.line} stroke={palette.warm} />
    {t > departure && <path d={`M${reach} 89H${at}`} className={`${stroke.bold} ${stroke.dash}`} stroke={palette.ink} />}
    <g transform={`translate(${at} 89)`}>
      <circle r="10" fill={palette.warm} opacity=".38" />
      <circle r="5" fill={palette.paper} stroke={palette.ink} className={stroke.solid} />
    </g>
  </Figure>;
}

const timeX = linear(0, end, 46, 270);
const positionY = linear(0, lamp, 86, 27);
const speedY = linear(0, outward, 170, 130);
const marks = [0, arrival, departure, end];
const times = marks.map(timeX);
const [startX, stopX, goX, finishX] = times;

const WalkCurves = memo(function WalkCurves() {
  const p = positionY, v = speedY;
  return <>
    <path d={times.slice(1).map(x => `M${x} 30V${v(returning)}`).join("")}
      className={`${stroke.hair} ${stroke.dash}`} stroke={palette.grid} />
    <path d={`M${startX} ${p(lamp)}H${stopX}M${startX} ${p(bench)}H${finishX}`} className={stroke.hair} stroke={palette.grid} />
    <Arrow from={[startX,p(0)]} to={[startX,9]} color={palette.guide} />
    <Arrow from={[startX,p(0)]} to={[307,p(0)]} color={palette.guide} />
    <Arrow from={[startX,v(returning)+4]} to={[startX,104]} color={palette.guide} />
    <Arrow from={[startX,v(0)]} to={[307,v(0)]} color={palette.guide} />
    <Label x={66} y={16} text="$x$, м" size="small" />
    <Label x={66} y={115} text="$v_x$, м/с" size="small" />
    <Label x={314} y={76} anchor="end" text="$t$, с" size="small" />
    <Label x={314} y={160} anchor="end" text="$t$, с" size="small" />
    {[0,bench,lamp].map(x => <Label x={32} y={p(x)+5} key={x} anchor="end" text={String(x)} size="small" />)}
    {[outward,0,returning].map(u => <Label x={32} y={v(u)+5} key={u} anchor="end"
      text={String(u).replace("-", "−")} size="small" />)}
    {marks.map((t,i) => <Label key={t} x={times[i]} y={210} anchor="middle" text={String(t)} size="small" />)}
    <path d={`M${startX} ${p(0)}L${stopX} ${p(lamp)}H${goX}L${finishX} ${p(bench)}`}
      className={stroke.bold} stroke={palette.accent} />
    <path d={`M${startX} ${v(outward)}H${stopX}M${stopX} ${v(0)}H${goX}M${goX} ${v(returning)}H${finishX}`}
      className={stroke.bold} stroke={palette.velocity} />
  </>;
});

function WalkPlots({ t }) {
  const at = timeX(t);
  const v = t < arrival ? outward : t < departure ? 0 : returning;
  return <Figure sheet="standard" tone="cream" title="Какая часть пути уже пройдена"
    desc="Сверху координата возрастает от нуля до 12 м за 6 с, до 9 с не меняется, затем убывает до 5 м к 16 с. Снизу проекции скорости на трёх участках равны 2, 0 и минус 1 м/с.">
    <rect x={startX} y={speedY(outward)} width={Math.min(at,stopX)-startX} height={speedY(0)-speedY(outward)} fill={palette.accentSoft} />
    <rect x={goX} y={speedY(0)} width={Math.max(0,at-goX)} height={speedY(returning)-speedY(0)} fill={palette.warm} opacity=".65" />
    <path d={`M${at} 24V90M${at} 124V194`} className={`${stroke.line} ${stroke.dot}`} stroke={palette.ink} />
    <WalkCurves />
    <circle cx={at} cy={positionY(walkAt(t).x)} r="5" fill={palette.accent} stroke={palette.paper} />
    <circle cx={at} cy={speedY(v)} r="5" fill={palette.velocity} stroke={palette.paper} />
  </Figure>;
}

export function PlatformWalk({ figure }) {
  const chart = figure.kind === "walk-plots";
  const Scene = chart ? WalkPlots : PlatformRoute;
  return <Observation name={chart ? "Время на двух графиках" : "Время прогулки"}
    duration={end * 1000} stops={stops} step={percentAt(0.5)} initial={chart ? 100 : 0} reading={reading}>
    {value => <Scene t={timeAt(value)} />}
  </Observation>;
}
