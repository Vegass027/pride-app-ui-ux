import { count, money, plural, timeOfDay } from "../lib/format";
import {
  CATEGORY_LABEL,
  PROOF_LABEL,
  STAT_LABEL,
  catchWindow,
  priceForPosition,
  splitFine,
} from "../data/mock";
import { useApp } from "../state/app";
import { Sheet } from "../components/ui/Sheet";
import { Button } from "../components/ui/Button";
import { ClubGlyph } from "../components/ClubGlyph";
import { Tag } from "../components/ui/Tag";
import { SplitBar } from "../components/SplitBar";
import { DataList, DataRow } from "../components/ui/Data";
import { Mark } from "../components/ui/Glyph";

export function JoinSheet({
  open,
  onClose,
  clubId,
}: {
  open: boolean;
  onClose: () => void;
  clubId: string;
}) {
  const { clubs, joinedClubs, joinClub, stats } = useApp();
  const club = clubs.find((c) => c.id === clubId);
  if (!club) return null;

  const position = joinedClubs.length + 1;
  const price = priceForPosition(position);
  const split = splitFine(club.fine, club.catcherShare);
  const hunt = catchWindow(club);

  /** Joining a club whose stat you already grow adds to the existing row. */
  const existing = club.stat ? stats.find((s) => s.stat === club.stat) : undefined;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Вступить в клуб"
      footer={
        <>
          <Button block size="lg" variant="primary" onClick={() => joinClub(club.id)}>
            Оплатить {money(price + club.depositMin)}
          </Button>
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-sm text-ink-3">
            <Mark name="subscription" size={13} tone="ink3" />
            подписка {money(price)}
            <Mark name="deposit" size={13} tone="ink3" />
            депозит {money(club.depositMin)}
          </p>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <ClubGlyph icon={club.icon} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold tracking-tighter text-ink">{club.name}</h3>
          <p className="mt-1 text-sm text-ink-3">{club.motto}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Tag>{CATEGORY_LABEL[club.category]}</Tag>
            {club.stat && (
              <Tag icon={<Mark name={club.stat} size={13} tone="current" />}>
                {STAT_LABEL[club.stat]}
              </Tag>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-lg border border-edge p-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="flex items-center gap-1.5">
            <Mark name="fine" size={14} tone="flare" />
            <span className="field-label">штраф за подтверждённый пропуск</span>
          </span>
          <span className="num text-lg font-medium text-flare">{money(club.fine)}</span>
        </div>
        <SplitBar className="mt-4" toCatcher={split.toCatcher} toPool={split.toPool} />
      </div>

      <DataList className="mt-3" framed>
        <DataRow
          mark="window"
          label="Окно чек-ина"
          value={`${timeOfDay(club.windowStart)}–${timeOfDay(club.windowEnd)}`}
          strong
        />
        <DataRow
          mark="hunt"
          label="Окно ловли"
          value={`${timeOfDay(hunt.start)}–${timeOfDay(hunt.end)}`}
        />
        <DataRow
          mark={club.proofs[0]}
          label="Подтверждение"
          value={club.proofs.map((p) => PROOF_LABEL[p]).join(", ")}
        />
        <DataRow
          mark="members"
          label="Мест свободно"
          value={count(club.capacity - club.members)}
        />
      </DataList>

      <h4 className="mt-6 text-md font-semibold tracking-tight text-ink">К оплате</h4>
      <DataList className="mt-3" framed>
        <DataRow
          mark="subscription"
          label={position === 1 ? "Первая привычка" : `Привычка №${position}`}
          value={money(price)}
        />
        <DataRow
          mark="deposit"
          label="Депозит"
          value={money(club.depositMin)}
          note={plural(Math.floor(club.depositMin / club.fine), "штраф", "штрафа", "штрафов")}
        />
        <DataRow mark="status" label="Итого сейчас" value={money(price + club.depositMin)} strong />
      </DataList>

      {club.stat && (
        <div className="mt-3 rounded-md border border-edge bg-leaf2 p-3.5">
          <div className="flex items-center gap-2.5">
            <Mark name={club.stat} size={16} tone="ink" />
            <span className="min-w-0 flex-1 truncate text-base font-medium tracking-tight text-ink">
              {STAT_LABEL[club.stat]}
            </span>
            <span className="num text-base font-medium text-ink">
              {existing ? count(existing.value) : 0}
            </span>
          </div>
          <p className="mt-2 text-sm text-ink-3">
            {existing
              ? "Эта характеристика у вас уже растёт. Клуб добавит очки в ту же строку."
              : "Новая характеристика в вашем персонаже."}
          </p>
        </div>
      )}

      <p className="mt-4 pb-2 flex items-start gap-1.5 text-sm text-ink-3">
        <span className="mt-[3px]">
          <Mark name="missed" size={13} tone="ink3" />
        </span>
        Пропуск без поимки ничего не стоит. Списание происходит только когда другой участник
        подтвердил его в окне ловли.
      </p>
    </Sheet>
  );
}
