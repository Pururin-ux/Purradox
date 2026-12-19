import { memo, useId } from "react";
import { OpticalInstrument, specimenUrl } from "./OpticalSpecimen";
import "./lens-bench.css";

const plane = { x: 320, y: 123, scale: 2.9 };
const scene = { width: 640, height: 260 };
const aperture = 143;
const sourceHeight = 25;
const rail = 235;
const bounds = { left: 26, right: 615, top: 18, bottom: 228 };
// Optical anchors and the foot level projected from the Blender render.
const profiles = {
  "lens-source": { anchor: [0.43359, 0.42292], foot: 0.92480, width: 57 },
  "lens-screen": { anchor: [0.48896, 0.43393], foot: 0.92480, width: 65 },
};
const screenExtent = { top: 0.115, bottom: 0.722 };
const screenProfile = profiles["lens-screen"];
const paperHeight = (rail - plane.y) / (screenProfile.foot - screenProfile.anchor[1]);
const paperTop = plane.y + paperHeight * (screenExtent.top - screenProfile.anchor[1]);
const paperBottom = plane.y + paperHeight * (screenExtent.bottom - screenProfile.anchor[1]);
const onPaper = y => y >= paperTop && y <= paperBottom;

export function projectLensImage({ b, magnification }) {
  if (b === null) return null;
  const x = plane.x + b * plane.scale;
  const y = plane.y - sourceHeight * magnification;
  const onBench = x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
  return { x, y, onBench, onPaper: onPaper(y) };
}

function arrow(x, from, tip) {
  const shoulder = tip + Math.sign(from - tip) * 8;
  return "M" + x + " " + from + "V" + tip + "m-6 " + (shoulder - tip) + "l6 " + (tip - shoulder) + " 6 " + (shoulder - tip);
}

const Apparatus = memo(function Apparatus({ kind, x, y }) {
  const profile = profiles[kind];
  const height = (rail - y) / (profile.foot - profile.anchor[1]);
  const left = x - profile.width * profile.anchor[0];
  return <img className="lens-bench-apparatus" src={specimenUrl(kind)} alt=""
    decoding="async" draggable="false" style={{
      width: profile.width / scene.width * 100 + "%",
      height: height / scene.height * 100 + "%",
      top: (y - height * profile.anchor[1]) / scene.height * 100 + "%",
      transform: "translate3d(" + left / profile.width * 100 + "%, 0, 0)",
    }} />;
});

const OpticalBed = memo(function OpticalBed({ focal }) {
  const { x, y } = plane;
  return <svg viewBox="0 0 640 260" aria-hidden="true">
    <path className="lens-bench-rail" d={"M25 " + rail + "H615"} />
    <path className="lens-bench-inlay" d={"M27 " + rail + "H613"} />
    <path className="lens-bench-axis" d={"M" + bounds.left + " " + y + "H" + bounds.right} />
    <OpticalInstrument kind={focal > 0 ? "convex-glass" : "concave-glass"} x={x} y={y} aperture={aperture} />
  </svg>;
});

const FocusMarks = memo(function FocusMarks({ focal }) {
  const { x, y, scale } = plane;
  return [-1, 1].map(sign => {
    const focusX = x + sign * Math.abs(focal) * scale;
    return <g className="lens-bench-focus" key={sign}>
      <circle cx={focusX} cy={y} r="3.6" />
      <text x={focusX} y={y + (sign < 0 ? 34 : -7)} textAnchor="middle">F</text>
    </g>;
  });
});

export function LensBench({ focal, distance, screen, image, projected, sharp, markBelowPaper, description }) {
  const clip = useId().replaceAll(":", "");
  const paperClip = clip + "-paper";
  const { x, y, scale } = plane;
  const sourceX = x - distance * scale;
  const sourceY = y - sourceHeight;
  const screenX = x + screen * scale;
  const primaryAt = target => sourceY + (target - x) * sourceHeight / (focal * scale);
  const centralAt = target => y + (target - x) * sourceHeight / (distance * scale);
  const virtual = image.b < 0;
  const primaryContactY = primaryAt(screenX);
  const centralContactY = centralAt(screenX);
  const primaryEnd = onPaper(primaryContactY) ? screenX : bounds.right;
  const centralEnd = onPaper(centralContactY) ? screenX : bounds.right;

  return <figure className="instrument-stage lens-bench" role="img" aria-label={description}>
    <OpticalBed focal={focal} />
    <Apparatus kind="lens-source" x={sourceX} y={sourceY} />
    <Apparatus kind="lens-screen" x={screenX} y={y} />
    <svg className="lens-bench-paths" viewBox="0 0 640 260" aria-hidden="true">
      <defs>
        <clipPath id={clip}><rect x={bounds.left} y={bounds.top}
          width={bounds.right - bounds.left} height={bounds.bottom - bounds.top} /></clipPath>
        <clipPath id={paperClip}><rect x={screenX - 11} y={paperTop}
          width="22" height={paperBottom - paperTop} /></clipPath>
      </defs>
      <g clipPath={"url(#" + clip + ")"}>
        <path className="lens-bench-ray lens-bench-ray-amber" data-ray="parallel"
          d={"M" + sourceX + " " + sourceY + "H" + x + "L" + primaryEnd + " " + primaryAt(primaryEnd)} />
        <path className="lens-bench-ray lens-bench-ray-blue" data-ray="central"
          d={"M" + sourceX + " " + sourceY + "L" + centralEnd + " " + centralAt(centralEnd)} />
        {virtual && <g>
          <path className="lens-bench-ray lens-bench-ray-amber lens-bench-extension"
            d={"M" + x + " " + sourceY + "L" + projected.x + " " + projected.y} />
          <path className="lens-bench-ray lens-bench-ray-blue lens-bench-extension"
            d={"M" + x + " " + y + "L" + projected.x + " " + projected.y} />
        </g>}
        <path className="lens-bench-object" d={arrow(sourceX, y, sourceY)} />
        {virtual && projected.onBench && <path className="lens-bench-virtual" d={arrow(projected.x, y, projected.y)} />}
        <g clipPath={"url(#" + paperClip + ")"} aria-hidden="true">
          <path className="lens-bench-projection" d={arrow(screenX, y, centralContactY)}
            visibility={sharp ? "visible" : "hidden"} />
          <g className="lens-bench-spots" visibility={sharp ? "hidden" : "visible"}>
            <circle cx={screenX} cy={primaryContactY} r="3.6" />
            <circle cx={screenX} cy={centralContactY} r="3.6" />
          </g>
        </g>
      </g>
      <FocusMarks focal={focal} />
      {markBelowPaper && <g className="lens-bench-miss">
        <path className="lens-bench-paper-edge-halo" d={`M${screenX - 17} ${paperBottom}h31`} />
        <path className="lens-bench-paper-edge" d={`M${screenX - 17} ${paperBottom}h31`} />
        <circle className="lens-bench-image-point" cx={projected.x} cy={projected.y} r="8" />
      </g>}
    </svg>
  </figure>;
}
