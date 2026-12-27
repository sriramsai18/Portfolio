"use client";
import { QUESTIONS } from "@/lib/questions";
import { useScene } from "@/lib/store";
import Loop from "./Loop";

/** Beside the sample questions when the 3D scene is not running: the line at work, then the chosen question on its way. */
export default function AskStill() {
  const still = useScene((s) => s.mode === "still");
  const asked = useScene((s) => QUESTIONS.findIndex((q) => q.text === s.question));
  if (!still) return null;
  const name = asked < 0 ? "ask" : `question-${asked}`;
  return (
    <div className="faded aspect-video w-full max-lg:mb-6 lg:flex-1">
      <Loop key={name} name={name} once={asked >= 0} className="h-full w-full object-cover" />
    </div>
  );
}
