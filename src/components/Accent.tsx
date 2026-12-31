"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useStopped, useInView } from "./Motion";
const Ring = dynamic(() => import("./Ring"), { ssr: false });
export default function Accent() {
  const { ref, visible } = useInView<HTMLDivElement>("#home");
  const [wide, setWide] = useState(false);
  const [ready, enable] = useState(false),
    [drawn, show] = useState(false);
  const stopped = useStopped();
  useEffect(() => {
    const hero = document.getElementById("home");
    if (!hero) return;
    hero.toggleAttribute("data-offscreen", !visible);
    if (visible && !stopped) return;
    // animation-play-state does not stop an in-flight parallax transition.
    const transitions = Array.from(hero.querySelectorAll(".ribbon, .accent"))
      .flatMap((layer) => layer.getAnimations())
      .filter((animation) => "transitionProperty" in animation);
    transitions.forEach((transition) => transition.pause());
    return () => {
      for (const transition of transitions) {
        if (transition.playState === "paused") transition.play();
      }
    };
  }, [visible, stopped]);
  useEffect(() => {
    const desktop = matchMedia("(min-width: 800px)");
    const resize = () => {
      setWide(desktop.matches);
      if (!desktop.matches) show(false);
    };
    resize();
    desktop.addEventListener("change", resize);
    return () => desktop.removeEventListener("change", resize);
  }, []);
  useEffect(() => {
    const low = (navigator as Navigator & { deviceMemory?: number })
      .deviceMemory;
    if (
      stopped ||
      !visible ||
      !wide ||
      ready ||
      (low && low <= 2) ||
      navigator.hardwareConcurrency < 4
    )
      return;
    // Let the entrance and first line of typing finish before initializing GL.
    const id = setTimeout(() => {
      const gl = document
        .createElement("canvas")
        .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
      if (gl) {
        enable(true);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    }, 1550);
    return () => clearTimeout(id);
  }, [ready, stopped, visible, wide]);
  return (
    <div ref={ref} className="accent" aria-hidden>
      <div className="motes" />
      {!drawn && (
        <>
          <div className="ring-fallback" />
          <div className="sphere-fallback" />
          <div className="cube-fallback" />
        </>
      )}
      {wide && ready && <Ring active={visible && !stopped} show={show} />}
    </div>
  );
}
