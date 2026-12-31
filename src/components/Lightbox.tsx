"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { X, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import type { ImageAsset } from "@/data/catalog";

export default function Lightbox({
  image,
  title,
  alt,
  close,
  actions,
  step,
}: {
  image: ImageAsset;
  title: string;
  alt: string;
  close: () => void;
  actions?: ReactNode;
  step?: (dir: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [zoom, set] = useState(1);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!,
      origin = document.activeElement;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = old;
      if (origin instanceof HTMLElement) origin.focus({ preventScroll: true });
    };
  }, []);
  function resize(next: number) {
    const el = stage.current!,
      x = (el.scrollLeft + el.clientWidth / 2) / zoom,
      y = (el.scrollTop + el.clientHeight / 2) / zoom;
    set(next);
    requestAnimationFrame(() =>
      el.scrollTo(
        x * next - el.clientWidth / 2,
        y * next - el.clientHeight / 2,
      ),
    );
  }
  return (
    <dialog
      className="viewer"
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if (!step || zoom !== 1) return;
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
    >
      <div className="bar">
        <strong>{title}</strong>
        <button className="icon" aria-label="Close preview" onClick={close}>
          <X />
        </button>
      </div>
      <div
        className="zoom"
        ref={stage}
        tabIndex={0}
        role="region"
        aria-label="Scrollable image"
        onDoubleClick={() => resize(zoom === 1 ? 2 : 1)}
      >
        <img
          src={image.src}
          width={image.width}
          height={image.height}
          alt={alt}
          style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}
        />
      </div>
      <div className="viewer-actions flex flex-wrap justify-center items-center gap-2">
        {actions}
        <button
          className="icon"
          disabled={zoom <= 1}
          aria-label="Zoom out"
          onClick={() => resize(zoom - 0.5)}
        >
          <ZoomOut />
        </button>
        <button
          className="reset"
          onClick={() => resize(1)}
          aria-label="Reset zoom"
        >
          <RotateCcw size={16} />
          {zoom * 100}%
        </button>
        <button
          className="icon"
          disabled={zoom >= 4}
          aria-label="Zoom in"
          onClick={() => resize(zoom + 0.5)}
        >
          <ZoomIn />
        </button>
      </div>
    </dialog>
  );
}
