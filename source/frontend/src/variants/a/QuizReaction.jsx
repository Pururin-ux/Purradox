import { Check, CircleAlert } from "lucide-react";
import { AlertTitle } from "@/components/ui/alert";
import { REACTION_ART_ENABLED, reactionForAnswer } from "@/lib/studyReactions";
import { Companion, companionArt } from "./CompanionActing";
import "./quiz-reaction.css";

export function QuizReaction({ correct, afterMistake, fresh }) {
  const pose = REACTION_ART_ENABLED && reactionForAnswer(correct, afterMistake ? 1 : 0);
  const response = afterMistake && (correct
    ? { from: "cat-comfort", to: "cat-content" }
    : { from: "girl-content", to: "girl-comfort" });
  const Icon = correct ? Check : CircleAlert;
  return <AlertTitle className="quiz-reaction">
    {pose && <Companion key={pose.pose} portrait={response ? companionArt(response.to) : pose}
      from={response && fresh ? companionArt(response.from).src : undefined}
      sizes="(max-width: 480px) 84px, 108px"
      data-fresh={fresh || undefined} onLoad={event => { event.currentTarget.dataset.ready = "true"; }} />}
    <span><Icon aria-hidden="true" />{correct ? "Верно" : "Есть ошибка"}</span>
  </AlertTitle>;
}
