"use client";
import { useState, useEffect, useRef } from "react";
import { ArrowUpRight, Play, Film, FolderOpen } from "lucide-react";
import { projects, categories, type Category } from "@/data/catalog";
import { external } from "@/data/identity";
import { clips, media } from "@/data/media";
import { copy } from "@/data/content";
import VideoPlayer from "./VideoPlayer";
import { useStopped } from "./Motion";

function Reel({ clip }: { clip: (typeof clips)[number] }) {
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useStopped();
  const [mode, set] = useState<"idle" | "preview" | "play" | "error">("idle");
  const modeRef = useRef(mode);
  function change(state: typeof mode) {
    modeRef.current = state;
    set(state);
  }
  function stop() {
    video.current?.pause();
    if (modeRef.current === "preview") change("idle");
  }
  function start(preview: boolean) {
    if (
      preview &&
      (modeRef.current !== "idle" ||
        stopped ||
        !matchMedia("(hover:hover) and (pointer:fine)").matches)
    )
      return;
    const el = video.current!;
    document.querySelectorAll("video").forEach((v) => {
      if (el !== v) {
        if (preview && !v.paused && v.controls) return;
        v.pause();
      }
    });
    if (
      preview &&
      Array.from(document.querySelectorAll("video")).some(
        (v) => !v.paused && v.controls,
      )
    )
      return;
    if (!el.hasAttribute("src")) el.src = clip.src;
    el.muted = preview;
    change(preview ? "preview" : "play");
    if (!preview) el.currentTime = 0;
    el.play().catch((e) => {
      if (e.name !== "AbortError") change(preview ? "idle" : "error");
    });
  }
  useEffect(() => {
    const el = video.current!;
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) el.pause();
    });
    const hidden = () => {
      if (document.hidden) el.pause();
    };
    observer.observe(el);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", hidden);
      el.pause();
    };
  }, []);
  useEffect(() => {
    if (stopped && modeRef.current === "preview") video.current?.pause();
  }, [stopped]);
  const duration = Math.round(clip.duration);
  return (
    <figure>
      <div
        className="film"
        style={{ aspectRatio: clip.width + "/" + clip.height }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") start(true);
        }}
        onPointerLeave={() => {
          if (mode === "preview") stop();
        }}
      >
        <video
          ref={video}
          aria-label={clip.title}
          width={clip.width}
          height={clip.height}
          controls={mode === "play"}
          preload="none"
          playsInline
          onPlay={(e) => {
            document.querySelectorAll("video").forEach((v) => {
              if (e.currentTarget !== v) v.pause();
            });
          }}
          onPause={() => {
            if (modeRef.current === "preview") change("idle");
          }}
          onEnded={() => change("idle")}
        >
          {clip.captions && (
            <track
              kind="captions"
              src={clip.captions}
              srcLang="en"
              label="English"
            />
          )}
        </video>
        {mode !== "play" && (
          <button
            aria-label={"Play " + clip.title}
            onClick={() => start(false)}
          >
            {mode !== "preview" && (
              <img
                src={clip.poster}
                width={clip.width}
                height={clip.height}
                loading="lazy"
                alt={clip.alt}
              />
            )}
            <span className="play">
              <Play fill="currentColor" size={21} />
            </span>
            <span className="duration">
              {mode === "error"
                ? "Retry"
                : Math.floor(duration / 60) +
                  ":" +
                  String(duration % 60).padStart(2, "0")}
            </span>
          </button>
        )}
      </div>
      <figcaption>
        <h3>{clip.title}</h3>
        <p>{clip.category}</p>
      </figcaption>
    </figure>
  );
}
export function Lab() {
  return clips.length ? (
    <div className="reels">
      {clips.map((clip) => (
        <Reel key={clip.id} clip={clip} />
      ))}
    </div>
  ) : null;
}
export function Technical() {
  const [cat, select] = useState<Category | "all">("all");
  const [selected, setSelected] = useState<number | null>(null);
  function open(index: number, trigger: HTMLButtonElement) {
    trigger.focus({ preventScroll: true });
    document.querySelectorAll("video").forEach((video) => video.pause());
    setSelected(index);
  }
  const entries = projects.filter(
    (item) => cat === "all" || cat === item.category,
  );
  return (
    <>
      <div className="meta flex items-center flex-wrap gap-4">
        <span className="inline-flex items-center gap-2">
          <Film size={17} /> Video editing: CapCut
        </span>
        <span aria-live="polite">
          {entries.length} {entries.length === 1 ? "video" : "videos"}
        </span>
      </div>
      <div className="filters">
        {(["all", ...Object.keys(categories)] as (Category | "all")[]).map(
          (id) => (
            <button
              key={id}
              aria-pressed={id === cat}
              onClick={() => select(id)}
            >
              {id === "all" ? "All Videos" : categories[id]}{" "}
              <span>
                (
                {id === "all"
                  ? projects.length
                  : projects.filter((p) => p.category === id).length}
                )
              </span>
            </button>
          ),
        )}
      </div>
      <p className="collection-note flex gap-3 items-center">
        <FolderOpen size={19} />
        {copy.drive}
      </p>
      <div className="video-grid">
        {entries.map((project, index) => {
          const thumb = media.technical[project.id];
          return (
            <article
              key={project.id}
              data-project={project.id}
              className={
                "project glass " +
                (cat === "all" && project.id === "01" ? "featured " : "") +
                (!thumb ? "text-only" : "")
              }
            >
              {thumb && (
                <button
                  className="cover"
                  aria-label={"Play " + project.title}
                  aria-haspopup="dialog"
                  onClick={(event) => open(index, event.currentTarget)}
                >
                  <img {...thumb} alt={project.alt} loading="lazy" />
                  <span className="play">
                    <Play size={22} fill="currentColor" />
                  </span>
                </button>
              )}
              <div className="description">
                <div className="tag">
                  {project.id} / {categories[project.category]}
                </div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <div className="project-actions">
                  <button
                    aria-haspopup="dialog"
                    onClick={(event) => open(index, event.currentTarget)}
                  >
                    Watch Video
                  </button>
                  <a
                    className="inline-link"
                    href={project.viewUrl}
                    {...external}
                  >
                    Open in Google Drive <ArrowUpRight size={17} />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {selected !== null && (
        <VideoPlayer
          entries={entries}
          initialIndex={selected}
          onDismiss={() => setSelected(null)}
        />
      )}
    </>
  );
}
