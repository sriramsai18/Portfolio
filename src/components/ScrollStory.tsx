"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type ReactNode } from "react";
import { useScene } from "@/lib/store";

/** Native scrolling only: this reads the position and passes it on to the camera. */
export default function ScrollStory({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const stops = [...root.current!.querySelectorAll<HTMLElement>("[data-stop]")];
    const cover = root.current!.querySelector<HTMLElement>("[data-cover]");
    let marks: number[] = [];

    // The scroll position at which each section sits in the middle of the screen.
    const measure = () => {
      marks = stops.map((el) => {
        const box = el.getBoundingClientRect();
        return Math.max(0, box.top + window.scrollY + Math.min(box.height, window.innerHeight) / 2 - window.innerHeight / 2);
      });
    };
    const update = () => {
      const y = window.scrollY;
      let progress = 0;
      for (let i = 0; i < marks.length - 1; i++) {
        if (y <= marks[i]) break;
        progress = i + Math.min((y - marks[i]) / (marks[i + 1] - marks[i]), 1);
      }
      const box = cover?.getBoundingClientRect();
      useScene.setState({ progress, covered: Boolean(box && box.top <= 40 && box.bottom >= window.innerHeight) });
    };

    const trigger = ScrollTrigger.create({
      trigger: root.current, start: 0, end: "max",
      onRefresh: () => { measure(); update(); },
      onUpdate: update,
    });
    measure();
    update();
    return () => { trigger.kill(); };
  }, []);

  return <div ref={root}>{children}</div>;
}
