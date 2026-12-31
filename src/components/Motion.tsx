"use client";
import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import { ArrowUpRight, Menu, X, Pause, Play } from "lucide-react";
import { nav, person, roles } from "@/data/identity";
import { Monogram } from "./Marks";

const signal = "portfolio-motion";
function subscribe(callback: () => void) {
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  window.addEventListener(signal, callback);
  return () => {
    mq.removeEventListener("change", callback);
    window.removeEventListener(signal, callback);
  };
}
function stopped() {
  return (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.hasAttribute("data-paused")
  );
}
export function useStopped() {
  return useSyncExternalStore(subscribe, stopped, () => true);
}
export function useInView<T extends HTMLElement>(ancestor?: string) {
  const ref = useRef<T>(null);
  const [visible, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let shown = false;
    const update = () => set(shown && !document.hidden);
    const observer = new IntersectionObserver(([e]) => {
      shown = e.isIntersecting;
      update();
    });
    observer.observe(ancestor ? (el.closest(ancestor) ?? el) : el);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ancestor]);
  return { ref, visible };
}
export function Header() {
  const [active, setActive] = useState("home");
  const [open, toggle] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("main>section"));
    const update = () => {
      const id =
        sections
          .filter(
            (el) => el.getBoundingClientRect().top <= window.innerHeight * 0.36,
          )
          .at(-1)?.id || "home";
      setActive(
        (
          {
            performance: "experience",
            tools: "skills",
            education: "skills",
          } as Record<string, string>
        )[id] || id,
      );
    };
    const close = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) toggle(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menu.current?.ariaExpanded === "true") {
        toggle(false);
        menu.current.focus();
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, []);
  return (
    <header ref={header} className="navbar frame">
      <a
        className="brand"
        href="#home"
        onClick={() => toggle(false)}
        aria-label="Chithran Jayathunga home"
      >
        <Monogram />
      </a>
      <button
        className="menu icon"
        ref={menu}
        aria-controls="navigation"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => toggle(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav id="navigation" className={open ? "open" : ""} aria-label="Main">
        {nav.map(([id, label]) => (
          <a
            key={id}
            aria-current={active === id ? "location" : undefined}
            href={"#" + id}
            onClick={() => toggle(false)}
          >
            {label}
          </a>
        ))}
      </nav>
      <a
        href="#contact"
        aria-current={active === "contact" ? "location" : undefined}
        className="talk"
        onClick={() => toggle(false)}
      >
        Let’s Talk <ArrowUpRight size={18} />
      </a>
    </header>
  );
}
const delays = { typing: 78, holding: 2000, deleting: 36, waiting: 350 };
type Typewriter = {
  index: number;
  length: number;
  phase: keyof typeof delays;
};

function advanceRole({ index, length, phase }: Typewriter): Typewriter {
  if (phase === "waiting") {
    return { index: (index + 1) % roles.length, length: 1, phase: "typing" };
  }
  if (phase === "typing") {
    return {
      index,
      length: length + 1,
      phase: length + 1 === roles[index].length ? "holding" : "typing",
    };
  }
  // The first deletion ends the hold. The last one starts the blank pause.
  return {
    index,
    length: length - 1,
    phase: length === 1 ? "waiting" : "deleting",
  };
}

