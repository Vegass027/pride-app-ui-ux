import { motion } from "motion/react";
import { cn } from "../../lib/cn";
import { t } from "../../lib/motion";
import { haptic } from "../../lib/telegram";

export type SegmentOption<T extends string> = {
  value: T;
  label: string;
  count?: number;
};

/**
 * Inverted-thumb segmented control. Ink fills the active segment so the accent
 * colours stay reserved for real status meaning.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  id,
  className,
}: {
  options: Array<SegmentOption<T>>;
  value: T;
  onChange: (next: T) => void;
  /** unique per instance so the sliding thumb does not jump between controls */
  id: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "flex rounded-md border border-edge bg-leaf2 p-[3px]",
        className,
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => {
              if (!active) haptic.select();
              onChange(opt.value);
            }}
            className="relative flex-1 rounded-[7px] px-2 py-2 text-sm font-medium tracking-tight"
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                transition={t.spring}
                className="absolute inset-0 rounded-[7px] bg-ink"
              />
            )}
            <span
              className={cn(
                "relative z-10 transition-colors duration-200",
                active ? "text-canvas" : "text-ink-3",
              )}
            >
              {opt.label}
              {opt.count !== undefined && (
                <span className={cn("num ml-1.5", active ? "opacity-70" : "opacity-60")}>
                  {opt.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Horizontal scrolling filter chips. Single select. */
export function ChipRow<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="no-bar -mx-gutter flex gap-2 overflow-x-auto px-gutter">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => {
              if (!active) haptic.select();
              onChange(opt.value);
            }}
            className={cn(
              "press h-9 shrink-0 rounded-full px-3.5 text-sm font-medium tracking-tight",
              "border transition-colors duration-200 ease-enter",
              active
                ? "border-ink bg-ink text-canvas"
                : "border-edge bg-leaf2 text-ink-2 hover:border-ink-3",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
