import { useState } from "react";
import { Tex, Rich } from "@/components/shared/Tex";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { circuitState } from "@/lib/studyModels";
import { LessonArtwork } from "./LessonArt";

const artFolder = "/art/electricity/heating/";
const stageWidth = 1536;
const stageHeight = 1024;
const voltage = 12;
const seconds = 5;
const resistors = [
  { resistance: 4, tone: "violet" },
  { resistance: 8, tone: "terracotta" },
];
const read = new Intl.NumberFormat("ru", { maximumFractionDigits: 2 }).format;
const artworkSizes = "(max-width: 680px) calc(100vw - 10px), (max-width: 1100px) 70vw, 748px";

function sheetArt(connection, alt) {
  return {
    src: artFolder + "sheet-" + connection + "-1536.webp",
    compact: artFolder + "sheet-" + connection + "-768.webp",
    width: stageWidth,
    height: stageHeight,
    alt,
  };
}

// Positions are registered to the illustration's 1536 × 1024 artboard.
// The schematic shares the resistor centers so the measurements stay in place.
const sheet = {
  series: {
    art: sheetArt("series", "Два резистора стоят на одном проводе, который замыкается через источник."),
    devices: [[530, 362], [1024, 362]],
    readings: [[530, 242], [1024, 242]],
    placements: ["Слева", "Справа"],
    source: [735, 747],
    leads: "M615 654H275Q164 654 164 544V464Q164 361 275 361H408 M652 361H902 M1147 361H1262Q1367 361 1367 464V544Q1367 654 1262 654H855",
  },
  parallel: {
    art: sheetArt("parallel", "Резисторы стоят на двух ветвях, подключённых к общим узлам с обеих сторон."),
    devices: [[765, 299], [765, 499]],
    readings: [[765, 184], [765, 408]],
    placements: ["Верхняя ветвь", "Нижняя ветвь"],
    source: [735, 806],
    leads: "M615 654H290V416H366V299H643 M887 299H1165V416H1250V654H855 M366 416V499H643 M887 499H1165V416",
    junctions: [[366, 416], [1165, 416]],
  },
};
const deviceWidth = 244;
const deviceHeight = 96;

function position([x, y]) {
  return { left: (x / stageWidth * 100) + "%", top: (y / stageHeight * 100) + "%" };
}

function ConnectionSymbol({ parallel }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {parallel ? <>
      <path d="M2 12h3V7h4m6 0h4v5h3M5 12v5h4m6 0h4v-5" />
      <rect x="9" y="4.5" width="6" height="5" rx="1" />
      <rect x="9" y="14.5" width="6" height="5" rx="1" />
    </> : <>
      <path d="M2 12h4m5 0h2m5 0h4" />
      <rect x="6" y="9" width="5" height="6" rx="1" />
      <rect x="13" y="9" width="5" height="6" rx="1" />
    </>}
  </svg>;
}

function CircuitDiagram({ drawing }) {
  return <svg className="heating-circuit" viewBox={"0 0 " + stageWidth + " " + stageHeight}
    role="img" aria-label={"Электрическая схема. " + drawing.art.alt}>
    <g className="heating-symbols">
      <path d={drawing.leads + " M615 654H705 M705 603V701 M755 622V682 M755 654H855"} />
      {drawing.devices.map(([x, y], index) => (
        <rect key={resistors[index].resistance} data-tone={resistors[index].tone}
          x={x - deviceWidth / 2} y={y - deviceHeight / 2} width={deviceWidth} height={deviceHeight} rx="9" />
      ))}
      {drawing.junctions?.map(([x, y]) => <circle key={x} cx={x} cy={y} r="12" />)}
    </g>
  </svg>;
}

