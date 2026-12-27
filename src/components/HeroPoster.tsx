"use client";
import { getImageProps } from "next/image";
import { useEffect, useState } from "react";
import { useScene } from "@/lib/store";
import Loop from "./Loop";

/** The first frame of the scene as a picture, shown until the scene itself is ready. */
export default function HeroPoster() {
  const live = useScene((s) => s.mode === "live");
  const still = useScene((s) => s.mode === "still");
  const [landscape, setLandscape] = useState(true);
  useEffect(() => { setLandscape(window.matchMedia("(min-width: 960px)").matches); }, [still]);
  // Small on purpose: it is on screen for a moment, and it decides how soon the page looks ready.
  const common = { alt: "", quality: 45, loading: "eager" as const, fetchPriority: "high" as const };
  const { props: { srcSet: wide } } = getImageProps({ ...common, sizes: "75vw", src: "/stills/hero-wide.webp", width: 1600, height: 900 });
  const { props: { srcSet: tall, ...rest } } = getImageProps({ ...common, sizes: "55vw", src: "/stills/hero-tall.webp", width: 780, height: 1688 });
  return (
    <>
    <picture className={`transition-opacity duration-700 ${live ? "opacity-0" : ""}`}>
      <source media="(min-width: 960px)" srcSet={wide} sizes="75vw" />
      <source srcSet={tall} sizes="55vw" />
      <img {...rest} alt="" className="absolute inset-0 h-full w-full object-cover" />
    </picture>
    {still && <Loop key={String(landscape)} name={landscape ? "hero-wide" : "hero-tall"} className="absolute inset-0 h-full w-full object-cover" />}
    </>
  );
}
