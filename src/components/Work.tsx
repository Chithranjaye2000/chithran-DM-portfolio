"use client";
import { useEffect, useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as Slider } from "swiper";
import "swiper/css";
import { ArrowLeft, ArrowRight, Maximize2, Pause, Play } from "lucide-react";
import { creatives } from "@/data/media";
import { filters } from "@/data/catalog";
import Lightbox from "./Lightbox";
import { useInView, useStopped } from "./Motion";

export default function Work() {
  const [filter, select] = useState<string>(filters[0]);
  const [index, set] = useState(0);
  const [dialog, view] = useState(false);
  const [hold, pause] = useState(false);
  const [focused, focus] = useState(false);
  const [hover, over] = useState(false);
  const stopped = useStopped(),
    { ref, visible } = useInView<HTMLDivElement>();
  const swiper = useRef<Slider | null>(null);
  const images = creatives.filter(
    (item) => filter === filters[0] || item.tags.some((t) => t === filter),
  );
  const item = images[index] || images[0],
    count = images.length,
    loop = count >= 10;
  const thumbs = useRef<HTMLDivElement>(null);
  function jump(to: number) {
    const safe = (to + count) % count,
      slider = swiper.current;
    set(safe);
    if (!slider || slider.destroyed) return;
    if (loop) slider.slideToLoop(safe);
    else slider.slideTo(safe);
  }
  function step(dir: number) {
    jump(index + dir);
  }
  useEffect(() => {
    if (stopped || !visible || dialog || hold || hover || focused || count <= 1)
      return;
    const timer = setInterval(() => swiper.current?.slideNext(), 7200);
    return () => clearInterval(timer);
  }, [stopped, visible, dialog, hold, hover, focused, count, index]);
  useEffect(() => {
    const el = thumbs.current,
      button = el?.children[index] as HTMLElement | undefined;
    if (el && button)
      el.scrollTo({
        left: button.offsetLeft + button.offsetWidth / 2 - el.clientWidth / 2,
        behavior: stopped ? "instant" : "smooth",
      });
  }, [index, filter, stopped]);
  if (!item) return null;
  const controls = count > 1 && (
    <>
      <button
        className="icon"
        aria-label="Previous creative"
        onClick={() => step(-1)}
      >
        <ArrowLeft />
      </button>
      <span className="counter" aria-live="polite">
        {String(index + 1).padStart(2, "0")}{" "}
        <span>/ {String(count).padStart(2, "0")}</span>
      </span>
      <button
        className="icon"
        aria-label="Next creative"
        onClick={() => step(1)}
      >
        <ArrowRight />
      </button>
    </>
  );
  return (
    <div
      ref={ref}
      className="gallery"
      role="region"
      aria-label="Fancy Plaza creative gallery"
      onMouseEnter={() => over(true)}
      onMouseLeave={() => over(false)}
      onFocus={() => focus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) focus(false);
      }}
      onKeyDown={(e) => {
        if (dialog) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          step(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="filters justify-center">
        {filters.map(
          (label, i) =>
            (!i ||
              creatives.some((c) => c.tags.some((tag) => tag === label))) && (
              <button
                key={label}
                aria-pressed={filter === label}
                onClick={() => {
                  if (filter === label) return;
                  select(label);
                  set(0);
                }}
              >
                {label}
              </button>
            ),
        )}
      </div>
      <Swiper
        key={filter}
        centeredSlides
        slidesPerView="auto"
        loop={loop}
        rewind={!loop}
        speed={stopped ? 0 : 540}
        grabCursor={count > 1}
        onSwiper={(s) => {
          swiper.current = s;
        }}
        onSlideChange={(s) => set(s.realIndex)}
        className="showcase"
      >
        {images.map((art, i) => (
          <SwiperSlide key={art.id}>
            <button
              className="art"
              aria-label={(index === i ? "Enlarge " : "Show ") + art.title}
              tabIndex={i === index ? 0 : -1}
              onClick={(e) => {
                if (e.defaultPrevented || swiper.current?.allowClick === false)
                  return;
                if (i === index) view(true);
                else jump(i);
              }}
            >
              <img
                src={art.src}
                width={art.width}
                height={art.height}
                alt={art.alt}
                loading="lazy"
              />
              {index === i && (
                <span className="expand">
                  <Maximize2 size={18} />
                </span>
              )}
            </button>
          </SwiperSlide>
        ))}
      </Swiper>
      <div className="gallery-bar flex items-center justify-center gap-3">
        {controls}
        {count > 1 && !stopped && (
          <button
            className="icon"
            aria-label={hold ? "Resume slideshow" : "Pause slideshow"}
            onClick={() => pause(!hold)}
          >
            {hold ? <Play size={17} /> : <Pause size={17} />}
          </button>
        )}
      </div>
      <div className="thumbs" ref={thumbs}>
        {images.map((art, i) => (
          <button
            key={art.id}
            aria-label={"Select " + art.title}
            aria-pressed={index === i}
            onClick={() => jump(i)}
          >
            <img
              src={art.thumb ?? art.src}
              width={56}
              height={70}
              loading="lazy"
              alt=""
            />
          </button>
        ))}
      </div>
      {dialog && (
        <Lightbox
          title={item.title}
          alt={item.alt}
          image={item}
          actions={controls}
          step={step}
          close={() => {
            view(false);
            requestAnimationFrame(() =>
              ref.current
                ?.querySelector<HTMLButtonElement>(
                  ".swiper-slide-active button",
                )
                ?.focus({ preventScroll: true }),
            );
          }}
        />
      )}
    </div>
  );
}