function CircuitSurface({ connection, schematic, measurements }) {
  const drawing = sheet[connection];
  return <div id="heating-surface" className="heating-setup">
    <div className="heating-surface" data-view={schematic ? "schematic" : "painted"}>
      <div className="heating-plates" hidden={schematic}>
        {Object.entries(sheet).map(([mode, { art }]) => (
          <LessonArtwork key={mode} art={art} className={mode === connection ? "heating-plate-visible" : "heating-plate-hidden"}
            sizes={artworkSizes} decorative={mode !== connection} />
        ))}
      </div>
      {schematic && <CircuitDiagram drawing={drawing} />}
      <span className="heating-source-label" style={position(schematic ? [735, 742] : drawing.source)}>
        {schematic ? voltage + "\u00a0В" : "+ " + voltage + "\u00a0В −"}
      </span>
    </div>
    <dl className="heating-measurements">
      {measurements.map(({ resistance, tone, power, heat }, index) => (
        <div key={resistance} data-tone={tone}>
          <dt className="heating-resistance" style={position(drawing.devices[index])}>
            {resistance} Ом <span className="heating-placement">{drawing.placements[index]}</span>
          </dt>
          <dd className="heating-values" style={position(drawing.readings[index])}>
            <strong>{read(heat)} Дж</strong><span>{read(power)} Вт</span>
          </dd>
        </div>
      ))}
    </dl>
  </div>;
}

export function HeatingStudy({ heading, conditions, note, children }) {
  const [connection, setConnection] = useState("series");
  const [schematic, setSchematic] = useState(false);
  const parallel = connection === "parallel";
  const { i1, i2, u1, u2 } = circuitState(voltage, resistors[0].resistance, resistors[1].resistance, parallel);
  const powers = [i1 * u1, i2 * u2];
  const measurements = resistors.map((part, index) => ({
    ...part, power: powers[index], heat: powers[index] * seconds,
  }));
  const hotter = measurements[0].heat > measurements[1].heat ? measurements[0] : measurements[1];

  return <div className="heating-study">
    <header className="heating-heading">{heading}</header>
    <figure className="heating-experiment" data-nodrag aria-label="Опыт с двумя резисторами">
      <div className="heating-actions">
        <ToggleGroup type="single" value={connection} onValueChange={value => value && setConnection(value)}
          className="heating-route-switch" aria-label="Соединение резисторов">
          <ToggleGroupItem value="series" aria-label="Последовательно, цепочка">
            <ConnectionSymbol parallel={false} />Цепочка
          </ToggleGroupItem>
          <ToggleGroupItem value="parallel" aria-label="Параллельно, две ветви">
            <ConnectionSymbol parallel />Две ветви
          </ToggleGroupItem>
        </ToggleGroup>
        <Button type="button" variant="ghost" className="heating-link heating-view-toggle"
          aria-controls="heating-surface" onClick={() => setSchematic(value => !value)}>
          {schematic ? "К установке" : "Схема"}
        </Button>
      </div>
      <CircuitSurface connection={connection} schematic={schematic} measurements={measurements} />
      <figcaption className="heating-cause">
        <div aria-live="polite" aria-atomic="true">
          <h3>{parallel ? "По " + voltage + "\u00a0В в каждой ветви" : "Через оба идёт " + read(i1) + "\u00a0А"}</h3>
          <p>{parallel
            ? <>Через резистор 4 Ом идёт {read(i1)} А, через 8 Ом — {read(i2)} А. При общем напряжении больший ток даёт больше мощности.</>
            : <>У резистора {hotter.resistance} Ом вдвое больше сопротивление. При том же токе он выделяет вдвое больше теплоты за {seconds} с.</>}</p>
          <Tex className="heating-equation" tex={parallel ? "P=\\frac{U^2}{R}" : "P=I^2R"} />
          <span className="sr-only">{measurements.map(({ resistance, power, heat }) =>
            resistance + " Ом: " + read(heat) + " Дж и " + read(power) + " Вт.").join(" ")}</span>
        </div>
      </figcaption>
    </figure>
    <div className="heating-notes">
      <section aria-label="Расчёт теплоты">
        <h3>От ваттов к джоулям</h3>
        <p>Мощность показывает, сколько энергии выделяется за секунду. Чтобы получить теплоту за весь опыт, умножь мощность на время. <Tex tex="Q=Pt" />.</p>
        <p className="heating-calculation">{read(hotter.power)} Вт × {seconds} с = {read(hotter.heat)} Дж</p>
        {children}
      </section>
      <section aria-label="Условия опыта">
        <h3>Условия опыта</h3>
        <p><Rich text={conditions} /></p>
        {note && <p><Rich text={note} /></p>}
      </section>
    </div>
  </div>;
}

