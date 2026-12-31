"use client";
import { useState } from "react";
import { ArrowUpRight, Expand, Play, Pause } from "lucide-react";
import { certificates } from "@/data/catalog";
import { media } from "@/data/media";
import { external } from "@/data/identity";
import { tools } from "@/data/content";
import Lightbox from "./Lightbox";
import { useStopped, useInView } from "./Motion";

export function Courses() {
  const [current, open] = useState<(typeof certificates)[number]>();
  return (
    <div className="courses">
      {certificates.map((c) => {
        const asset = media.certificates[c.id];
        const body = (
          <>
            <span>
              <strong>{c.title}</strong>
              <small>
                {c.issuer} · {c.date}
              </small>
            </span>
            {asset ? <Expand /> : c.link ? <ArrowUpRight /> : null}
          </>
        );
        return asset ? (
          <button
            key={c.id}
            onClick={() => open(c)}
            aria-label={"Preview certificate for " + c.title}
          >
            {body}
          </button>
        ) : c.link ? (
          <a
            key={c.id}
            href={c.link}
            {...external}
            aria-label={c.title + " course details"}
          >
            {body}
          </a>
        ) : (
          <div key={c.id}>{body}</div>
        );
      })}
      {current && (
        <Lightbox
          title={current.title}
          alt={current.alt}
          image={media.certificates[current.id]}
          close={() => open(undefined)}
        />
      )}
    </div>
  );
}

export function ToolBelt() {
  const stopped = useStopped();
  const { ref, visible } = useInView<HTMLDivElement>();
  const [hold, pause] = useState(false);
  return (
    <div ref={ref}>
      {!stopped && (
        <button
          className="icon marquee-control"
          onClick={() => pause(!hold)}
          aria-label={hold ? "Resume tools" : "Pause tools"}
        >
          {hold ? <Play size={17} /> : <Pause size={17} />}
        </button>
      )}
      <div
        className={"marquee " + (!visible || hold ? "held" : "")}
        tabIndex={0}
        role="region"
        aria-label="Tools and purposes"
      >
        <div className="track">
          {[0, 1].map((i) => (
            <ul key={i} aria-hidden={i === 1}>
              {tools.map(([name, use], j) => (
                <li className="glass" key={name}>
                  <span className="tag">
                    {String(j + 1).padStart(2, "0")} /
                  </span>
                  <strong>{name}</strong>
                  <span>{use}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
