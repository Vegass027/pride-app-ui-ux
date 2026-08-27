import { count, money, plural } from "../lib/format";
import { STAT_LABEL, statusFor } from "../data/mock";
import { useApp } from "../state/app";
import { Sheet } from "../components/ui/Sheet";
import { Segmented } from "../components/ui/Segmented";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { Mark } from "../components/ui/Glyph";
import { DataList, DataRow, MetricRow } from "../components/ui/Data";

/**
 * Profile. The old bronze / silver / gold ladder derived from the streak is gone:
 * status now comes from the character axis, so the profile shows the seal and
 * hands the detail to the character sheet rather than inventing a second ladder.
 */
export function ProfileSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    you,
    deposit,
    earned,
    monthlyTotal,
    theme,
    toggleTheme,
    joinedClubs,
    statTotal,
    stats,
    frozenStats,
    openSheet,
    subscriptionDaysLeft,
    subscriptionExpired,
  } = useApp();

  const status = statusFor(statTotal);
  const strongest = [...stats].sort((a, b) => b.value - a.value)[0];

  return (
    <Sheet open={open} onClose={onClose} title="Профиль">
      <div className="flex items-center gap-3.5">
        <Avatar name={you.name} size="lg" state={you.state} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-md font-semibold tracking-tight text-ink">{you.name}</div>
          <div className="mt-1 flex items-center gap-1.5">
            <Mark name={status.key} size={14} tone="ink2" />
            <span className="num text-sm text-ink-3">
              {status.label} · {count(statTotal)}
            </span>
          </div>
        </div>
        <Button size="sm" variant="quiet" onClick={() => openSheet({ kind: "character" })}>
          Персонаж
        </Button>
      </div>

      <MetricRow
        className="mt-5"
        items={[
          { mark: "streak", value: count(you.streak), label: "стрик, дней" },
          { mark: "catch", value: count(you.catches), label: "поимок" },
          { mark: "fine", value: count(you.violations), label: "штрафов", tone: "flare" },
        ]}
      />

      <h3 className="mt-6 text-md font-semibold tracking-tight text-ink">Персонаж</h3>
      <DataList className="mt-3" framed>
        <DataRow mark={status.key} label="Статус" value={status.label} strong />
        <DataRow mark="status" label="Очков всего" value={count(statTotal)} />
        {strongest && (
          <DataRow
            mark={strongest.stat}
            label={STAT_LABEL[strongest.stat]}
            value={count(strongest.value)}
            note="сильнейшая характеристика"
          />
        )}
        {frozenStats.length > 0 && (
          <DataRow
            mark="frozen"
            label="Заморожено"
            value={count(frozenStats.length)}
            note={frozenStats.map((s) => STAT_LABEL[s.stat]).join(", ")}
          />
        )}
      </DataList>

      <h3 className="mt-6 text-md font-semibold tracking-tight text-ink">Счёт</h3>
      <DataList className="mt-3" framed>
        <DataRow mark="deposit" label="Депозит" value={money(deposit)} strong />
        <DataRow mark="catch" label="Заработано на поимках" value={money(earned)} tone="moss" />
        <DataRow
          mark="subscription"
          label="Подписка"
          value={money(monthlyTotal)}
          note={
            subscriptionExpired
              ? "истекла"
              : `${plural(joinedClubs.length, "клуб", "клуба", "клубов")}, ${plural(subscriptionDaysLeft, "день", "дня", "дней")}`
          }
        />
      </DataList>

      <h3 className="mt-6 text-md font-semibold tracking-tight text-ink">Оформление</h3>
      <Segmented
        className="mt-3"
        id="profile-theme"
        value={theme}
        onChange={(next) => {
          if (next !== theme) toggleTheme();
        }}
        options={[
          { value: "plaster", label: "Светлая" },
          { value: "graphite", label: "Тёмная" },
        ]}
      />

      <a
        href="#offer"
        className="mt-6 flex items-center gap-2.5 rounded-lg border border-edge px-4 py-3.5 text-base text-ink-2 no-underline transition-colors hover:border-ink-3 hover:text-ink"
      >
        <Mark name="rules" size={18} tone="ink3" />
        Договор-оферта и правила клубов
      </a>

      <p className="mt-3 pb-2 text-sm text-ink-3">
        Депозит учитывается как целевой взнос участника программы, распределение фонда как
        поощрение по её результатам. Данные хранятся на серверах в России.
      </p>
    </Sheet>
  );
}
