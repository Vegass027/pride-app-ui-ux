import {
  FREEZE_AFTER_DAYS,
  POINTS_PER_CHECKIN,
  POINTS_PER_FINE,
  STAT_LABEL,
} from "../data/mock";
import { count, plural } from "../lib/format";
import { useApp } from "../state/app";
import { Sheet } from "../components/ui/Sheet";
import { StatScale } from "../components/StatScale";
import { StatusLadder, StatusStamp } from "../components/StatusStamp";
import { DataList, DataRow, MetricRow } from "../components/ui/Data";
import { Mark } from "../components/ui/Glyph";
import { Button } from "../components/ui/Button";

/**
 * The character surface.
 *
 * It lives in a sheet off the header avatar rather than in a fifth tab: the tab
 * bar carries four genuine destinations and the character is a property of the
 * person, reachable from the same place as the profile.
 *
 * The list is grouped by stat, not by club, because a stat is global. Two clubs
 * feeding Intelligence produce one row with two chips inside it, and that is the
 * whole rule made visible without a sentence explaining it.
 */
export function CharacterSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { stats, statTotal, clubs, frozenStats, goTab, closeSheet } = useApp();

  const ranked = [...stats].sort((a, b) => b.value - a.value);
  const growing = ranked.filter((s) => !s.frozen);
  const strongest = Math.max(1, ...stats.map((s) => s.value));

  return (
    <Sheet open={open} onClose={onClose} title="Персонаж">
      <StatusStamp total={statTotal} />

      <MetricRow
        className="mt-3"
        items={[
          { mark: "status", value: count(stats.length), label: "характеристик" },
          { mark: "streak", value: count(growing.length), label: "растут" },
          {
            mark: "frozen",
            value: count(frozenStats.length),
            label: "заморожено",
            tone: frozenStats.length > 0 ? "muted" : "ink",
          },
        ]}
      />

      <h3 className="mt-6 text-md font-semibold tracking-tight text-ink">Характеристики</h3>
      <p className="mt-1.5 text-sm text-ink-3">
        Характеристика общая: несколько клубов качают одну строку.
      </p>

      <div className="mt-3 space-y-2.5">
        {ranked.map((entry) => (
          <StatScale key={entry.stat} entry={entry} clubs={clubs} scaleTo={strongest} />
        ))}
      </div>

      {frozenStats.length > 0 && (
        <div className="mt-3 rounded-md border border-dashed border-edge p-3.5">
          <div className="flex items-center gap-2.5">
            <Mark name="frozen" size={16} tone="ink3" />
            <span className="min-w-0 flex-1 text-base font-medium tracking-tight text-ink-2">
              {frozenStats.map((s) => STAT_LABEL[s.stat]).join(", ")}
            </span>
          </div>
          <p className="mt-2 text-sm text-ink-3">
            Значение сохранено. Разморозит первый чек-ин в клубе этой характеристики.
          </p>
          <Button
            className="mt-3"
            size="sm"
            variant="quiet"
            onClick={() => {
              closeSheet();
              goTab("clubs");
            }}
          >
            Найти клуб
          </Button>
        </div>
      )}

      <h3 className="mt-6 text-md font-semibold tracking-tight text-ink">Статусы</h3>
      <StatusLadder className="mt-3" total={statTotal} />

      <h3 className="mt-6 text-md font-semibold tracking-tight text-ink">Как считается</h3>
      <DataList className="mt-3">
        <DataRow mark="done" label="Чек-ин" value={`+${POINTS_PER_CHECKIN}`} tone="moss" />
        <DataRow mark="fine" label="Поймали на пропуске" value={`−${POINTS_PER_FINE}`} tone="flare" />
        <DataRow mark="missed" label="Пропуск без поимки" value="0" />
        <DataRow
          mark="frozen"
          label="Без чек-ина"
          value={plural(FREEZE_AFTER_DAYS, "день", "дня", "дней")}
          note="характеристика замирает, значение остаётся"
        />
        <DataRow mark="status" label="Ниже нуля" value="не уходит" />
      </DataList>

      <p className="mt-4 pb-2 text-sm text-ink-3">
        Очки характеристики не рубли и не обмениваются на деньги. Это отдельная ось: она решает
        статус и порядок в рейтинге, но не депозит.
      </p>
    </Sheet>
  );
}
