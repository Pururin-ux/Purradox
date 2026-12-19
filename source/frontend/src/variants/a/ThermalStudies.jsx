import { useCallback, useId, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { fmt } from "@/lib/format";
import { thermalChange, thermometerTemperature } from "@/lib/studyModels";
import { useTouchPress } from "@/lib/useTouchPress";
import { LessonProp } from "./LessonArt";
import { updateTrialReading, useLessonTrial } from "./useLessonTrial";

const decimal = (value, digits = 1) => value.toFixed(digits).replace(".", ",").replace("-", "−");
const timeScale = 4;
const temperatureY = temperature => 146 - (temperature - 20) * 7.2;
const thermometerTicks = [35, 30, 25, 20];
const measurementLabels = ["Запустить замер", "Идёт замер", "Повторить замер"];

export function ThermometerTrial({ figure }) {
  const title = useId();
  const column = useRef(null), value = useRef(null), clock = useRef(null);
  const { initial, water, responseTime, samples } = figure.study;
  const stopAt = samples.at(-1);
  const thermometerAt = useCallback(elapsed => thermometerTemperature(initial, water, elapsed, responseTime), [initial, water, responseTime]);
  const readAt = elapsed => samples.findLast(sample => sample <= elapsed * timeScale);
  const drawFrame = useCallback(elapsed => {
    const time = elapsed * timeScale;
    const temperature = thermometerAt(time);
    column.current.setAttribute("y2", temperatureY(temperature));
    updateTrialReading(value.current, decimal(temperature));
    updateTrialReading(clock.current, decimal(time));
  }, [thermometerAt]);
  const { time, playing, complete, launch, seek } = useLessonTrial(stopAt / timeScale, { drawFrame, readAt });
  const press = useTouchPress(playing);
  const measurementState = playing ? 1 : complete ? 2 : 0;

  return <section className="thermal-thermometer" aria-labelledby={title} data-nodrag>
    <h3 id={title}>Когда снимать показание</h3>
    <div className="thermal-thermometer-stage">
      <div className="thermal-gauge" aria-hidden="true">
        <svg viewBox="0 0 76 192">
          <LessonProp name="thermal-thermometer" x={16} y={4} width={35} height={184} fit="none" className="thermal-art" />
          <path className="thermal-thermometer-outline" d="M26 28a7.5 7.5 0 0 1 15 0v132a13 13 0 1 1-15 0Z" />
          <line ref={column} className="thermal-column" x1="33.5" x2="33.5" y1="172" y2={temperatureY(initial)} />
          <circle className="thermal-column-bulb" cx="33.5" cy="172" r="7.5" />
          {thermometerTicks.map(tick => <line className="thermal-scale-mark" key={tick} x1="39" x2="49" y1={temperatureY(tick)} y2={temperatureY(tick)} />)}
        </svg>
        {thermometerTicks.map(tick => <span className="thermal-tick" style={{ top: `${temperatureY(tick) / 1.92}%` }} key={tick}>{tick}</span>)}
      </div>
      <div className="thermal-thermometer-data">
        <dl>
          <div><dt>Вода</dt><dd>{decimal(water)} °C</dd></div>
          <div><dt>Термометр</dt><dd className="thermal-warm-value"><span ref={value}>{decimal(initial)}</span> °C</dd></div>
          <div><dt>Время опыта</dt><dd><span ref={clock}>0,0</span> с</dd></div>
        </dl>
        <p className="sr-only" role="status">{playing ? "Идёт замер." : `Время ${fmt(time * timeScale)} с. Термометр показывает ${decimal(thermometerAt(time * timeScale))} градусов Цельсия.`}</p>
      </div>
    </div>
    <div className="thermal-thermometer-actions">
      <RadioGroup className="thermal-choice thermal-time-choice" aria-label="Время опыта" value={String(readAt(time))}
        disabled={playing} onValueChange={sample => seek(Number(sample) / timeScale)}>
        {samples.map(sample => <RadioGroupItem value={String(sample)} className="thermal-option" key={sample}>{sample} с</RadioGroupItem>)}
      </RadioGroup>
      <Button type="button" variant="outline" className="thermal-replay" aria-disabled={playing || undefined} onClick={launch} {...press}>
        {complete ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
        <span className="thermal-replay-label">
          {measurementLabels.map((label, state) => <span key={label} data-hidden={state !== measurementState || undefined}
            aria-hidden={state !== measurementState || undefined}>{label}</span>)}
        </span>
      </Button>
    </div>
    <p className="thermal-note">Сравни отсчёты на 12-й и 16-й секунде. В модели вода держит постоянную температуру. Время при запуске ускорено.</p>
  </section>;
}

export { RailJoint } from "./RailJoint";

const plateWidth = 126, plateHeight = 109, plateX = 61, plateY = 20;
const holeX = plateX + plateWidth * 263 / 524;
const holeY = plateY + plateHeight * 237 / 453;
const holeRadius = 17.7;
const plateOutline = `M${plateX} ${plateY}h${plateWidth}v${plateHeight}H${plateX}Z`;
const holeOutline = `M${holeX - holeRadius} ${holeY}a${holeRadius} ${holeRadius} 0 1 0 ${2 * holeRadius} 0a${holeRadius} ${holeRadius} 0 1 0 ${-2 * holeRadius} 0Z`;
const temperatureText = temperature => `${fmt(temperature)} °C`;

export function ExpansionPlate({ figure }) {
  const title = useId();
  const { reference, temperatures, coefficient, sideMm, diameterMm, magnification } = figure.study;
  const [temperature, setTemperature] = useState(reference);
  const delta = temperature - reference;
  const change = thermalChange(1, coefficient, delta);
  return <section className="thermal-plate" aria-labelledby={title} data-nodrag>
    <h3 id={title}>Куда движется край отверстия</h3>
    <div className="thermal-plate-stage">
      <svg viewBox="0 0 248 153" className="thermal-plate-drawing" aria-hidden="true" data-temperature={temperature} data-tone={delta === 0 ? undefined : delta > 0 ? "warm" : "cool"}>
        <g className="thermal-plate-piece" style={{ transformOrigin: `${holeX}px ${holeY}px`, "--thermal-plate-scale": 1 + change * magnification }}>
          <LessonProp name="steel-plate" x={plateX} y={plateY} width={plateWidth} height={plateHeight} fit="none" className="thermal-art" />
          <path d={`${plateOutline} ${holeOutline}`} fillRule="evenodd" className="thermal-plate-system" />
        </g>
        <g className="thermal-plate-guides">
          <path d={plateOutline} className="thermal-guide-halo" />
          <circle cx={holeX} cy={holeY} r={holeRadius} className="thermal-guide-halo thermal-hole-guide" />
          <path d={plateOutline} className="thermal-guide-ink" />
          <circle cx={holeX} cy={holeY} r={holeRadius} className="thermal-guide-ink thermal-hole-guide" />
        </g>
      </svg>
      <dl className="thermal-plate-readings" aria-live="polite" aria-atomic="true">
        <div><dt>Сторона</dt><dd>{decimal(sideMm * (1 + change), 3)} мм</dd></div>
        <div><dt>Диаметр</dt><dd>{decimal(diameterMm * (1 + change), 3)} мм</dd></div>
      </dl>
    </div>
    <RadioGroup className="thermal-choice thermal-plate-choice" aria-label="Температура пластины" value={String(temperature)}
      onValueChange={next => setTemperature(Number(next))}>
      {temperatures.map(item => <RadioGroupItem className="thermal-option" value={String(item)} key={item}>{fmt(item)} °C</RadioGroupItem>)}
    </RadioGroup>
    <p className="thermal-note">Пунктир отмечает оба края при {temperatureText(reference)}. На рисунке смещение увеличено в {magnification} раз.</p>
  </section>;
}

export function ThermalGasComparison({ figure }) {
  const { temperature, gases } = figure.study;
  const samples = gases.map(([name, molarMass]) => ({ name, speed: Math.sqrt(3 * 8.31 * temperature / molarMass) / 1000 }));
  const highest = Math.max(...samples.map(gas => gas.speed));
  return <div className="thermal-quantities" aria-label={`Средняя квадратичная скорость при ${temperature} кельвинах`}>
    {samples.map(({ name, speed }, index) => <div className="thermal-quantity" key={name}>
      <div><span>{name}</span><b>≈ {decimal(speed, 2)} км/с</b></div>
      <div className="thermal-comparison-bar" aria-hidden="true"><span data-second={index > 0 || undefined} style={{ width: `${speed / highest * 100}%` }} /></div>
    </div>)}
  </div>;
}

export function ThermalOverflow({ figure, initialMl, deltaTemperature, liquidCoefficient, vesselCoefficient }) {
  const setup = figure?.study ?? { initialMl, deltaTemperature, liquidCoefficient, vesselCoefficient };
  const liquidChange = thermalChange(setup.initialMl, setup.liquidCoefficient, setup.deltaTemperature);
  const vesselChange = thermalChange(setup.initialMl, setup.vesselCoefficient, setup.deltaTemperature);
  const overflow = liquidChange - vesselChange;
  return <div className="thermal-overflow">
    <img src="/art/lesson-plates/thermal-overflow-flask.webp" width="402" height="512" loading="lazy" decoding="async"
      alt="Нагретая колба заполнена до края, лишняя жидкость стекает через горлышко." />
    <div className="thermal-overflow-data">
      <div className="thermal-quantities" aria-label="Сравнение приростов объёма после нагрева">
        <div className="thermal-quantity">
          <div><span>Объём жидкости</span><b>+{fmt(liquidChange)} мл</b></div>
          <div className="thermal-comparison-bar" aria-hidden="true"><span style={{ width: "100%" }} /></div>
        </div>
        <div className="thermal-quantity">
          <div><span>Вместимость колбы</span><b>+{fmt(vesselChange)} мл</b></div>
          <div className="thermal-comparison-bar" aria-hidden="true"><span data-second style={{ width: `${vesselChange / liquidChange * 100}%` }} /></div>
        </div>
      </div>
      <p>Перелилось <strong>{fmt(overflow)} мл</strong>.</p>
    </div>
  </div>;
}
