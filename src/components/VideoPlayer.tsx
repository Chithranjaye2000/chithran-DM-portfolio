"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  LoaderCircle,
} from "lucide-react";
import { categories, type projects } from "@/data/catalog";
import { external } from "@/data/identity";
import PortfolioDialog from "./PortfolioDialog";

type Project = (typeof projects)[number];

function DrivePreview({ project }: { project: Project }) {
  const [status, setStatus] = useState<"loading" | "loaded" | "slow">(
    "loading",
  );
  useEffect(() => {
    if (status !== "loading") return;
    const timeout = window.setTimeout(() => setStatus("slow"), 10000);
    return () => window.clearTimeout(timeout);
  }, [status]);
  return (
    <>
      <div className="drive-stage">
        {status === "loading" && (
          <span role="status">
            <LoaderCircle size={22} /> Loading preview…
          </span>
        )}
        <iframe
          title={project.title}
          src={project.previewUrl}
          allowFullScreen
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("slow")}
        />
      </div>
      <small role="status">
        {status === "slow"
          ? "The preview is taking longer than expected. Open the video in Google Drive."
          : "If the preview won’t play, open the video in Google Drive."}
      </small>
    </>
  );
}

export default function VideoPlayer({
  entries,
  initialIndex,
  onDismiss,
}: {
  entries: Project[];
  initialIndex: number;
  onDismiss: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const project = entries[index];
  const count = entries.length;
  const step = (by: number) => setIndex((i) => (i + by + count) % count);
  return (
    <PortfolioDialog
      label="Technical video player"
      onDismiss={onDismiss}
      onStep={count > 1 ? step : undefined}
      heading={
        <>
          <span className="counter">
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(count).padStart(2, "0")}
          </span>
          <a className="inline-link" href={project.viewUrl} {...external}>
            Open in Google Drive <ArrowUpRight size={17} />
          </a>
        </>
      }
    >
      {(_, closing) => (
        <div className="drive-player">
          {closing ? (
            <div className="drive-stage" />
          ) : (
            <DrivePreview key={project.id} project={project} />
          )}
          <div className="drive-info">
            <div aria-live="polite">
              <span className="tag">{categories[project.category]}</span>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
            </div>
            <div className="flex gap-2">
              <button
                className="icon"
                aria-label="Previous video"
                disabled={count === 1}
                onClick={() => step(-1)}
              >
                <ArrowLeft size={20} />
              </button>
              <button
                className="icon"
                aria-label="Next video"
                disabled={count === 1}
                onClick={() => step(1)}
              >
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </PortfolioDialog>
  );
}
