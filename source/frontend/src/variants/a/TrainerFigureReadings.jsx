export function EnergyTransfer() {
  return <dl className="trainer-energy-transfer">
    <div><dt>На вершине</dt><dd><b>50 Дж</b> за счёт высоты</dd></div>
    <div><dt>Пружина сжата</dt><dd><b>50 Дж</b> в пружине</dd></div>
  </dl>;
}

export function IonizationBudget({ photonEnergy, ionizationEnergy }) {
  const kineticEnergy = photonEnergy - ionizationEnergy;
  const eV = energy => energy.toLocaleString("ru", { maximumFractionDigits:2 }) + " эВ";
  return <div className="trainer-ionization">
    <p>Энергия фотона <strong>{eV(photonEnergy)}</strong></p>
    <div className="trainer-ionization-bar" aria-hidden="true">
      <span style={{ flex:ionizationEnergy }} /><span style={{ flex:kineticEnergy }} />
    </div>
    <dl>
      <div><dt>От связанного уровня до нуля</dt><dd>{eV(ionizationEnergy)}</dd></div>
      <div><dt>Кинетическая энергия электрона</dt><dd>{eV(kineticEnergy)}</dd></div>
    </dl>
  </div>;
}

export function DecayTimeline({ elapsed, series }) {
  const shortest = Math.min(...series.map(item => item.period));
  const points = elapsed / shortest + 1;
  const total = series.reduce((sum, item) => sum + item.activity * 2 ** (-elapsed / item.period), 0);
  return <div className="trainer-decay-timeline">
    {series.map(({ name, period, activity }) => <section key={name} className="trainer-decay-series" aria-label={name}>
      <h4>{name} <span>T = {period} ч</span></h4>
      <ol className="trainer-decay-timepoints" style={{ "--timepoints": points }}>
        {Array.from({ length: Math.floor(elapsed / period) + 1 }, (_, index) => {
          const hour = period * index;
          return <li key={hour} style={{ gridColumn: hour / shortest + 1 }}>
            <span>{hour} ч</span><strong>{activity * 2 ** -index} Бк</strong>
          </li>;
        })}
      </ol>
    </section>)}
    <p className="trainer-decay-total">Вместе через {elapsed} ч <strong>{total} Бк</strong></p>
  </div>;
}

export const rodForces = [
  { x: 27, name: "Левый груз", force: 120, arm: "0,5 м", moment: "+60", color: "amber" },
  { x: 144, name: "Тяжесть стержня", force: 60, arm: "0,5 м", moment: "−30", color: "plum" },
  { x: 261, name: "Правый груз", force: 20, arm: "1,5 м", moment: "−30", color: "plum" },
];

export function RodBalanceReadings() {
  return <dl className="trainer-rod-readings">
    {rodForces.map(({ name, force, arm, moment }) => <div key={name}>
      <dt>{name}</dt><dd><span>{force} Н × {arm}</span> <strong>{moment} Н·м</strong></dd>
    </div>)}
  </dl>;
}
