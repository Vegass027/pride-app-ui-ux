import { cn } from "../lib/cn";
import { money } from "../lib/format";
import { Mark } from "./ui/Glyph";

/**
 * The fine split, rendered once instead of explained three times.
 *
 * A reported miss debits the violator and immediately divides: a fixed amount to
 * whoever reported it, the remainder to the club pool. The proportion is a club
 * setting, so it is the one number that distinguishes an aggressive club from a
 * mild one, and it has to be visible before joining, before reporting and in the
 * wallet.
 *
 * Both edges are legitimate: `toCatcher = 0` sends everything to the pool, and
 * `toCatcher = fine` leaves the pool empty.
 */
export function SplitBar({
  toCatcher,
  toPool,
  compact,
  className,
}: {
  toCatcher: number;
  toPool: number;
  compact?: boolean;
  className?: string;
}) {
  const total = Math.max(1, toCatcher + toPool);
  const catcherPct = (toCatcher / total) * 100;

  return (
    <div className={cn("select-none", className)}>
      <div
        className="flex h-2 gap-[2px] overflow-hidden rounded-[2px]"
        aria-hidden
      >
        {toCatcher > 0 && (
          <span
            className="h-full rounded-[1px] bg-moss transition-[width] duration-500 ease-enter"
            style={{ width: `${catcherPct}%` }}
          />
        )}
        {toPool > 0 && (
          <span
            className="h-full flex-1 rounded-[1px] bg-ink-2 transition-[width] duration-500 ease-enter"
          />
        )}
      </div>

      <div
        className={cn(
          "mt-2.5 flex items-baseline justify-between gap-3",
          compact && "mt-2",
        )}
      >
        <span className="flex items-center gap-1.5">
          <Mark name="catch" size={13} tone={toCatcher > 0 ? "moss" : "ink3"} />
          <span
            className={cn(
              "num text-base font-medium",
              toCatcher > 0 ? "text-moss" : "text-ink-3",
            )}
          >
            {money(toCatcher)}
          </span>
          <span className="field-label">поймавшему</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="field-label">в фонд</span>
          <span
            className={cn(
              "num text-base font-medium",
              toPool > 0 ? "text-ink" : "text-ink-3",
            )}
          >
            {money(toPool)}
          </span>
          <Mark name="pool" size={13} tone={toPool > 0 ? "ink" : "ink3"} />
        </span>
      </div>
    </div>
  );
}
