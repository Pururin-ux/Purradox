import { CircleX } from "lucide-react";
import { Rich } from "@/components/shared/Tex";
import "./lesson-pitfall.css";

// Типичная ошибка: неверный ход рассуждения и причина, по которой он неверен.
// Поле текстового блока в данных курса: pitfall { wrong, why }.
export function LessonPitfall({ pitfall, glossary }) {
  if (!pitfall?.wrong) return null;
  return <aside className="lesson-pitfall" aria-label="Типичная ошибка" data-testid="lesson-pitfall">
    <p className="lesson-pitfall-label"><CircleX aria-hidden="true" />Типичная ошибка</p>
    <p className="lesson-pitfall-wrong"><Rich text={pitfall.wrong} glossary={glossary} /></p>
    {pitfall.why && <p className="lesson-pitfall-why"><Rich text={pitfall.why} glossary={glossary} /></p>}
  </aside>;
}
