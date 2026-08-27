import { cn } from "../lib/cn";
import { count } from "../lib/format";
import { STATUSES, nextStatusFor, statusFor } from "../data/mock";
import { Mark } from "./ui/Glyph";
import { ThresholdScale } from "./ui/Meter";

/**
 * The global status as a struck seal.
 *
 * Status comes from the sum of every stat, so it is the one number in the app
 * that describes the person rather than a club. Marks are drawn from the same
 * icon library as everything else: the canonical statuses ship with emoji for the
 * bot and for screen readers, but a colour emoji would drop out of the type stack
 * and introduce five uncontrolled hues into a two-accent palette, so the app
 * renders the monochrome mark and keeps the emoji as the accessible name.
 */
export function StatusStamp({
  total,
  className,
}: {
  total: number;
  className?: string;
}) {
  const status = statusFor(total);
  const next = nextStatusFor(total);
  const ratio = next
    ? (total - status.threshold) / (next.threshold - status.threshold)
    : 1;

  return (
    <div className={cn("stamp p-4", className)}>
      <div className="flex items-center gap-3.5">
        <span
          className="grid h-14 w-14 shrink-0 place-items-center rounded-md border border-edge bg-leaf text-ink"
          role="img"
          aria-label={`${status.label} ${status.emoji}`}
        >
          <Mark name={status.key} size={26} tone="current" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-lg font-semibold tracking-tighter text-ink">{status.label}</div>
          <div className="mt-1 flex items-center gap-1.5">
            <Mark name="status" size={13} tone="ink3" />
            <span className="num text-sm text-ink-3">
              {count(total)} очков всего
            </span>
          </div>
        </div>
        <span className="num shrink-0 text-2xl font-medium text-ink">{count(total)}</span>
      </div>

      <ThresholdScale className="mt-4" ratio={ratio} ticks={22} />

      <div className="mt-2.5 flex items-baseline justify-between gap-3">
        <span className="num field-label">{count(status.threshold)}</span>
        {next ? (
          <span className="flex items-baseline gap-1.5">
            <span className="num text-sm text-ink-2">
              {count(next.threshold - total)}
            </span>
            <span className="text-sm text-ink-3">до «{next.label}»</span>
          </span>
        ) : (
          <span className="text-sm text-ink-3">выше статусов нет</span>
        )}
        <span className="num field-label">{count(next?.threshold ?? total)}</span>
      </div>
    </div>
  );
}

/** The full ladder, so the person can see where the run ends. */
export function StatusLadder({
  total,
  className,
}: {
  total: number;
  className?: string;
}) {
  const current = statusFor(total);
  return (
    <ol className={cn("divide-y divide-edge border-t border-edge", className)}>
      {STATUSES.map((s) => {
        const reached = total >= s.threshold;
        const active = s.key === current.key;
        return (
          <li
            key={s.key}
            className={cn(
              "flex items-center gap-3 py-2.5",
              !reached && "opacity-55",
            )}
          >
            <Mark name={s.key} size={16} tone={active ? "ink" : reached ? "ink2" : "ink3"} />
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-base",
                active ? "font-medium text-ink" : "text-ink-2",
              )}
            >
              {s.label}
            </span>
            {active && <span className="field-label">сейчас</span>}
            <span className="num shrink-0 text-base font-medium text-ink-3">
              {count(s.threshold)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
