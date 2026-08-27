import type { Transition } from "motion/react";

/** Exponential ease out. Everything enters from an already visible default. */
export const EASE_ENTER = [0.16, 1, 0.3, 1] as const;
export const EASE_EXIT = [0.4, 0, 1, 1] as const;

export const t = {
  /** Small state flips: chips, colours, icon swaps. */
  quick: { duration: 0.18, ease: EASE_ENTER } satisfies Transition,
  /** Screen and list entrances. */
  enter: { duration: 0.28, ease: EASE_ENTER } satisfies Transition,
  /** Leaving content should get out of the way faster than it arrived. */
  exit: { duration: 0.16, ease: EASE_EXIT } satisfies Transition,
  /** Anything the finger is meant to feel: sheets, tab indicator, drags. */
  spring: { type: "spring", stiffness: 420, damping: 34, mass: 0.9 } satisfies Transition,
  /** Softer spring for large travelling surfaces. */
  sheet: { type: "spring", stiffness: 320, damping: 32, mass: 1 } satisfies Transition,
} as const;

export const riseIn = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
};
