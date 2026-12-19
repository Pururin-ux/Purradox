import { useState } from "react";
import { useStudyValue } from "@/lib/useStudyValue";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import "./half-life-study.css";

const periodMarks = ["0", "T", "2T", "3T"];
const meanReading = new Intl.NumberFormat("ru", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const populationAt = (initial, periods) => initial * 2 ** -periods;
const newSample = size => Array.from({ length: size }, () => Math.random());
const chartWidth = 288, chartHeight = 148, baseline = 140;
const plotX = periods => 16 + 80 * periods;
const plotY = fraction => baseline - 112 * fraction;
const meanCurve = Array.from({ length: 61 }, (_, index) => {
  const periods = index / 20;
  return `${plotX(periods)},${plotY(populationAt(1, periods))}`;
}).join(" ");

export function HalfLife({ figure }) {
  const sampleSize = figure.sampleSize ?? 24;
  const [periods, setPeriods] = useState(0);
  const [sample, setSample] = useState(() => newSample(sampleSize));
  const elapsed = useStudyValue(periods, 850, "linear");
  const fraction = populationAt(1, elapsed);
  const mean = sampleSize * fraction;
  const remaining = sample.filter(rank => rank < fraction).length;
  const time = periodMarks[periods];
  const pointX = plotX(elapsed), pointY = plotY(fraction);
  return <div className="half-life-study" data-nodrag>
    <div className="half-life-time">
      <span>Прошедшее время · {elapsed === periods ? time : elapsed.toFixed(1).replace(".", ",") + "T"}</span>
      <ToggleGroup type="single" value={String(periods)} aria-label="Прошедшее время" onValueChange={value => {
        if (value) setPeriods(Number(value));
      }}>
        {periodMarks.map((label, index) => <ToggleGroupItem key={label} value={String(index)}>{label}</ToggleGroupItem>)}
      </ToggleGroup>
    </div>
    <div className="half-life-observations">
      <div className="half-life-trial">
        <h3>Одна проба</h3>
        <p><strong data-remaining-count>{remaining}</strong> из {sampleSize}</p>
        <div className="half-life-dots" aria-hidden="true">
          {sample.map((rank, index) => <span key={index} data-remaining={rank < fraction} />)}
        </div>
        <Button type="button" variant="secondary" className="half-life-new" onClick={() => setSample(newSample(sampleSize))}>
          Другая проба
        </Button>
      </div>
      <div className="half-life-mean">
        <h3>Среднее по многим пробам</h3>
        <p><strong data-mean-count>{meanReading.format(mean)}</strong> из {sampleSize}</p>
        <div className="half-life-chart">
          <div className="half-life-chart-quantity" aria-hidden="true"><span style={{ top: `${plotY(1) / chartHeight * 100}%` }}>{sampleSize}</span></div>
          <svg className="half-life-curve" viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img"
            aria-label="Кривая среднего остатка. Горизонтальная ось показывает время в периодах полураспада, вертикальная — число исходных ядер.">
            <path className="half-life-axis" d={`M${plotX(0)} 17V${baseline}H281`} fill="none" />
            {periodMarks.map((label, index) => <path key={label} className="half-life-axis" d={`M${plotX(index)} ${baseline - 4}v8`} />)}
            <polyline className="half-life-mean-line" points={meanCurve} fill="none" />
            {elapsed > 0 && <path className="half-life-guide" d={`M${plotX(0)} ${pointY}H${pointX}V${baseline}`} fill="none" />}
            <circle className="half-life-marker" cx={pointX} cy={pointY} r="5" />
          </svg>
          <div className="half-life-chart-periods" aria-hidden="true">
            {periodMarks.map((label, index) => <span key={label} style={{ left: `${plotX(index) / chartWidth * 100}%` }}>{label}</span>)}
          </div>
        </div>
      </div>
    </div>
    <p className="sr-only" role="status">{elapsed === periods && <>Время {time}. В пробе осталось {remaining} из {sampleSize}. В среднем {mean}.</>}</p>
  </div>;
}

export function HalfLifeSteps({ figure }) {
  const { initial = 1600000, periodHours = 2 } = figure;
  return <dl className="lesson-halving">
    {periodMarks.map((label, index) => <div key={label}>
      <dt>{index * periodHours} ч</dt>
      <dd>
        <span>{populationAt(initial, index).toLocaleString("ru-RU")}</span>
        <span aria-hidden="true" className="lesson-halving-track"><span style={{width: `${populationAt(100, index)}%`}} /></span>
      </dd>
    </div>)}
  </dl>;
}
