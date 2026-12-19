import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import "./nucleus-study.css";

const isotopeNames = ["Водород-1", "Дейтерий", "Тритий"];
const particleSlots = [
  { id:"proton", art:"proton", charge:"+", x:-21, y:-15 },
  { id:"neutron-one", art:"neutron", charge:"0", x:19, y:-15 },
  { id:"neutron-two", art:"neutron", charge:"0", x:-1, y:24 },
];
const tileArt = "/art/quantum/study/nucleon-";

export function NuclideSymbol({ symbol, nucleons, charge }) {
  return <span className="nuclide-symbol" aria-hidden="true">
    <span className="nuclide-indices">
      <span data-mass-number>{nucleons}</span>
      <span data-charge-number>{charge}</span>
    </span>
    <span className="nuclide-element">{symbol}</span>
  </span>;
}

export function HydrogenIsotopes() {
  const [neutrons, setNeutrons] = useState(0);
  const nucleons = neutrons + 1;
  return <div className="isotope-study" data-nodrag>
    <ToggleGroup type="single" value={String(neutrons)} onValueChange={value => { if (value) setNeutrons(Number(value)); }}
      aria-label="Изотоп водорода" className="lesson-experiment-options isotope-choices">
      {isotopeNames.map((name, index) => <ToggleGroupItem key={name} value={String(index)}>{name}</ToggleGroupItem>)}
    </ToggleGroup>
    <div className="isotope-observation">
      <div className="isotope-model" aria-hidden="true">
        <div className="isotope-tiles">
          {particleSlots.map(({ id, art, charge, x, y }, index) => {
            const visible = index < nucleons;
            return <div className="isotope-tile" key={id} data-visible={visible}
              style={{ "--tile-x": `${x}%`, "--tile-y": `${y + (visible ? 0 : 12)}%` }}>
              <img src={tileArt + art + ".webp"} alt="" width="196" height="196" draggable="false" />
              <span>{charge}</span>
            </div>;
          })}
        </div>
        <NuclideSymbol symbol="H" nucleons={nucleons} charge={1} />
      </div>
      <div className="isotope-counts" role="status">
        <dl aria-label={isotopeNames[neutrons]}>
          <div><dt>Нуклоны (A)</dt><dd>{nucleons}</dd></div>
          <div><dt>Протоны (Z)</dt><dd>1</dd></div>
          <div><dt>Нейтроны (N)</dt><dd>{neutrons}</dd></div>
        </dl>
      </div>
    </div>
  </div>;
}

const massLabel = value => value.toLocaleString("ru", { minimumFractionDigits:3, maximumFractionDigits:3 });

export function MassDifference({ figure }) {
  const resultId = useId();
  const [differenceVisible, setDifferenceVisible] = useState(false);
  const { proton, neutron, deuteron } = figure.study;
  const freeMass = proton + neutron;
  const difference = massLabel(freeMass - deuteron);
  return <div className="mass-difference" data-nodrag>
    <p className="mass-comparison-units" id={resultId + "-units"}>Масса, МэВ/c²</p>
    <dl className="mass-comparison" aria-labelledby={resultId + "-units"}>
      <div><dt>Протон</dt><dd>{massLabel(proton)}</dd></div>
      <div><dt>Нейтрон</dt><dd>{massLabel(neutron)}</dd></div>
      <div className="free-mass"><dt>Сумма масс нуклонов</dt><dd>{massLabel(freeMass)}</dd></div>
      <div><dt>Ядро дейтерия</dt><dd>{massLabel(deuteron)}</dd></div>
    </dl>
    <Button type="button" variant="secondary" className="mass-difference-button"
      aria-expanded={differenceVisible} aria-controls={resultId}
      onClick={() => setDifferenceVisible(value => !value)}>
      {differenceVisible ? "Скрыть разность" : "Найти разность"}
    </Button>
    <div className="mass-gap" id={resultId} aria-live="polite">
      {differenceVisible && <>
        <p className="mass-equation">
          <span>{massLabel(freeMass)}</span>{" "}
          <span>− {massLabel(deuteron)}</span>{" "}
          <strong>= {difference} МэВ/c²</strong>
        </p>
        <p>Для разделения ядра нужно <b>{difference} МэВ</b>.</p>
      </>}
    </div>
  </div>;
}
