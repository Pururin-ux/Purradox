import { useEffect, useId, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OpticalInstrument, OpticalLamp } from "./OpticalSpecimen";
import "./mirror-plate.css";

const filamentFraction = .70;
// The comparison fits 40 cm in front of the mirror and 30 cm behind it on one scale.
const comparisonScale = 4.7;
const comparisonPole = 236;

function Lamp({ x, axis, magnification = 1, height, ghost = false }) {
  const size = height / (1 - 120/384);
  return <g transform={"translate("+x+" "+axis+") scale("+magnification+")"} opacity={ghost ? .63 : 1}>
    <OpticalLamp x={0} y={-height} height={size}/>
  </g>;
}

function DirectedLine({ from, to, fraction, incident, dashed = false }) {
  const dx = to[0]-from[0], dy = to[1]-from[1];
  const position = [from[0]+dx*fraction, from[1]+dy*fraction];
  return <g className={incident ? "mirror-incident" : "mirror-reflected"} fill="none">
    <path d={"M"+from.join(" ")+" L"+to.join(" ")} strokeDasharray={dashed ? "3 4" : undefined}/>
    {!dashed && <path className="mirror-chevron" d="M-4 -2.5 0 0 -4 2.5"
      transform={"translate("+position.join(" ")+") rotate("+Math.atan2(dy,dx)*180/Math.PI+")"}/>}
  </g>;
}

