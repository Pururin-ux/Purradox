import { useId } from "react";
import { Equation, Rich } from "@/components/shared/Tex";
import "./law-formula.css";

// Формула-закон: подводка, название, запись, расшифровка обозначений и условие применимости.
// Поля блока в данных курса: formulaLead, formulaHeading, formula, formulaRead,
// formulaLegend[{ symbol, meaning, unit }], formulaWhen.
export const hasLawFormula = block => Boolean(block.formula
  && (block.formulaLead || block.formulaLegend?.length || block.formulaWhen || block.formulaRead));

export function LawFormula({ block }) {
  const nameId = useId();
  const { glossary } = block;
  return <>
    {block.formulaLead && <p className="lesson-paragraph law-formula-lead"><Rich text={block.formulaLead} glossary={glossary} /></p>}
    <section className="law-formula" aria-labelledby={block.formulaHeading ? nameId : undefined}
      aria-label={block.formulaHeading ? undefined : "Формула"} data-testid="law-formula">
      {block.formulaHeading && <h3 className="law-formula-name" id={nameId}>{block.formulaHeading}</h3>}
      <Equation tex={block.formula} label={block.formulaHeading} className="math-centered" />
      {block.formulaRead && <p className="law-formula-read"><Rich text={block.formulaRead} glossary={glossary} /></p>}
      {block.formulaLegend?.length > 0 && <dl className="law-formula-legend">
        {block.formulaLegend.map(row => <div key={row.symbol}>
          <dt><Rich text={row.symbol} /></dt>
          <dd>
            <span><Rich text={row.meaning} glossary={glossary} /></span>
            {row.unit && <span className="law-formula-unit"><Rich text={row.unit} /></span>}
          </dd>
        </div>)}
      </dl>}
      {block.formulaWhen && <p className="law-formula-when">
        <strong>Когда работает.</strong> <Rich text={block.formulaWhen} glossary={glossary} />
      </p>}
    </section>
  </>;
}
