import { money, plural, timeOfDay } from "../lib/format";
import {
  DEPOSIT_FEE,
  FREEZE_AFTER_DAYS,
  POINTS_PER_CHECKIN,
  POINTS_PER_FINE,
  PROOF_LABEL,
  PRIZE_SPLIT,
  STAT_LABEL,
  catchWindow,
  splitFine,
} from "../data/mock";
import { useApp } from "../state/app";
import { Sheet } from "../components/ui/Sheet";
import { SplitBar } from "../components/SplitBar";
import { DataList, DataRow } from "../components/ui/Data";
import { Mark } from "../components/ui/Glyph";

/**
 * Club rules as a data sheet.
 *
 * Rules used to be six paragraphs, which nobody reads on a phone at 06:00. Every
 * rule that has a number is now a marked row with that number on the right, and
 * only the two rules that genuinely need a clause keep one.
 */
export function RulesSheet({
  open,
  onClose,
  clubId,
}: {
  open: boolean;
  onClose: () => void;
  clubId: string;
}) {
  const { clubs } = useApp();
  const club = clubs.find((c) => c.id === clubId);
  if (!club) return null;

  const split = splitFine(club.fine, club.catcherShare);
  const hunt = catchWindow(club);

  return (
    <Sheet open={open} onClose={onClose} title="Правила клуба" note={club.name}>
      <h3 className="text-md font-semibold tracking-tight text-ink">День</h3>
      <DataList className="mt-3">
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
          note="в это время пропуск можно подтвердить"
        />
        <DataRow
          mark={club.proofs[0]}
          label="Чем подтверждать"
          value={club.proofs.map((p) => PROOF_LABEL[p]).join(", ")}
        />
        <DataRow mark="chat" label="Куда отправлять" value={`тема «${club.chatTopic}»`} />
      </DataList>

      <h3 className="mt-6 text-md font-semibold tracking-tight text-ink">Пропуск</h3>
      <div className="mt-3 rounded-lg border border-edge p-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="flex items-center gap-1.5">
            <Mark name="fine" size={14} tone="flare" />
            <span className="field-label">штраф</span>
          </span>
          <span className="num text-lg font-medium text-flare">{money(club.fine)}</span>
        </div>
        <SplitBar className="mt-4" toCatcher={split.toCatcher} toPool={split.toPool} />
      </div>
      <DataList className="mt-3">
        <DataRow
          mark="missed"
          label="Никто не подтвердил"
          value={money(0)}
          tone="moss"
          note="автоматического списания нет"
        />
        <DataRow mark="waived" label="Депозит меньше штрафа" value="спишется остаток" />
        <DataRow mark="locked" label="Вступил сегодня" value="поймать нельзя" />
        <DataRow mark="excluded" label="Взаимные поимки" value="вне рейтинга" />
      </DataList>

      <h3 className="mt-6 text-md font-semibold tracking-tight text-ink">Фонд и призы</h3>
      <DataList className="mt-3">
        {PRIZE_SPLIT.map((row) => (
          <DataRow
            key={row.place}
            mark="prize"
            label={`${row.place} место`}
            value={`${Math.round(row.share * 100)}%`}
            strong={row.place === 1}
          />
        ))}
        <DataRow
          mark="deposit"
          label="Куда приходит"
          value="на депозит"
          note="не на карту, вывод отдельной операцией"
        />
        <DataRow
          mark="season"
          label="Длина сезона"
          value={plural(club.seasonLength, "день", "дня", "дней")}
        />
      </DataList>

      {club.stat && (
        <>
          <h3 className="mt-6 text-md font-semibold tracking-tight text-ink">Характеристика</h3>
          <DataList className="mt-3">
            <DataRow
              mark={club.stat}
              label={STAT_LABEL[club.stat]}
              value="общая"
              strong
              note="растёт во всех клубах этой оси, не только в этом"
            />
            <DataRow mark="done" label="Чек-ин" value={`+${POINTS_PER_CHECKIN}`} tone="moss" />
            <DataRow mark="fine" label="Поймали" value={`−${POINTS_PER_FINE}`} tone="flare" />
            <DataRow
              mark="frozen"
              label="Без чек-ина"
              value={plural(FREEZE_AFTER_DAYS, "день", "дня", "дней")}
              note="замирает, значение сохраняется"
            />
          </DataList>
        </>
      )}

      <h3 className="mt-6 text-md font-semibold tracking-tight text-ink">Деньги</h3>
      <DataList className="mt-3">
        <DataRow mark="deposit" label="Депозит при входе" value={money(club.depositMin)} />
        <DataRow
          mark="withdraw"
          label="Возврат при выходе"
          value={`минус ${Math.round(DEPOSIT_FEE * 100)}%`}
        />
        <DataRow mark="subscription" label="Подписка за месяц" value="невозвратна" />
      </DataList>

      <p className="mt-4 pb-2 text-sm text-ink-3">
        Кнопки «просто выполнил» нет. Бот проверяет чат, автора, тип сообщения и время.
      </p>
    </Sheet>
  );
}
