"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import { useStopped } from "./Motion";

type Destination = "work" | "contact";
type Close = (destination?: Destination) => void;

export default function PortfolioDialog({
  label,
  heading,
  onDismiss,
  onStep,
  children,
}: {
  label: string;
  heading: ReactNode;
  onDismiss: () => void;
  onStep?: (direction: number) => void;
  children: (close: Close, closing: boolean) => ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const stopped = useStopped();
  const [exit, setExit] = useState<{ target?: Destination } | null>(null);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    const origin = document.activeElement;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    dialog.showModal();
    dialog
      .querySelector<HTMLButtonElement>(".dialog-bar button")
      ?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      root.style.overflow = overflow;
      if (origin instanceof HTMLElement) origin.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (!exit) return;
    const timer = window.setTimeout(
      () => {
        onDismiss();
        const { target } = exit;
        if (target)
          requestAnimationFrame(() => {
            window.location.hash = target;
          });
      },
      stopped ? 0 : 180,
    );
    return () => window.clearTimeout(timer);
  }, [exit, stopped, onDismiss]);

  const closing = exit !== null;
  function close(target?: Destination) {
    if (!closing) setExit({ target });
  }

  return (
    <dialog
      className="portfolio-dialog"
      ref={ref}
      aria-label={label}
      data-closing={closing}
      onCancel={(event) => {
        // A nested image preview handles its own Escape key.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      onKeyDown={(event) => {
        if (closing || event.altKey || event.ctrlKey || event.metaKey) return;
        if (
          onStep &&
          (event.key === "ArrowLeft" || event.key === "ArrowRight")
        ) {
          event.preventDefault();
          onStep(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="dialog-panel">
        <div className="dialog-bar">
          {heading}
          <button
            className="icon"
            aria-label="Close dialog"
            onClick={() => close()}
          >
            <X size={21} />
          </button>
        </div>
        {children(close, closing)}
      </div>
    </dialog>
  );
}