export default function MirrorPlate({ focal, distance, imageState, comparison = false }) {
  const clip = useId();
  const viewport = useRef(null);
  const [enlarged, setEnlarged] = useState(false);
  useEffect(() => {
    if (!enlarged) return;
    const panel = viewport.current;
    panel.scrollLeft = (panel.scrollWidth - panel.clientWidth) / 2;
  }, [enlarged]);
  const { atFocus, b, magnification } = imageState;
  const near = Math.max(distance, focal > 0 ? focal : 0, b > 0 ? b : 0);
  const behind = Math.max(0, -focal, b < 0 ? -b : 0);
  const scale = comparison ? comparisonScale : 345 / (near + behind + 5);
  const pole = comparison ? comparisonPole : 51 + near*scale;
  const axis = comparison ? 118 : 105;
  const measureY = comparison ? 222 : 202;
  const physX = length => pole - length*scale;
  const object = physX(distance), focus = physX(focal);
  const image = atFocus ? null : physX(b);
  const height = comparison ? 23 : Math.min(43, 62 / Math.max(1, Math.abs(magnification ?? 0)));
  const source = [object, axis-height], imageTip = [image, axis-height*magnification];
  // In the paraxial construction the reflection points lie in the plane of the pole.
  const hits = [[pole,axis-height],[pole,axis]];
  const kind = focal > 0 ? "concave-mirror" : "convex-mirror";
  const end = 18;
  const reflectedEnd = ([,y], i) => {
    const slope = i === 0 ? -height/(focal*scale) : -height/(distance*scale);
    return [end, y+slope*(end-pole)];
  };
  const measure = n => n.toLocaleString("ru", { maximumFractionDigits:1 });
  const title = atFocus ? "Расстояние от лампы до зеркала равно фокусному. Отражённые лучи параллельны."
    : b > 0 ? "Два луча от нити лампы сходятся в её перевёрнутом изображении перед зеркалом."
      : "Отражённые лучи расходятся. За зеркалом их продолжения пересекаются в прямом изображении нити.";
  return <div className="mirror-plate">
    <div className="mirror-optics" data-comparison={comparison || undefined}>
      {comparison && <div className="mirror-zoom">
        <Button type="button" variant="outline" aria-expanded={enlarged} aria-controls={clip + "-viewport"}
          onClick={() => setEnlarged(value => !value)}>
          {enlarged ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
          {enlarged ? "Уменьшить" : "Увеличить схему"}
        </Button>
        {enlarged && <span id={clip + "-zoom-hint"}>Сдвигай схему в стороны.</span>}
      </div>}
      <div ref={viewport} id={clip + "-viewport"} className="mirror-viewport" data-enlarged={enlarged}
        role={enlarged ? "region" : undefined} aria-label={enlarged ? "Увеличенная схема зеркала" : undefined}
        aria-describedby={enlarged ? clip + "-zoom-hint" : undefined} tabIndex={enlarged ? 0 : undefined}
        onKeyDown={event => {
          if (enlarged && (event.key === "ArrowLeft" || event.key === "ArrowRight")) event.stopPropagation();
        }}>
        <svg viewBox={`0 0 425 ${comparison ? 260 : 228}`} role="img" aria-label={title} data-focus={atFocus || undefined}>
          <defs>
            <clipPath id={clip}><rect x="8" y="13" width="407" height={comparison ? 181 : 171} rx="7"/></clipPath>
          </defs>
          <path className="mirror-dimension" aria-hidden="true"
            d={`M${object} ${measureY-4}v7 M${object} ${measureY}H${pole} M${pole} ${measureY-4}v7`} />
          <path className="mirror-axis" d={"M12 "+axis+"H413"}/>
          <OpticalInstrument kind={kind} x={pole} y={axis} aperture={124} hitOffset={-height}/>
          <Lamp x={object} axis={axis} height={height}/>
          {!atFocus && <Lamp x={image} axis={axis} height={height} magnification={magnification} ghost/>}
          <g clipPath={"url(#"+clip+")"}>
            {hits.map((hit,i) => <g key={i}>
              <DirectedLine from={source} to={hit} fraction={i===0 ? .55 : .42} incident/>
              <DirectedLine from={hit} to={reflectedEnd(hit,i)} fraction={i===0 ? .22 : .39}/>
              {b < 0 && <DirectedLine from={hit} to={imageTip} fraction={.6} dashed/>}
            </g>)}
          </g>
          <circle className="mirror-source-point" cx={source[0]} cy={source[1]} r="3.1"/>
          {!atFocus && <g className="mirror-image-point"><circle cx={image} cy={imageTip[1]} r="5.2"/><circle cx={image} cy={imageTip[1]} r="1.8"/></g>}
          <g className="mirror-focus-point"><circle cx={focus} cy={axis} r="3.4"/><text x={focus+6} y={axis+(comparison ? 22 : 13)}>F</text></g>
          {comparison ? <g className="mirror-names">
            <text x={object-9} y={source[1]-10} textAnchor="end">S</text>
            {!atFocus && <text x={image+9} y={imageTip[1]+(magnification<0 ? 20 : -9)}>S′</text>}
          </g> : <g className="mirror-names">
            <text x={object} y={Math.max(18,axis-height/filamentFraction-9)} textAnchor="middle">Лампа</text>
            {!atFocus && <text x={image + (magnification < 0 ? 21 : 0)} y={magnification<0 ? Math.min(178,axis+height*Math.abs(magnification)/filamentFraction+28) : Math.max(16,axis-height*magnification/filamentFraction-10)}
              textAnchor="middle">Изображение</text>}
          </g>}
          <g className="mirror-scale"><text x={(object+pole)/2} y={comparison ? 245 : 218} textAnchor="middle">{comparison ? "a" : `До зеркала ${measure(distance)} см`}</text>
            {!comparison && <text x="406" y="218" textAnchor="end">|f| = {measure(Math.abs(focal))} см</text>}</g>
        </svg>
      </div>
      <div className="mirror-legend">
        <span><i/>{comparison ? "Падающий" : "Падающий луч"}</span>
        <span><i/>{comparison ? "Отражённый" : "Отражённый луч"}</span>
        {(comparison || b<0) && <span><i/>Продолжение</span>}
      </div>
      {comparison && <p className="mirror-symbols"><span><b>S</b> Нить лампы</span><span><b>S′</b> Изображение</span></p>}
    </div>
  </div>;
}
