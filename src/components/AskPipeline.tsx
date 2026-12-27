"use client";
import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";
import { CLAUSES, QUESTIONS, STAGES } from "@/lib/questions";
import { useScene } from "@/lib/store";

const SECONDS = 9;
// How far along the line each stage stands. The gates in the scene use the same numbers.
export const GATES = [0.06, 0.35, 0.65, 0.95];

const HEADLINES = {
  answer: "Answer",
  unsure: "Not sure",
  none: "No clear answer",
};

export default function AskPipeline() {
  const [asked, setAsked] = useState<number | null>(null);
  const [stage, setStage] = useState(-1);
  const run = useRef<gsap.core.Tween | null>(null);
  const quote = useRef<HTMLQuoteElement>(null);
  const question = asked === null ? null : QUESTIONS[asked];
  const done = stage === STAGES.length;

  const ask = (i: number) => {
    const q = QUESTIONS[i];
    run.current?.kill();
    setAsked(i);
    setStage(-1);
    useScene.setState({ travel: 0, question: q.text, clause: q.clause, outcome: null });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStage(STAGES.length);
      useScene.setState({ travel: 1, outcome: q.outcome });
      return;
    }
    const at = { travel: 0 };
    run.current = gsap.to(at, {
      travel: 1, duration: SECONDS, ease: "none",
      onUpdate: () => {
        useScene.setState({ travel: at.travel });
        setStage(GATES.filter((g) => at.travel >= g).length - 1);
      },
      onComplete: () => {
        setStage(STAGES.length);
        useScene.setState({ outcome: q.outcome });
      },
    });
  };

  useEffect(() => () => {
    run.current?.kill();
    useScene.setState({ travel: 0, question: "", outcome: null });
  }, []);

  // The quoted clause turns red word by word.
  useEffect(() => {
    if (!done || !quote.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let undo: (() => void) | undefined;
    let left = false;
    import("gsap/SplitText").then(({ SplitText }) => {
      if (left || !quote.current) return;
      gsap.registerPlugin(SplitText);
      const split = SplitText.create(quote.current, { type: "words" });
      const tween = gsap.from(split.words, { color: "#121a2e", opacity: 0.35, duration: 0.3, stagger: 0.05 });
      undo = () => { tween.kill(); split.revert(); };
    });
    return () => { left = true; undo?.(); };
  }, [done, asked]);

  return (
    <div className="sheet p-5 sm:p-7">
      <h2 className="text-3xl font-extrabold tracking-tight">Send a question through</h2>
      <p className="mt-2 text-[0.95rem] leading-snug text-muted">
        The steps Redletter takes to answer from a contract. This is an illustration with a made-up contract, and it does not call the real app.
      </p>

      <div className="mt-4 flex flex-col gap-2" role="group" aria-label="Sample questions">
        {QUESTIONS.map((q, i) => (
          <button key={q.text} type="button" aria-pressed={asked === i} onClick={() => ask(i)}
            className="min-h-11 rounded border-[1.5px] border-rule px-4 py-2 text-left font-medium hover:border-blue aria-pressed:border-blue aria-pressed:bg-[#eef1fd]">
            {q.text}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-4 min-h-[9.2rem] sm:min-h-[6.6rem]">
        {done && question ? (
          <>
            <p className={`font-display text-xl font-bold ${question.outcome === "answer" ? "mark-answer" : question.outcome === "unsure" ? "mark-unsure" : ""}`}>
              {HEADLINES[question.outcome]}
            </p>
            {question.clause >= 0 ? (
              <>
                <blockquote key={asked} ref={quote} className={`mt-1 text-lg leading-snug ${question.outcome === "answer" ? "mark-answer" : "mark-unsure"}`}>
                  “{CLAUSES[question.clause].text}”
                </blockquote>
                <p className="mt-1 text-sm text-muted">Section {CLAUSES[question.clause].number}, {CLAUSES[question.clause].title}</p>
              </>
            ) : (
              <p className="mt-1 max-w-[52ch]">The contract does not say, so Redletter says so instead of guessing.</p>
            )}
          </>
        ) : (
          <p className="text-muted">{asked === null ? "Pick a question to see what comes back." : "On its way."}</p>
        )}
      </div>

      <ol className="mt-3 grid gap-x-6 sm:grid-cols-2">
        {STAGES.map((name, i) => {
          const reached = stage >= i;
          return (
            <li key={name} aria-current={stage === i ? "step" : undefined}
              className={`border-t-[3px] pt-1.5 pb-3 transition-colors duration-300 min-h-[7.4rem] sm:min-h-[6.9rem] ${reached ? "border-blue" : "border-rule"}`}>
              <h3 className="text-lg font-bold">{name}</h3>
              <p className="text-[0.9rem] leading-snug text-muted">
                {reached && question ? question.notes[i] : ["Contracts become short passages.", "Search finds passages that may help.", "The best five are kept.", "One clause is quoted and checked."][i]}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
