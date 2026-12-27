"use client";
import Image from "next/image";
import { useScene } from "@/lib/store";
import Loop from "./Loop";

/** Stands in for the 3D scene beside a project when the scene is not running: a picture, with its recording over it. */
export default function Still({ src, alt }: { src: string; alt: string }) {
  const still = useScene((s) => s.mode === "still");
  if (!still) return null;
  const name = src.split("/").pop()!.replace(".webp", "");
  return (
    <div className="faded relative w-full">
      <Image src={src} alt={alt} width={1600} height={700} sizes="(min-width: 960px) 50vw, 100vw" className="w-full" />
      <Loop name={name} className="absolute inset-0 h-full w-full object-cover" />
    </div>
  );
}
