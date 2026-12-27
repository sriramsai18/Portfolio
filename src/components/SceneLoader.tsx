"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Component, useEffect, useState, type ReactNode } from "react";
import { useScene } from "@/lib/store";

const Scene = dynamic(() => import("@/scene/Scene"), { ssr: false });

const showStill = () => useScene.setState({ mode: "still" });

function canDraw() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(gl);
}

/** If the 3D code or the graphics driver fails, the page carries on with pictures. */
class Guard extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { showStill(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Lives in the root layout. The scene loads on the first visit to the home page, once the text is up. */
export default function SceneLoader() {
  const home = usePathname() === "/";
  const [wanted, setWanted] = useState(false);
  const mode = useScene((s) => s.mode);

  useEffect(() => {
    if (!home || wanted) return;
    if (!canDraw()) { showStill(); return; }
    // Wait for the page itself to finish loading, so the two never compete for a slow connection.
    let id: ReturnType<typeof setTimeout>;
    const start = () => { id = setTimeout(() => setWanted(true), 150); };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => { window.removeEventListener("load", start); clearTimeout(id); };
  }, [home, wanted]);

  // Without the scene the sections do not need to leave room for it.
  useEffect(() => { document.documentElement.classList.toggle("still", mode === "still"); }, [mode]);

  if (!wanted || mode === "still") return null;
  return (
    <div aria-hidden="true" data-mode={mode}
      className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-700 ${mode === "live" ? "opacity-100" : "opacity-0"} ${home ? "" : "hidden"}`}>
      <Guard><Scene active={home} onFail={showStill} /></Guard>
    </div>
  );
}
