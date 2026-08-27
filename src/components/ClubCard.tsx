import { CaretRight } from "@phosphor-icons/react";
import { cn } from "../lib/cn";
import { count, money, timeOfDay } from "../lib/format";
import {
  CATEGORY_LABEL,
  STAT_LABEL,
  catchWindow,
  priceForPosition,
  splitFine,
  type Club,
} from "../data/mock";
import { ClubGlyph } from "./ClubGlyph";
import { SplitBar } from "./SplitBar";
import { Button } from "./ui/Button";
import { NumberRoll } from "./ui/NumberRoll";
import { Tag } from "./ui/Tag";
import { Mark } from "./ui/Glyph";
import { Metric } from "./ui/Data";

/** Lead card. Carries the pool as the headline and the split as the differentiator. */
export function ClubCardFeatured({
  club,
  position,
  onJoin,
  onOpen,
}: {
  club: Club;
  position: number;
  onJoin: () => void;
  onOpen: () => void;
}) {
  const split = splitFine(club.fine, club.catcherShare);
  const hunt = catchWindow(club);

  return (
    <article className="rounded-lg border border-edge bg-leaf p-4">
      <div className="flex items-start gap-3.5">
        <ClubGlyph icon={club.icon} size="lg" active={club.joined} />
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-semibold tracking-tighter text-ink">{club.name}</h3>
          <p className="mt-1 text-sm text-ink-3">{club.motto}</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <Tag>{CATEGORY_LABEL[club.category]}</Tag>
            {club.stat && (
              <Tag icon={<Mark name={club.stat} size={13} tone="current" />}>
                {STAT_LABEL[club.stat]}
              </Tag>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 border-t border-edge pt-4">
        <div>
          <div className="flex items-center gap-1.5">
            <Mark name="pool" size={14} tone="ink3" />
            <span className="field-label">фонд сезона</span>
          </div>
          <NumberRoll
            value={money(club.prizePool)}
            className="mt-1.5 block text-3xl font-medium text-ink"
          />
        </div>
        <Metric
          mark="members"
          value={`${count(club.members)}/${count(club.capacity)}`}
          label="мест занято"
          size="sm"
          className="text-right"
        />
      </div>

      <div className="mt-4 border-t border-edge pt-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="flex items-center gap-1.5">
            <Mark name="fine" size={14} tone="flare" />
            <span className="num text-base font-medium text-flare">{money(club.fine)}</span>
            <span className="field-label">штраф</span>
          </span>
          <span className="num text-sm text-ink-3">
            {timeOfDay(club.windowStart)}-{timeOfDay(club.windowEnd)}
          </span>
        </div>
        <SplitBar className="mt-3" toCatcher={split.toCatcher} toPool={split.toPool} compact />
        <div className="mt-2.5 flex items-center gap-1.5">
          <Mark name="hunt" size={13} tone="ink3" />
          <span className="num text-sm text-ink-3">
            ловля {timeOfDay(hunt.start)}-{timeOfDay(hunt.end)}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 border-t border-edge pt-4">
        <div className="min-w-0 flex-1">
          <div className="num text-md font-medium text-ink">
            {money(priceForPosition(position))}
            <span className="text-sm font-normal text-ink-3"> в месяц</span>
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <Mark name="deposit" size={13} tone="ink3" />
            <span className="num text-sm text-ink-3">залог {money(club.depositMin)}</span>
          </div>
        </div>
        {club.joined ? (
          <Button variant="secondary" onClick={onOpen}>
            Открыть
          </Button>
        ) : (
          <Button variant="primary" onClick={onJoin}>
            Вступить
          </Button>
        )}
      </div>
    </article>
  );
}

/** Row card. The whole surface is the control, so the list stays quiet. */
export function ClubCardRow({
  club,
  position,
  todayDone,
  onPress,
}: {
  club: Club;
  position: number;
  todayDone?: boolean;
  onPress: () => void;
}) {
  const split = splitFine(club.fine, club.catcherShare);

  return (
    <button
      type="button"
      onClick={onPress}
      className={cn(
        "press block w-full rounded-lg border border-edge bg-leaf p-4 text-left",
        "transition-colors duration-200 ease-enter hover:border-ink-3",
      )}
    >
      <div className="flex items-center gap-3.5">
        <ClubGlyph icon={club.icon} active={club.joined} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-md font-semibold tracking-tight text-ink">{club.name}</h3>
          <div className="mt-0.5 flex items-center gap-1.5">
            {club.stat && <Mark name={club.stat} size={13} tone="ink3" />}
            <span className="truncate text-sm text-ink-3">
              {club.stat ? STAT_LABEL[club.stat] : club.motto}
            </span>
            {/* Proof types as marks only: three of them spelled out overflows. */}
            <span className="flex shrink-0 items-center gap-1">
              {club.proofs.map((p) => (
                <Mark key={p} name={p} size={13} tone="ink3" />
              ))}
            </span>
          </div>
        </div>
        {club.joined ? (
          <Tag
            tone={todayDone ? "moss" : "neutral"}
            icon={<Mark name={todayDone ? "done" : "waiting"} size={13} tone="current" />}
          >
            {todayDone ? "закрыт" : "ждём"}
          </Tag>
        ) : (
          <div className="text-right">
            <div className="num text-base font-medium text-ink">
              {money(priceForPosition(position))}
            </div>
            <div className="field-label mt-0.5">в месяц</div>
          </div>
        )}
        <CaretRight size={16} className="shrink-0 text-ink-3" aria-hidden />
      </div>

      <div className="mt-3.5 grid grid-cols-3 border-t border-edge pt-3">
        <Metric mark="fine" value={money(club.fine)} label="штраф" tone="flare" size="sm" />
        <Metric
          mark="catch"
          value={money(split.toCatcher)}
          label="поймавшему"
          tone={split.toCatcher > 0 ? "moss" : "muted"}
          size="sm"
          className="border-l border-edge pl-3"
        />
        <Metric
          mark="pool"
          value={money(club.prizePool)}
          label="фонд"
          size="sm"
          className="border-l border-edge pl-3"
        />
      </div>
    </button>
  );
}
