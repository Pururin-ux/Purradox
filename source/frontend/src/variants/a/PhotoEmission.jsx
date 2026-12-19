import { useId, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { photoPlanck, photoWorkFunctions } from "@/lib/studyModels";
import "./photo-emission.css";

const frequencies = [4, 6, 8];
const faceX = 245;
const faceY = 86;
const work = photoWorkFunctions[0];
const number = new Intl.NumberFormat("ru", { maximumFractionDigits: 2 });

function IncidentWave({ y, frequency, head }) {
  const x = 24, rise = faceY - y;
  const length = Math.hypot(faceX - x, rise);
  const angle = Math.atan2(rise, faceX - x) * 180 / Math.PI;
  const halfWave = (length - 13) / (2 * frequency);
  const waves = Array.from({ length: 2 * frequency }, (_, i) =>
    ["q", halfWave / 2, i % 2 ? 5 : -5, halfWave, 0].join(" ")).join(" ");

  return <g className="photo-study-light" transform={"translate(" + x + " " + y + ") rotate(" + angle + ")"} opacity={head ? 1 : .58}>
    <path d={"M0 0 " + waves} />
    <path d={"M0 0 " + waves + "h13"} className="photo-pulse" pathLength="100" />
    <line x1={length - 13} x2={length} y1="0" y2="0" markerEnd={head} />
  </g>;
}

export default function PhotoEmission() {
  const id = useId();
  const [frequency, setFrequency] = useState(4);
  const [bright, setBright] = useState(false);
  const photon = photoPlanck * frequency;
  const emitted = photon >= work;
  const kinetic = Math.max(0, photon - work);
  const speedLength = 100 * Math.sqrt(kinetic);
  const waveOrigins = bright ? [15, 34, 53] : [34];
  const emissionAngles = bright ? [.22, .53, .84] : [.53];
  const lightMarker = id + "-light";
  const electronMarker = id + "-electron";
  return <div className="photo-study" data-nodrag>
    <div className="photo-study-controls">
      <div>
        <span>Частота, 10¹⁴ Гц</span>
        <ToggleGroup type="single" value={String(frequency)}
          onValueChange={value => { if (value) setFrequency(Number(value)); }}
          aria-label="Частота света" className="lesson-experiment-options">
          {frequencies.map(value => <ToggleGroupItem key={value} value={String(value)}
            aria-label={value + " на 10 в четырнадцатой степени герц"}>{value}</ToggleGroupItem>)}
        </ToggleGroup>
      </div>
      <div>
        <span>Интенсивность</span>
        <ToggleGroup type="single" value={bright ? "bright" : "dim"}
          onValueChange={value => { if (value) setBright(value === "bright"); }}
          aria-label="Интенсивность света" className="lesson-experiment-options">
          <ToggleGroupItem value="dim" aria-label="Слабый свет">Слабый</ToggleGroupItem>
          <ToggleGroupItem value="bright" aria-label="Яркий свет">Яркий</ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>

    <div className="photo-study-bench">
      <svg viewBox="0 0 296 168" role="img"
        aria-label="Свет падает на левую грань металла. Если энергии фотонов хватает, электроны вылетают с этой же стороны.">
        <defs>
          <marker id={lightMarker} viewBox="0 0 8 8" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" refX="7" refY="4" orient="auto">
            <path className="photo-study-light" d="M1 1L7 4 1 7" />
          </marker>
          <marker id={electronMarker} viewBox="0 0 9 9" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" refX="8" refY="4.5" orient="auto">
            <path className="photo-study-electron" d="M1 1L8 4.5 1 8" />
          </marker>
        </defs>
        <image href="/art/optics/study/photo-cathode.webp" x={faceX - .35} y="8" height="150" width="28" />
        <g key={frequency + ":" + bright}>
          {waveOrigins.map(y => <IncidentWave key={y} y={y} frequency={frequency} head={y === 34 ? "url(#" + lightMarker + ")" : undefined} />)}
          {emitted && emissionAngles.map(angle => {
            const dx = -speedLength * Math.cos(angle), dy = speedLength * Math.sin(angle);
            return <g key={angle}>
              <line className="photo-study-electron" x1={faceX} y1={faceY}
                x2={faceX + dx} y2={faceY + dy} markerEnd={"url(#" + electronMarker + ")"} />
              <circle cx={faceX} cy={faceY} r="4.3" className="photo-track"
                style={{ "--flight-x": dx + "px", "--flight-y": dy + "px" }} />
            </g>;
          })}
        </g>
      </svg>
      <ul className="photo-study-key" aria-hidden="true">
        <li><i className="photo-study-light" />Свет</li>
        <li style={{ visibility: emitted ? "visible" : "hidden" }}><i className="photo-study-electron" />Фотоэлектроны</li>
      </ul>
    </div>
    <div role="status">
      <dl className="photo-study-readings">
        <div><dt>Энергия фотона</dt><dd>{number.format(photon)} эВ</dd></div>
        <div><dt>Максимальная энергия электрона</dt>
          <dd>{emitted ? number.format(kinetic) + " эВ" : "Нет вылета"}</dd>
        </div>
      </dl>
      <p className="photo-study-observation">
        {!emitted ? "Электроны остаются в металле даже при ярком свете." :
          bright ? "За секунду вылетает больше электронов, чем при слабом свете." :
            "За секунду вылетает меньше электронов, чем при ярком свете."}
      </p>
    </div>
  </div>;
}
