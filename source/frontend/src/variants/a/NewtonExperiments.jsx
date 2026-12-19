import { useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Observation } from "./Observation";
import { Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Arrow, Figure, Ground, Label, Prop, palette } from "@/lessons/kit";
import "./newton-experiments.css";

const trials = [
  { force: 4, mass: 2 },
  { force: 8, mass: 2 },
  { force: 4, mass: 4 },
];
const numberFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
const number = value => numberFormat.format(value);
const clock = new Intl.NumberFormat("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function CartRun() {
  const [{ trial, take }, setRun] = useState({ trial: trials[0], take: 0 });
  const still = useReducedMotion();
  // Отсчитываем путь по середине тележки. Один шаг шкалы времени равен 0,01 с.
  const pathCm = t => (trial.force / trial.mass) * (t / 100) ** 2 * 50;
  return <div className="cart-study" data-nodrag>
    <Observation key={take} name="Время разгона тележки" duration={2000}
      stops={[0, 10, 20, 25, 30, 40, 50]} max={50} initial={take && still ? 50 : 0}
      startOnMount={take > 0} pauseAt={Math.round}
      reading={t => {
        const tick = Math.round(t);
        return `${clock.format(tick / 100)} с · ${number(pathCm(tick))} см`;
      }}>
      {t => <div className="cart-study-stage" aria-hidden="true">
        <img className="cart-study-lab" src="/art/mechanics/study/cart-lab-800.webp"
          srcSet="/art/mechanics/study/cart-lab-800.webp 800w, /art/mechanics/study/cart-lab-1440.webp 1440w"
          sizes="(max-width: 580px) 90vw, 512px" alt="" width="1440" height="600" draggable="false" />
        <div className="cart-study-travel" style={{ "--distance": pathCm(t) / 50 }}>
          <div className="cart-study-car">
            <img src="/art/lesson-plates/red-cart.webp" width="475" height="176" alt="" draggable="false" />
            {trial.mass === 4 && <img className="cart-study-load" src="/art/lesson-plates/brass-weight.webp" width="486" height="510" alt="" draggable="false" />}
          </div>
        </div>
        <div className="cart-study-scale">
          {[0, 12.5, 25, 37.5, 50].map(cm => <span key={cm}>{number(cm)}</span>)}
        </div>
      </div>}
    </Observation>
    <div role="group" aria-label="Заезды тележки. Выбери строку для запуска">
      <div className="cart-study-grid cart-study-heading" aria-hidden="true">
        <span>Заезд</span><span>Тяга</span><span>Масса</span>
      </div>
      {trials.map((option, i) => {
        const { force, mass } = option;
        const chosen = trial === option;
        const Icon = chosen && take ? RotateCcw : Play;
        return <Button key={force + "-" + mass} type="button" variant="ghost"
          className="cart-study-grid cart-study-option" aria-pressed={chosen}
          aria-label={`Запустить заезд ${i + 1}. Сила ${force} Н, масса ${mass} кг`}
          onClick={() => setRun(previous => ({ trial: option, take: previous.take + 1 }))}>
          <span>{i + 1}</span><span>{force} Н</span><strong>{mass} кг</strong>
          <Icon aria-hidden="true" size={16} />
        </Button>;
      })}
    </div>
  </div>;
}

const cubes = [
  { prop: "pine-cube", label: "Дерево", grams: 60 },
  { prop: "steel-cube", label: "Сталь", grams: 780 },
];
const impulseForce = 0.78;
const contactSeconds = 0.1;

export function PushAndCoast() {
  const speed = time => impulseForce * Math.min(time, contactSeconds) / (cubes[0].grams / 1000);
  // При разгоне средняя скорость равна половине конечной, затем кубик движется равномерно.
  const path = time => speed(time) * (time - Math.min(time, contactSeconds) / 2);
  const end = 20;
  // Показания и сила меняются вместе, в момент отрыва. Между делениями тело движется плавно.
  const release = contactSeconds * 100;
  const dial = tick => tick < release ? Math.min(release - 1, Math.round(tick)) : Math.round(tick);
  return <Observation name="Время с начала толчка" duration={3600} initial={0} max={end} stops={[0, 5, release, 15, end]}
    pauseAt={Math.round} reading={tick => {
      const time = dial(tick) / 100;
      return `${clock.format(time)} с · ${number(speed(time))} м/с · ${number(path(time) * 100)} см`;
    }}>
    {tick => {
      const t = tick / 100;
      const pushing = t < contactSeconds;
      const x = 41 + 238 * path(t) / path(end / 100);
      const label = pushing ? "Палец давит на кубик" : "Палец уже убрали";
      return <Figure sheet="strip" title={label} desc={pushing ? "Кубик разгоняется." : "Кубик скользит с постоянной скоростью."}>
        <Label x={160} y={23} text={label} anchor="middle" />
        <Ground from={[7, 119]} to={[313, 119]} hatch={false} color={palette.guide} />
        <Prop name="pine-cube" x={x} y={119} width={66} anchor="bottom" />
        {pushing && <g>
          <Arrow kind="force" from={[x - 16, 86]} to={[x + 112, 86]} />
          <circle cx={x - 16} cy={86} r="3.5" fill={palette.force} stroke={palette.paper} />
          <Label x={x + 73} y={70} text="0,78 Н" anchor="middle" color={palette.force} />
        </g>}
      </Figure>;
    }}
  </Observation>;
}

function WeighedCube({ x, prop, grams }) {
  return <g>
    <Prop name="table-scale" x={x} y={103} width={148} anchor="top" />
    <Prop name={prop} x={x} y={120} width={66} anchor="bottom" />
    <Label x={x} y={155} anchor="middle" text={grams + " г"} weight={700} halo={false} />
  </g>;
}

