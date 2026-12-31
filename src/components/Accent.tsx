"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useStopped, useInView } from "./Motion";
const Ring = dynamic(() => import("./Ring"), { ssr: false });
export default function Accent() {
  const { ref, visible } = useInView<HTMLDivElement>();
  const [ready, enable] = useState(false),
    [drawn, show] = useState(false);
  const stopped = useStopped();
  useEffect(() => {
    document.getElementById("home")?.toggleAttribute("data-offscreen", !visible);
  }, [visible]);
  useEffect(() => {
    const low = (navigator as Navigator & { deviceMemory?: number })
      .deviceMemory;
    if (
      stopped ||
      !visible ||
      ready ||
      innerWidth < 800 ||
      (low && low <= 2) ||
      navigator.hardwareConcurrency < 4
    )
      return;
    const id = setTimeout(() => {
      const gl = document
        .createElement("canvas")
        .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
      if (gl) {
        enable(true);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    }, 700);
    return () => clearTimeout(id);
  }, [ready, stopped, visible]);
  return (
    <div ref={ref} className="accent" aria-hidden>
      {(!drawn || stopped) && <div className="ring-fallback" />}
      {ready && !stopped && <Ring active={visible} show={show} />}
    </div>
  );
}
