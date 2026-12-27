"use client";
import { useEffect, useRef, useState } from "react";

/**
 * A short silent recording of the 3D scene, for browsers that cannot draw it.
 * It only loads and plays while it is on screen, and never for people who asked for less motion.
 */
export default function Loop({ name, once = false, className = "" }: { name: string; once?: boolean; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => { setAllowed(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const watch = new IntersectionObserver((entries) => {
      // A fast scroll can report leaving and coming back together. Only the last report counts.
      if (!entries[entries.length - 1].isIntersecting) el.pause();
      else if (!el.ended) el.play().catch(() => { /* The picture underneath stays. */ });
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [allowed]);

  if (!allowed) return null;
  return <video ref={video} src={`/loops/${name}.mp4`} muted playsInline loop={!once} preload="none" aria-hidden="true" className={className} />;
}
