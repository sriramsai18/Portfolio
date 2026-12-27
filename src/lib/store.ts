import { create } from "zustand";
import type { Outcome } from "./questions";

type SceneState = {
  /** 0 at the first section, 1 at the second, with fractions in between. */
  progress: number;
  /** True while plain sections fill the screen, so there is nothing of the scene to see. */
  covered: boolean;
  /** "still" shows recordings instead (no WebGL, or a lost context), or pictures for reduced motion. */
  mode: "loading" | "live" | "still";
  /** The question on its way through the stages, 0 to 1. */
  travel: number;
  outcome: Outcome | null;
  question: string;
  clause: number;
};

export const useScene = create<SceneState>(() => ({
  progress: 0, covered: false, mode: "loading", travel: 0, outcome: null, question: "", clause: 0,
}));
