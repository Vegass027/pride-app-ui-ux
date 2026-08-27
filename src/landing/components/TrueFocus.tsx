import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../lib/cn";

type FocusRect = { x: number; y: number; width: number; height: number };

/**
 * TrueFocus, ported from the Svelte original to React + Motion.
 *
 * The mechanic is unchanged: every word but one is blurred, and a bracket frame
 * travels to whichever word currently holds focus. Two deliberate deviations
 * from the reference implementation, both required by this design system:
 *
 * 1. `glowColor` defaults to `none`. The reference draws a `drop-shadow` halo on
 *    each corner; this system forbids outer glow as a status language, so the
 *    brackets are hairline marks and nothing else. Pass a colour to opt back in.
 * 2. `prefers-reduced-motion` collapses the whole thing: every word renders
 *    sharp, the cycle never starts and the frame is not drawn, because a
 *    permanently blurred headline is unreadable, not calm.
 *
 * The overlay animates `width`/`height` as well as `x`/`y`. That is normally off
 * limits, but the element is absolutely positioned and has no siblings to push,
 * so the cost is one composited box and never a document reflow.
 */
export function TrueFocus({
  sentence = "True Focus",
  separator = " ",
  manualMode = false,
  blurAmount = 5,
  borderColor = "currentColor",
  glowColor,
  animationDuration = 0.5,
  pauseBetweenAnimations = 1,
  className,
  wordClassName,
}: {
  sentence?: string;
  separator?: string;
  manualMode?: boolean;
  blurAmount?: number;
  borderColor?: string;
  glowColor?: string;
  animationDuration?: number;
  pauseBetweenAnimations?: number;
  className?: string;
  wordClassName?: string;
}) {
  const reduce = useReducedMotion();
  const words = sentence.split(separator);

  const [index, setIndex] = useState(0);
  const lastActive = useRef(0);

  const containerEl = useRef<HTMLSpanElement>(null);
  const wordEls = useRef<Array<HTMLSpanElement | null>>([]);
  const [rect, setRect] = useState<FocusRect | null>(null);

  /* The cycle. Manual mode hands control to hover and focus instead. */
  useEffect(() => {
    if (manualMode || reduce) return;
    const id = window.setInterval(
      () => setIndex((prev) => (prev + 1) % words.length),
      (animationDuration + pauseBetweenAnimations) * 1000,
    );
    return () => window.clearInterval(id);
  }, [animationDuration, manualMode, pauseBetweenAnimations, reduce, words.length]);

  /* Measure the active word. Remeasured on resize and on webfont swap, both of
     which move the words after the first paint. A plain effect is enough: the
     frame is not rendered at all until a rect exists, so there is nothing to
     flash in the wrong place. */
  useEffect(() => {
    if (reduce) return;

    const measure = () => {
      const container = containerEl.current;
      const word = wordEls.current[index];
      if (!container || !word) return;
      const parent = container.getBoundingClientRect();
      const active = word.getBoundingClientRect();
      setRect({
        x: active.left - parent.left,
        y: active.top - parent.top,
        width: active.width,
        height: active.height,
      });
    };

    measure();

    const observer = new ResizeObserver(measure);
    if (containerEl.current) observer.observe(containerEl.current);
    document.fonts?.ready.then(measure).catch(() => undefined);

    return () => observer.disconnect();
  }, [index, reduce, sentence]);

  return (
    <span
      ref={containerEl}
      className={cn("relative flex flex-wrap items-center gap-x-[0.28em] gap-y-1", className)}
    >
      {words.map((word, i) => {
        const active = reduce || i === index;
        return (
          <span
            key={`${word}-${i}`}
            ref={(el) => {
              wordEls.current[i] = el;
            }}
            onMouseEnter={() => {
              if (!manualMode) return;
              lastActive.current = i;
              setIndex(i);
            }}
            onMouseLeave={() => {
              if (!manualMode) return;
              setIndex(lastActive.current);
            }}
            className={cn("relative", manualMode && "cursor-default", wordClassName)}
            style={{
              filter: active ? "blur(0px)" : `blur(${blurAmount}px)`,
              transition: reduce ? undefined : `filter ${animationDuration}s ease`,
            }}
          >
            {word}
          </span>
        );
      })}

      {!reduce && rect && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 box-border"
          initial={{ opacity: 0, x: rect.x, y: rect.y, width: rect.width, height: rect.height }}
          animate={{ opacity: 1, x: rect.x, y: rect.y, width: rect.width, height: rect.height }}
          transition={{ duration: animationDuration, ease: [0.16, 1, 0.3, 1] }}
          style={{ borderColor }}
        >
          {CORNERS.map((corner) => (
            <span
              key={corner.key}
              className={cn("absolute h-3 w-3 rounded-[2px] border-2", corner.className)}
              style={{
                borderColor,
                filter: glowColor ? `drop-shadow(0 0 4px ${glowColor})` : undefined,
              }}
            />
          ))}
        </motion.span>
      )}
    </span>
  );
}

const CORNERS = [
  { key: "tl", className: "-left-2 -top-2 border-b-0 border-r-0" },
  { key: "tr", className: "-right-2 -top-2 border-b-0 border-l-0" },
  { key: "bl", className: "-bottom-2 -left-2 border-r-0 border-t-0" },
  { key: "br", className: "-bottom-2 -right-2 border-l-0 border-t-0" },
] as const;
