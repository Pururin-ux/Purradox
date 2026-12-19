import { useId, useState } from "react";
import { Check, MoveHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { harmonicState } from "@/lib/studyModels";
import { NuclideSymbol } from "./NucleusStudy";
import { SpringStand } from "./OscillationStudies";

const amplitude = 12;
const period = 2;
const verticalFraction = x => 50 - 40 * x / amplitude;
const markedMoments = [
  ["0", "0"],
  ["T/4", "¼T"],
  ["T/2", "½T"],
  ["3T/4", "¾T"],
  ["T", "T"],
];
const positionCurve = Array.from({ length: 101 }, (_, sample) => {
  const { x } = harmonicState(amplitude, period, sample * period / 100);
  return `${sample},${verticalFraction(x).toFixed(3)}`;
}).join(" ");

function formattedSigned(value) {
  const rounded = Number(value.toFixed(1));
  if (rounded === 0) return "0";
  const magnitude = Math.abs(rounded).toLocaleString("ru");
  return (rounded < 0 ? "−" : "+") + magnitude;
}

function PositionCurve({ position, sample }) {
  return <div className="harmonic-curve" aria-hidden="true">
    <span className="harmonic-axis-name">Смещение</span>
    <div className="harmonic-plot">
      <div className="harmonic-ticks"><span>+A</span><span>0</span><span>−A</span></div>
      <div className="harmonic-paper" style={{ "--phase-x": sample + "%", "--phase-y": verticalFraction(position) + "%" }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path className="harmonic-gridline" d="M0 50H100 M0 0V100 M25 0V100 M50 0V100 M75 0V100 M100 0V100"
            vectorEffect="non-scaling-stroke" />
          <polyline className="harmonic-position-line" points={positionCurve} vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="harmonic-cursor" />
        <span className="harmonic-marker" />
      </div>
      <div className="harmonic-time-ticks"><span>0</span><span>T/2</span><span>T</span></div>
    </div>
  </div>;
}

export function HarmonicTrack() {
  const [sample, setSample] = useState(0);
  const title = useId(), scrubLabel = useId();
  const time = sample * period / 100;
  const { x, v } = harmonicState(amplitude, period, time);
  const stopped = Math.abs(v) < 0.05;
  const direction = stopped ? "в крайней точке" : v > 0 ? "вправо" : "влево";
  const velocityFraction = stopped ? 0 : v / (amplitude * 2 * Math.PI / period);
  const timeLabel = time.toLocaleString("ru", { maximumFractionDigits: 2 }) + " с";
  const position = formattedSigned(x);
  const speed = formattedSigned(v);

  return <section className="harmonic-study" data-nodrag aria-labelledby={title}>
    <h3 id={title}>Грузик на пружине</h3>
    <p className="harmonic-setup">Амплитуда 12 см · период 2 с</p>
    <div className="harmonic-assembly">
      <SpringStand positionFraction={x / amplitude} velocityFraction={velocityFraction} />
      <PositionCurve position={x} sample={sample} />
    </div>
    <div className="harmonic-readings">
      <div><span>Смещение</span><b>{position} см</b></div>
      <div><span>Скорость</span><b>{speed} см/с</b><span>· {direction}</span></div>
    </div>
    <div className="harmonic-time"><span id={scrubLabel}><MoveHorizontal aria-hidden="true" /> Время от старта</span><b>{timeLabel}</b></div>
    <Slider className="harmonic-slider" value={[sample]} min={0} max={100} step={1} onValueChange={([value]) => setSample(value)}
      thumbProps={{ "aria-labelledby": scrubLabel, "aria-valuetext": `${timeLabel}, смещение ${position} см, скорость ${speed} см/с, ${direction}` }} />
    <RadioGroup className="harmonic-moments" aria-label="Отметки на графике" value={String(sample)}
      onValueChange={value => setSample(Number(value))}>
      {markedMoments.map(([moment, label], i) => <RadioGroupItem key={moment} value={String(25 * i)}
        aria-label={moment}>{label}</RadioGroupItem>)}
    </RadioGroup>
  </section>;
}

const reactionPieces = [
  { symbol: "Al", nucleons: 27, charge: 13 },
  { symbol: "He", nucleons: 4, charge: 2 },
  { symbol: "P", nucleons: 30, charge: 15 },
];
const candidates = [
  { name: "Протон", symbol: "H", nucleons: 1, charge: 1 },
  { name: "Нейтрон", symbol: "n", nucleons: 1, charge: 0 },
  { name: "Альфа-частица", ...reactionPieces[1] },
];
const decayCases = [
  {
    key: "alpha", label: "α", name: "Альфа-распад",
    source: { name: "Уран", symbol: "U", nucleons: 238, charge: 92 },
    daughter: { name: "Торий", symbol: "Th", nucleons: 234, charge: 90 },
    release: "Ядро гелия (2 протона и 2 нейтрона)",
    emitted: { symbol: "He", nucleons: 4, charge: 2 },
  },
  {
    key: "beta", label: "β⁻", name: "Бета-минус-распад",
    source: { name: "Углерод", symbol: "C", nucleons: 14, charge: 6 },
    daughter: { name: "Азот", symbol: "N", nucleons: 14, charge: 7 },
    release: "Электрон и электронное антинейтрино",
    emitted: { symbol: "e", nucleons: 0, charge: "−1" },
  },
  {
    key: "gamma", label: "γ", name: "Гамма-переход",
    source: { name: "Барий", symbol: "Ba", nucleons: 137, charge: 56, excited: true },
    daughter: { name: "Барий", symbol: "Ba", nucleons: 137, charge: 56 },
    release: "Фотон",
  },
];

function DecayNucleus({ nucleus, label }) {
  return <div className="decay-nucleus">
    <span>{label}</span>
    <div className="decay-symbol" aria-hidden="true"><NuclideSymbol {...nucleus} />{nucleus.excited && <sup>*</sup>}</div>
    <b>{nucleus.name}</b>
    {nucleus.excited && <small>возбуждён</small>}
  </div>;
}

export function DecayProducts() {
  const [mode, setMode] = useState(decayCases[0].key);
  const { source, daughter, release, emitted } = decayCases.find(item => item.key === mode);
  const rows = [
    { name:"Нуклоны, A", before:source.nucleons, after:daughter.nucleons },
    { name:"Протоны, Z", before:source.charge, after:daughter.charge },
  ];
  return <div className="decay-workbench" data-nodrag>
    <ToggleGroup type="single" value={mode} onValueChange={value => value && setMode(value)} aria-label="Тип превращения"
      className="decay-mode">
      {decayCases.map(item => <ToggleGroupItem key={item.key} value={item.key} aria-label={item.name}>{item.label}</ToggleGroupItem>)}
    </ToggleGroup>
    <div aria-live="polite" aria-atomic="true">
      <div className="decay-nuclei">
        <DecayNucleus nucleus={source} label="До" /><span className="decay-arrow" aria-hidden="true">→</span><DecayNucleus nucleus={daughter} label="После" />
      </div>
      <div className="decay-release">
        <span className="decay-emission" aria-hidden="true">
          {emitted ? <NuclideSymbol {...emitted} /> : "γ"}
          {mode === "beta" && <><span>+</span><span className="decay-antineutrino"><span>ν</span><sub>e</sub></span></>}
        </span>
        <span>{release}</span>
      </div>
      <dl className="decay-counts">
        {rows.map(row => <div key={row.name}>
          <dt>{row.name}</dt>
          <dd aria-label={`Было ${row.before}, стало ${row.after}`}>{row.before}<span aria-hidden="true">→</span>{row.after}</dd>
        </div>)}
      </dl>
    </div>
  </div>;
}

function ReactionEquation({ first, incoming, product, answer, label }) {
  return <div className="reaction-equation" role="img" aria-label={label}>
    <span className="reaction-side" aria-hidden="true"><NuclideSymbol {...first} /><span>+</span><NuclideSymbol {...incoming} /></span>
    <span aria-hidden="true">→</span>
    <span className="reaction-side" aria-hidden="true">
      <NuclideSymbol {...product} /><span>+</span>{answer ? <NuclideSymbol {...answer} /> : <span>?</span>}
    </span>
  </div>;
}

const nitrogen = { symbol:"N", nucleons:14, charge:7 };
const oxygen = { symbol:"O", nucleons:17, charge:8 };

export function NuclearBalance() {
  const [revealed, setRevealed] = useState(false);
  const suffix = revealed ? "1" : "?";
  return <div className="nitrogen-example" data-nodrag>
    <ReactionEquation first={nitrogen} incoming={reactionPieces[1]} product={oxygen}
      answer={revealed ? candidates[0] : null}
      label={revealed ? "Азот-14 и гелий-4 дают кислород-17 и протон." : "Азот-14 и гелий-4 дают кислород-17 и неизвестную частицу."} />
    <dl className="nitrogen-checks">
      <div><dt>Нуклоны</dt><dd>14 + 4 = 17 + {suffix}</dd></div>
      <div><dt>Заряд в единицах e</dt><dd>7 + 2 = 8 + {suffix}</dd></div>
    </dl>
    <div className="nitrogen-actions">
      <Button type="button" variant="secondary" className="nitrogen-reveal" onClick={() => setRevealed(value => !value)}>
        {revealed ? "Скрыть ответ" : "Показать частицу"}
      </Button>
      <span role="status">{revealed ? "Протон" : ""}</span>
    </div>
  </div>;
}

export function ReactionEnergyChange() {
  const [products, setProducts] = useState("lighter");
  const released = products === "lighter";
  const before = 53;
  const after = released ? 83 : 23;
  const arrowBase = after + (released ? -6 : 6);
  return <div className="reaction-energy-change" data-nodrag>
    <p>Что произошло с суммой масс частиц?</p>
    <ToggleGroup type="single" value={products} onValueChange={value => { if (value) setProducts(value); }}
      aria-label="Суммарная масса продуктов" className="lesson-experiment-options">
      <ToggleGroupItem value="lighter">Уменьшилась</ToggleGroupItem>
      <ToggleGroupItem value="heavier">Увеличилась</ToggleGroupItem>
    </ToggleGroup>
    <svg viewBox="0 0 310 120" aria-hidden="true">
      <text x="12" y="13">Энергия покоя, условная шкала</text>
      <path d="M18 94V24m-4 5 4-5 4 5" className="reaction-energy-axis" />
      <path d={`M125 ${before}H155M155 ${after}H186`} className="reaction-energy-guide" />
      <path d={`M42 ${before}H125`} className="reaction-energy-before" />
      <path d={`M186 ${after}H269`} className="reaction-energy-after" />
      <path d={`M155 ${before}V${after}M150 ${arrowBase}l5 ${after - arrowBase} 5 ${arrowBase - after}`} className="reaction-energy-arrow" />
      <text x="83" y="113" textAnchor="middle">До реакции</text>
      <text x="228" y="113" textAnchor="middle">После</text>
    </svg>
    <p role="status">{released
      ? <><strong>Q &gt; 0.</strong> Энергия выделяется.</>
      : <><strong>Q &lt; 0.</strong> Энергия поглощается.</>}</p>
  </div>;
}

export function ReactionLedger() {
  const title = useId();
  const [choice, setChoice] = useState("");
  const particle = candidates.find(candidate => candidate.name === choice);
  const rows = [
    { key: "nucleons", label: "Нуклоны", letter: "A" },
    { key: "charge", label: "Заряд в единицах e", letter: "Z" },
  ].map(row => {
    const [a, b, c] = reactionPieces.map(piece => piece[row.key]);
    return { ...row, total: a + b, known: c, candidate: particle?.[row.key] };
  });
  const balanced = particle !== undefined && rows.every(row => row.total === row.known + row.candidate);
  const [aluminum, helium, phosphorus] = reactionPieces;
  return <section className="reaction-ledger" aria-labelledby={title} data-nodrag>
    <h3 id={title}>Теперь попробуй с алюминием</h3>
    <p className="reaction-question">Уже известно, что образовалось ядро фосфора. Какая ещё частица вылетела?</p>
    <ReactionEquation first={aluminum} incoming={helium} product={phosphorus} answer={particle}
      label={`Исходные ядра: алюминий-27 и гелий-4. Продукты на схеме: фосфор-30 и ${particle?.name.toLowerCase() ?? "неизвестная частица"}.`} />
    <ToggleGroup type="single" className="reaction-candidates" aria-label="Пропущенная частица" value={choice} onValueChange={setChoice}>
      {candidates.map(candidate => <ToggleGroupItem value={candidate.name} key={candidate.name}>
        <NuclideSymbol {...candidate} />
        <span>{candidate.name}</span>
      </ToggleGroupItem>)}
    </ToggleGroup>
    <dl className="reaction-rows" aria-live="polite">
      {rows.map(row => {
        const matches = row.total === row.known + row.candidate;
        return <div key={row.key} data-match={particle && matches}>
          <dt><b>{row.letter}</b> {row.label}</dt>
          <dd><span>{row.total} {particle && !matches ? "≠" : "="} {row.known} + {row.candidate ?? "?"}</span>
            {particle && (matches ? <Check aria-label="Сходится" role="img" /> : <X aria-label="Расходится" role="img" />)}
          </dd>
        </div>;
      })}
    </dl>
    <p className="reaction-result" role="status">{balanced ? "Оба баланса сошлись. Вылетел нейтрон." : "Проверь, совпадают ли обе суммы до и после реакции."}</p>
  </section>;
}
