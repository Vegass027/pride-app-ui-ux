import { cn } from "../lib/cn";
import { count, plural } from "../lib/format";
import {
  FREEZE_AFTER_DAYS,
  FROZEN_REASON,
  STAT_LABEL,
  type Club,
  type UserStat,
} from "../data/mock";
import { Mark } from "./ui/Glyph";
import { ThresholdScale } from "./ui/Meter";

/**
 * One character stat as a register row.
 *
 * The stat is global: it belongs to the person, not to a club, and several clubs
 * can feed the same row. That is why the contributing clubs are nested inside the
 * row instead of the row being repeated per club, and why the value on the right
 * is a single shared number.
 *
 * Frozen rows keep their value and drop to a dashed baseline. Freezing is a
 * stall, not a risk, so it never borrows the risk colour.
 */
export function StatScale({
  entry,
  clubs,
  scaleTo,
  className,
}: {
  entry: UserStat;
  clubs: Club[];
  /**
   * The strongest stat in the character. Thresholds live on the total, not on a
   * single stat, so the only honest yardstick for one row is the other rows.
   */
  scaleTo: number;
  className?: string;
}) {
  const feeding = clubs.filter((c) => entry.clubIds.includes(c.id));
  const ratio = scaleTo > 0 ? entry.value / scaleTo : 0;

  return (
    <div
      className={cn(
        "rounded-md border p-3.5",
        entry.frozen ? "border-dashed border-edge" : "border-edge bg-leaf2",
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        <Mark
          name={entry.stat}
          size={17}
          tone={entry.frozen ? "ink3" : "ink"}
        />
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-base font-medium tracking-tight",
            entry.frozen ? "text-ink-3" : "text-ink",
          )}
        >
          {STAT_LABEL[entry.stat]}
        </span>
        {entry.frozen && <Mark name="frozen" size={14} tone="ink3" />}
        <span
          className={cn(
            "num text-lg font-medium",
            entry.frozen ? "text-ink-3" : "text-ink",
          )}
        >
          {count(entry.value)}
        </span>
      </div>

      <ThresholdScale
        className="mt-3"
        ratio={ratio}
        frozen={entry.frozen}
        ticks={20}
        variant="count"
      />

      <div className="mt-2.5 flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-1.5">
          {feeding.map((club) => (
            <span
              key={club.id}
              title={club.name}
              className="field-label truncate rounded-full border border-edge px-2 py-0.5"
            >
              {club.name}
            </span>
          ))}
          {feeding.length === 0 && <span className="field-label">клуб покинут</span>}
        </span>
        {entry.frozen ? (
          <span className="shrink-0 text-sm text-ink-3">{FROZEN_REASON}</span>
        ) : (
          <span className="num shrink-0 text-sm text-ink-3">
            {entry.idleDays === 0
              ? "чек-ин сегодня"
              : `${plural(FREEZE_AFTER_DAYS - entry.idleDays, "день", "дня", "дней")} до заморозки`}
          </span>
        )}
      </div>
    </div>
  );
}
