import { useMemo } from "react";
import { cn } from "../lib/cn";
import { timeOfDay } from "../lib/format";
import { Mark } from "./ui/Glyph";

const DAY_MINUTES = 1440;
const TICK_STEP = 30;
const LABEL_HOURS = [0, 6, 12, 18, 24];

type Band = { from: number; to: number };

/** A window that crosses midnight becomes two bands on a 0 to 24 scale. */
function bands(start: number, end: number): Band[] {
  if (start === end) return [];
  if (start < end) return [{ from: start, to: end }];
  return [
    { from: start, to: DAY_MINUTES },
    { from: 0, to: end },
  ];
}

function inBands(list: Band[], minute: number): boolean {
  return list.some((b) => minute >= b.from && minute <= b.to);
}

/**
 * The day as a two-act instrument scale.
 *
 * Act one is the check-in window: the only interval where the day can still be
 * closed. Act two is the catch window, which opens the moment the first one shuts
 * and runs until the buffer before tomorrow's window. A missed day costs nothing
 * until someone reports it inside act two, so a single-act tape would hide the
 * half of the day where the money actually moves.
 *
 * Moss band means safe, hazard hatch means reportable. Ticks already burned are
 * filled solid, the ink needle with the diamond head marks now.
 */
export function DeadlineTape({
  windowStart,
  windowEnd,
  huntStart,
  huntEnd,
  now,
  phase,
  className,
}: {
  windowStart: number;
  windowEnd: number;
  huntStart: number;
  huntEnd: number;
  /** minutes from midnight, fractional is fine */
  now: number;
  phase: "open" | "urgent" | "done" | "hunt" | "closed";
  className?: string;
}) {
  const checkBands = useMemo(() => bands(windowStart, windowEnd), [windowEnd, windowStart]);
  const huntBands = useMemo(() => bands(huntStart, huntEnd), [huntEnd, huntStart]);

  const ticks = useMemo(
    () =>
      Array.from({ length: DAY_MINUTES / TICK_STEP + 1 }, (_, i) => {
        const minute = i * TICK_STEP;
        return {
          minute,
          isHour: minute % 60 === 0,
          isMajor: minute % 360 === 0,
          check: inBands(checkBands, minute),
          hunt: inBands(huntBands, minute),
          past: minute <= now,
        };
      }),
    [checkBands, huntBands, now],
  );

  const pct = (minute: number) => (minute / DAY_MINUTES) * 100;
  const nowPct = Math.min(100, Math.max(0, pct(now)));
  const urgent = phase === "urgent";
  const hunting = phase === "hunt";
  /**
   * Moss means safe. Once the window has closed on a missed day it was not safe,
   * so the band goes spent rather than keeping the safe colour.
   */
  const spent = phase === "hunt" || phase === "closed";

  return (
    <div className={cn("select-none", className)}>
      <div className="relative h-9">
        {/* act two: reportable interval, drawn under the check-in band */}
        {huntBands.map((b) => (
          <span
            key={`hunt-${b.from}`}
            aria-hidden
            className={cn(
              "hatch-risk absolute inset-y-0 rounded-xs border-x border-dashed",
              hunting ? "border-flare/50" : "border-flare/25",
            )}
            style={{ left: `${pct(b.from)}%`, width: `${pct(b.to) - pct(b.from)}%` }}
          />
        ))}

        {/* act one: the only interval that can still close the day */}
        {checkBands.map((b) => (
          <span
            key={`check-${b.from}`}
            aria-hidden
            className={cn(
              "absolute inset-y-0 rounded-xs border-x",
              urgent && "border-flare/40 bg-flare-wash",
              spent && "border-edge bg-edgesoft",
              !urgent && !spent && "border-moss/35 bg-moss-wash",
            )}
            style={{ left: `${pct(b.from)}%`, width: `${pct(b.to) - pct(b.from)}%` }}
          />
        ))}

        <div aria-hidden className="absolute inset-0 flex items-end justify-between">
          {ticks.map((tick) => (
            <span
              key={tick.minute}
              className={cn(
                "rounded-full",
                tick.isMajor ? "h-7 w-[1.5px]" : tick.isHour ? "h-4 w-px" : "h-2 w-px",
                !tick.check && !tick.hunt && "bg-edge",
                tick.hunt && !tick.check && (tick.past ? "bg-flare/55" : "bg-flare/25"),
                tick.check &&
                  tick.past &&
                  (urgent ? "bg-flare/70" : spent ? "bg-ink-3/45" : "bg-moss"),
                tick.check &&
                  !tick.past &&
                  (urgent ? "bg-flare/25" : spent ? "bg-edge" : "bg-moss/35"),
              )}
            />
          ))}
        </div>

        <span
          aria-hidden
          className="absolute inset-y-0 w-[2px] -translate-x-1/2 bg-ink"
          style={{ left: `${nowPct}%` }}
        >
          <span className="absolute -top-1 left-1/2 h-[7px] w-[7px] -translate-x-1/2 rotate-45 bg-ink" />
        </span>
      </div>

      <div aria-hidden className="relative mt-2 h-3">
        {LABEL_HOURS.map((hour) => {
          const p = (hour / 24) * 100;
          return (
            <span
              key={hour}
              className="field-label absolute top-0"
              style={{
                left: `${p}%`,
                transform:
                  hour === 0 ? "none" : hour === 24 ? "translateX(-100%)" : "translateX(-50%)",
              }}
            >
              {hour.toString().padStart(2, "0")}
            </span>
          );
        })}
      </div>

      {/* The legend is the two acts, read as data rather than described. */}
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-edge pt-2.5">
        <span className="flex items-center gap-1.5">
          <Mark
            name="window"
            size={13}
            tone={urgent ? "flare" : spent ? "ink3" : "moss"}
          />
          <span className={cn("num text-sm", spent ? "text-ink-3" : "text-ink-2")}>
            {timeOfDay(windowStart)}-{timeOfDay(windowEnd)}
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <Mark name="hunt" size={13} tone={hunting ? "flare" : "ink3"} />
          <span className={cn("num text-sm", hunting ? "text-flare" : "text-ink-3")}>
            {timeOfDay(huntStart)}-{timeOfDay(huntEnd)}
          </span>
        </span>
      </div>
    </div>
  );
}
