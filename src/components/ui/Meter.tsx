import { cn } from "../../lib/cn";

type Tone = "moss" | "flare" | "ink";

const FILL: Record<Tone, string> = {
  moss: "bg-moss",
  flare: "bg-flare",
  ink: "bg-ink",
};

/**
 * Discrete tick meter. Reads like an instrument scale rather than a filled
 * progress track, and it makes "how many fines am I covered for" countable.
 */
export function TickMeter({
  total,
  filled,
  tone = "moss",
  className,
}: {
  total: number;
  filled: number;
  tone?: Tone;
  className?: string;
}) {
  const capped = Math.min(total, 16);
  const scale = total > capped ? capped / total : 1;
  const lit = Math.round(Math.min(filled, total) * scale);
  return (
    <div className={cn("flex h-4 items-end gap-[3px]", className)} aria-hidden>
      {Array.from({ length: capped }, (_, i) => (
        <span
          key={i}
          className={cn(
            "w-[3px] rounded-full transition-colors duration-300 ease-enter",
            i < lit ? cn(FILL[tone], "h-4") : "h-2.5 bg-edge",
          )}
        />
      ))}
    </div>
  );
}

/**
 * Relative value line for ranked rows. Sits on a hairline baseline instead of a
 * heavy filled track, so ten of them stacked still read as a list, not a chart.
 */
export function ValueLine({
  ratio,
  tone = "ink",
  className,
}: {
  ratio: number;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div className={cn("relative h-[2px] w-full bg-edgesoft", className)} aria-hidden>
      <span
        className={cn(
          "absolute inset-y-0 left-0 rounded-full transition-[width] duration-500 ease-enter",
          FILL[tone],
        )}
        style={{ width: `${Math.max(2, Math.min(100, ratio * 100))}%` }}
      />
    </div>
  );
}

/**
 * Progress on the character axis, counted rather than filled.
 *
 * The progress axis deliberately does not reuse the money tones. It accumulates
 * in ink over `ink-wash`, so growth reads as ink collecting in a register and
 * never as an XP bar.
 */
/**
 * Progress on the character axis, counted rather than filled.
 *
 * The progress axis deliberately does not reuse the money tones. It accumulates
 * in ink over `ink-wash`, so growth reads as ink collecting in a register and
 * never as an XP bar.
 *
 * Two variants, because the two jobs are different. `spread` fills the width and
 * is used where the scale is a real range with labelled ends, like the distance
 * between two status thresholds. `count` uses fixed 3px ticks so a stack of stat
 * rows stays countable instead of collapsing into solid bars at full value.
 * Frozen scales drop to a dashed baseline.
 */
export function ThresholdScale({
  ratio,
  ticks = 18,
  variant = "spread",
  frozen,
  className,
}: {
  ratio: number;
  ticks?: number;
  variant?: "spread" | "count";
  frozen?: boolean;
  className?: string;
}) {
  const lit = frozen ? 0 : Math.round(Math.max(0, Math.min(1, ratio)) * ticks);
  return (
    <div
      className={cn(
        "flex h-2.5 items-end",
        variant === "spread" ? "gap-[3px]" : "gap-[4px]",
        className,
      )}
      aria-hidden
    >
      {Array.from({ length: ticks }, (_, i) => (
        <span
          key={i}
          className={cn(
            "rounded-[1px] transition-colors duration-300 ease-enter",
            variant === "spread" ? "flex-1" : "w-[3px] shrink-0",
            i < lit ? "h-2.5 bg-ink" : frozen ? "h-1 bg-edge" : "h-1 bg-ink-wash",
          )}
        />
      ))}
    </div>
  );
}
