import { fmt } from "@/lib/format";
import { thermalChange } from "@/lib/studyModels";
import { LessonProp } from "./LessonArt";
import { PhysicsArrow } from "./PhysicsArrow";

const railMiddle = 170;
const mmToDrawing = 7;
const railArtworkWidth = 196;

function RailRow({ initialGap, leftShift = 0, rightShift = 0, label, reserve }) {
  const referenceLeft = railMiddle - initialGap * mmToDrawing / 2;
  const referenceRight = railMiddle + initialGap * mmToDrawing / 2;
  const left = referenceLeft + leftShift * mmToDrawing;
  const right = referenceRight - rightShift * mmToDrawing;
  const gap = initialGap - leftShift - rightShift;
  const moves = leftShift !== 0 || rightShift !== 0;

  return <div className="thermal-rail-row" data-moves={moves || undefined}>
    <div className="thermal-rail-label"><span>{label}</span><strong>{fmt(gap)} мм</strong></div>
    <svg viewBox="0 0 340 74" aria-hidden="true" data-gap-mm={gap}>
      {!reserve && <>
        <LessonProp name="rail-end" x={left - railArtworkWidth} y={19} width={railArtworkWidth} height={38} fit="none" className="thermal-art thermal-rail-metal" />
        <LessonProp name="rail-end" x={right} y={19} width={railArtworkWidth} height={38} fit="none" className="thermal-art thermal-rail-metal" />
        <path d={`M0 21H${left}v34H0 M340 21H${right}v34h${340 - right}`} className="thermal-rail-system" />
        {moves && <>
          <path d={`M${referenceLeft} 7v52m${referenceRight - referenceLeft} 0V7`} className="thermal-rail-reference" />
          <PhysicsArrow from={[referenceLeft, 9]} to={[left, 9]} color="var(--thermal-rail-ink)" />
          <PhysicsArrow from={[referenceRight, 9]} to={[right, 9]} color="var(--thermal-rail-ink)" />
        </>}
        <path d={`M${left} 60v12 M${right} 60v12 M${left} 66H${right}`} className="thermal-gap-line" />
      </>}
    </svg>
  </div>;
}

export function RailJoint({ figure, reserve }) {
  const { railLengthMm, rightRailLengthMm = railLengthMm, initialGapMm, deltaTemperature, coefficient } = figure.study;
  const leftShift = thermalChange(railLengthMm, coefficient, deltaTemperature);
  const rightShift = thermalChange(rightRailLengthMm, coefficient, deltaTemperature);
  return <div className="thermal-rails" aria-label="Зазор между концами рельсов">
    <RailRow reserve={reserve} initialGap={initialGapMm} label="До нагрева" />
    <RailRow reserve={reserve} initialGap={initialGapMm} leftShift={leftShift} rightShift={rightShift} label={`После нагрева на ${deltaTemperature} К`} />
    <p className="thermal-note">{leftShift === rightShift
      ? <>На рисунке только стык. Щель и сдвиг каждого конца на {fmt(leftShift)} мм увеличены в одном масштабе.</>
      : <>Левый торец сдвинулся на {fmt(leftShift)} мм, правый на {fmt(rightShift)} мм. Сдвиги и щель увеличены в одном масштабе.</>}</p>
  </div>;
}