export function Role() {
  const stopped = useStopped(),
    { ref, visible } = useInView<HTMLParagraphElement>("#home");
  const [step, setStep] = useState<Typewriter>({
    index: roles.indexOf("Digital Marketer"),
    length: 0,
    phase: "typing",
  });
  const remaining = useRef<number | null>(null);
  useEffect(() => {
    if (stopped || !visible) return;
    const delay = remaining.current ?? delays[step.phase];
    const due = performance.now() + delay;
    let pending = true;
    const id = window.setTimeout(() => {
      pending = false;
      remaining.current = null;
      setStep(advanceRole);
    }, delay);
    return () => {
      window.clearTimeout(id);
      if (pending) remaining.current = Math.max(0, due - performance.now());
    };
  }, [step, stopped, visible]);
  return (
    <p ref={ref} className="role">
      <span className="role-static">{person.title}</span>
      <span className="role-typed" data-phase={step.phase} aria-hidden>
        {roles[step.index].slice(0, step.length)}
      </span>
    </p>
  );
}
export function Motion() {
  const paused = useStopped();
  useEffect(() => {
    if (!location.hash && !stopped()) {
      try {
        if (!sessionStorage.getItem("cj-entered")) {
          document.querySelector(".brand svg")?.animate(
            [
              { opacity: 0.3, transform: "scale(.62) rotate(-14deg)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 680, easing: "ease-out" },
          );
          // A transformed letter needs its own slice of the line's gradient
          // until it can rejoin the shared text mask after the entrance.
          const letters = Array.from(
            document.querySelectorAll<HTMLElement>(".name-letter"),
            (letter) => ({
              letter,
              width: letter.parentElement!.offsetWidth,
              left: letter.offsetLeft,
            }),
          );
          letters.forEach(({ letter, width, left }, i) => {
            letter.style.setProperty("--line-width", width + "px");
            letter.style.setProperty("--letter-x", -left + "px");
            letter.style.setProperty("--delay", 18 * i + "ms");
            letter.toggleAttribute("data-enter", true);
            const finish = () => {
              letter.removeAttribute("data-enter");
              letter.removeEventListener("animationend", finish);
              letter.removeEventListener("animationcancel", finish);
            };
            letter.addEventListener("animationend", finish);
            letter.addEventListener("animationcancel", finish);
          });
          sessionStorage.setItem("cj-entered", "1");
        }
      } catch {}
    }
  }, []);
  useEffect(() => {
    if (paused) return;
    let disposed = false,
      cleanup = () => {};
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        const ctx = gsap.context(() => {
          document
            .querySelectorAll("h2,.job")
            .forEach((el) =>
              gsap.from(el, {
                y: 25,
                opacity: 0.48,
                duration: 0.7,
                ease: "power3.out",
                scrollTrigger: { trigger: el, start: "top 94%", once: true },
              }),
            );
          gsap.from(".spine", {
            scaleY: 0,
            transformOrigin: "top",
            scrollTrigger: {
              trigger: ".timeline",
              start: "top 80%",
              end: "bottom 70%",
              scrub: 0.5,
            },
          });
          document
            .querySelectorAll<HTMLElement>("[data-figure]")
            .forEach((el) => {
              const final = el.dataset.figure!,
                goal = Number(final.replace(/[^\d.]/g, "")),
                currency = final.startsWith("$"),
                value = { n: 0 };
              if (el.dataset.counted) return;
              gsap.to(value, {
                n: goal,
                duration: 1.3,
                ease: "power2.out",
                scrollTrigger: { trigger: el, start: "top 92%", once: true },
                onUpdate() {
                  el.textContent = currency
                    ? "$" + value.n.toFixed(2)
                    : Math.round(value.n)
                        .toLocaleString("en-US")
                        .padStart(final === "04" ? 2 : 1, "0");
                },
                onComplete() {
                  el.textContent = final;
                  el.dataset.counted = "yes";
                },
              });
            });
        });
        const observer = new ResizeObserver(() => ScrollTrigger.refresh());
        observer.observe(document.querySelector("main")!);
        cleanup = () => {
          observer.disconnect();
          ctx.revert();
          document
            .querySelectorAll<HTMLElement>("[data-figure]")
            .forEach((el) => (el.textContent = el.dataset.figure!));
        };
      },
    );
    return () => {
      disposed = true;
      cleanup();
    };
  }, [paused]);
  useEffect(() => {
    if (paused || !matchMedia("(hover:hover) and (pointer:fine)").matches)
      return;
    const root = document.documentElement,
      hero = document.getElementById("home")!;
    let prev: HTMLElement | null = null;
    const reset = () => {
      prev?.style.removeProperty("--dx");
      prev?.style.removeProperty("--dy");
      prev = null;
    };
    function move(e: PointerEvent) {
      root.style.setProperty("--mx", e.clientX + "px");
      root.style.setProperty("--my", e.clientY + "px");
      if (scrollY < hero.offsetHeight) {
        hero.style.setProperty("--px", String(e.clientX / innerWidth - 0.5));
        hero.style.setProperty("--py", String(e.clientY / innerHeight - 0.5));
      }
      const target = (e.target as Element).closest<HTMLElement>(".tilt,.cta");
      if (prev !== target) reset();
      if (target) {
        const r = target.getBoundingClientRect();
        target.style.setProperty(
          "--dx",
          String((e.clientX - r.left) / r.width - 0.5),
        );
        target.style.setProperty(
          "--dy",
          String((e.clientY - r.top) / r.height - 0.5),
        );
        prev = target;
      }
    }
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      reset();
      hero.style.removeProperty("--px");
      hero.style.removeProperty("--py");
    };
  }, [paused]);
  return (
    <>
      <div className="cursor-glow" aria-hidden />
      <button
        type="button"
        className="motion-toggle icon"
        aria-label={paused ? "Resume motion" : "Pause motion"}
        title={paused ? "Resume motion" : "Pause motion"}
        onClick={() => {
          document.documentElement.toggleAttribute("data-paused");
          window.dispatchEvent(new Event(signal));
        }}
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </>
  );
}