export function SteelSections() {
  const [view, setView] = useState("scales");
  const cut = view === "section";
  const message = cut ? "В правом кубике видна полость. Внешние размеры у кубиков одинаковые."
    : "Кубик слева весит 780 г, справа — 624 г. Оба сделаны из одной стали.";
  return <div className="inertia-study" data-nodrag>
    <ToggleGroup type="single" value={view} aria-label="Два стальных образца" onValueChange={value => value && setView(value)}>
      <ToggleGroupItem value="scales">На весах</ToggleGroupItem>
      <ToggleGroupItem value="section">В разрезе</ToggleGroupItem>
    </ToggleGroup>
    <Figure sheet="wide" title={cut ? "Срезы через центры кубиков" : "Два кубика по 100 см³"} desc={message}>
      <g key={view} className="inertia-reading">
        {[80, 240].map((x, i) => <g key={x}>
          <Label x={x} y={23} anchor="middle" text={cut ? (i ? "С полостью" : "Сплошной") : "100 см³"} />
          {cut
            ? <Prop name={i ? "steel-section-hollow" : "steel-section-solid"} x={x} y={105} width={145} />
            : <WeighedCube x={x} prop="steel-cube" grams={i ? 624 : 780} />}
        </g>)}
      </g>
    </Figure>
  </div>;
}

export function CubeInertia() {
  const [mode, setMode] = useState("mass");
  const weighing = mode === "mass";
  const speed = mode === "velocity";
  const values = cubes.map(({ grams }) => speed
    ? impulseForce * contactSeconds / (grams / 1000)
    : impulseForce);
  const reading = index => number(values[index]) + (speed ? " м/с" : " Н");
  const comparison = cubes.map(({ label, grams }, i) => label + ", " + grams + " г" + (weighing ? "" : ", " + reading(i))).join(". ");
  return <div className="inertia-study" data-nodrag>
    <ToggleGroup type="single" value={mode} aria-label="Что сравнить" onValueChange={value => value && setMode(value)}>
      <ToggleGroupItem value="mass">Весы</ToggleGroupItem>
      <ToggleGroupItem value="force" aria-label="Сила толчка">Сила</ToggleGroupItem>
      <ToggleGroupItem value="velocity" aria-label="Скорость через 0,1 с">Скорость</ToggleGroupItem>
    </ToggleGroup>
    <Figure sheet="wide" title={weighing ? "Масса кубов" : speed ? "Скорость через 0,1 с" : "Сила толчка"} desc={comparison}>
      {cubes.map(({ prop, label, grams }, i) => {
        if (weighing) {
          const x = 80 + 160 * i;
          return <g key={prop} className="inertia-reading">
            <Label x={x} y={24} anchor="middle" text={label} />
            <WeighedCube x={x} prop={prop} grams={grams} />
          </g>;
        }
        const y = 44 + 92 * i;
        const length = speed ? 195 * values[i] / values[0] : 132;
        return <g key={prop}>
          <Prop name={prop} x={38} y={y} width={57} />
          <Label x={84} y={y - 12} text={label + " · " + grams + " г"} />
          <g className="inertia-reading" key={mode}>
            <Arrow kind={mode} from={[84, y + 5]} to={[84 + length, y + 5]} />
            <Label x={84} y={y + 31} text={reading(i)} color={speed ? palette.velocity : palette.force} />
          </g>
        </g>;
      })}
    </Figure>
  </div>;
}

export function BrakingTrain() {
  const [view, setView] = useState("platform");
  const passenger = view === "passenger";
  const reading = t => {
    if (t === 0) return passenger ? "До торможения оба неподвижны." : "Столик и пенал едут влево вместе.";
    if (t === 100) return passenger ? "Столик на месте. Пенал скользит влево."
      : "Вагон остановился. Пенал ещё движется влево.";
    return passenger ? "Столик на месте. Пенал скользит влево всё быстрее."
      : "Вагон замедляется. Скорость пенала прежняя.";
  };
  return <div className="frame-study" data-nodrag>
    <ToggleGroup type="single" value={view} aria-label="Откуда смотрим" onValueChange={value => value && setView(value)}>
      <ToggleGroupItem value="platform">С платформы</ToggleGroupItem>
      <ToggleGroupItem value="passenger">Из вагона</ToggleGroupItem>
    </ToggleGroup>
    <Observation name="Ход торможения" initial={0} duration={2800} stops={[0, 25, 50, 75, 100]}
      pauseAt={Math.round} reading={t => `${Math.round(t)} % · ${reading(Math.round(t))}`}>
      {position => {
        // При постоянном ускорении до остановки вагон проходит половину пути пенала.
        // В обоих кадрах расстояние от метки до центра пенала одно и то же.
        const t = position / 100;
        const table = -17 * (2 * t - t ** 2);
        const camera = passenger ? -table : 0;
        const mark = 55 + table + camera;
        return <div className="frame-study-stage" aria-hidden="true">
          <img className="frame-study-coach" src="/art/mechanics/study/coach-window.webp" alt="" draggable="false"
            style={{ left: (table + camera - 7) + "%" }} width="1520" height="563" />
          <span className="frame-study-mark" style={{ left: mark + "%" }} />
          <img className="frame-study-case" src="/art/mechanics/study/zip-case.webp" alt="" draggable="false"
            style={{ left: (55 - 34 * t + camera) + "%" }} width="350" height="84" />
        </div>;
      }}
    </Observation>
  </div>;
}

