import { useEffect, useMemo, useState } from "react";
import { count, money } from "../lib/format";
import { CATEGORY_LABEL, PRICING_RULES, type Category } from "../data/mock";
import { useApp } from "../state/app";
import { ClubCardFeatured, ClubCardRow } from "../components/ClubCard";
import { Panel, PanelHead, ScreenTitle } from "../components/ui/Surface";
import { ChipRow, Segmented } from "../components/ui/Segmented";
import { ClubRowSkeleton, EmptyState } from "../components/ui/EmptyState";
import { Button } from "../components/ui/Button";
import { Mark } from "../components/ui/Glyph";
import { DataList, DataRow } from "../components/ui/Data";

/** The catalog is the one list backed by a fetch, so it loads once per session. */
let catalogWarm = false;

type Scope = "all" | "mine";
type Filter = Category | "any";

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "any", label: "Все категории" },
  { value: "body", label: CATEGORY_LABEL.body },
  { value: "regime", label: CATEGORY_LABEL.regime },
  { value: "study", label: CATEGORY_LABEL.study },
  { value: "quit", label: CATEGORY_LABEL.quit },
];

const ORDINAL = ["Первая привычка", "Вторая", "Третья", "Четвёртая и далее"];

export function ClubsScreen() {
  const { clubs, joinedClubs, phase, setActiveClub, openSheet, monthlyTotal } = useApp();
  const [scope, setScope] = useState<Scope>("all");
  const [filter, setFilter] = useState<Filter>("any");
  const [loading, setLoading] = useState(!catalogWarm);

  useEffect(() => {
    if (catalogWarm) return;
    const id = window.setTimeout(() => {
      catalogWarm = true;
      setLoading(false);
    }, 420);
    return () => window.clearTimeout(id);
  }, []);

  const joined = joinedClubs;

  const visible = useMemo(() => {
    const base = scope === "mine" ? joined : clubs;
    return filter === "any" ? base : base.filter((c) => c.category === filter);
  }, [clubs, filter, joined, scope]);

  // Lead with something the visitor can still join, then by the biggest pool.
  const featured =
    scope === "all"
      ? [...visible].sort(
          (a, b) => Number(a.joined) - Number(b.joined) || b.prizePool - a.prizePool,
        )[0]
      : undefined;
  const rest = featured ? visible.filter((c) => c.id !== featured.id) : visible;

  const positionOf = (id: string) => {
    const club = clubs.find((c) => c.id === id);
    if (club?.joined && club.basketIndex) return club.basketIndex;
    return joined.length + 1;
  };

  const press = (id: string) => {
    const club = clubs.find((c) => c.id === id);
    if (club?.joined) setActiveClub(id);
    else openSheet({ kind: "join", clubId: id });
  };

  return (
    <div className="space-y-3.5">
      <ScreenTitle
        title="Клубы"
        note="Одна привычка — один клуб, своё окно и своя доля поймавшему"
      />

      <Segmented
        id="clubs-scope"
        value={scope}
        onChange={(next) => {
          setScope(next);
          setFilter("any");
        }}
        options={[
          { value: "all", label: "Каталог", count: clubs.length },
          { value: "mine", label: "Мои", count: joined.length },
        ]}
      />

      {scope === "all" && <ChipRow options={FILTERS} value={filter} onChange={setFilter} />}

      {loading && (
        <div className="space-y-2.5" aria-busy="true" aria-label="Загружаем каталог">
          <ClubRowSkeleton />
          <ClubRowSkeleton />
          <ClubRowSkeleton />
        </div>
      )}

      {!loading && visible.length === 0 && (
        <EmptyState
          icon={<Mark name="search" size={20} tone="current" />}
          title="Здесь пока пусто"
          note={
            scope === "mine"
              ? "Вы ещё не вступили ни в один клуб. Начните с одной привычки."
              : "В этой категории клубов нет. Попробуйте другую."
          }
          action={
            scope === "mine" ? (
              <Button variant="primary" onClick={() => setScope("all")}>
                Открыть каталог
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setFilter("any")}>
                Сбросить фильтр
              </Button>
            )
          }
        />
      )}

      {!loading && featured && (
        <ClubCardFeatured
          club={featured}
          position={positionOf(featured.id)}
          onJoin={() => openSheet({ kind: "join", clubId: featured.id })}
          onOpen={() => setActiveClub(featured.id)}
        />
      )}

      {!loading && rest.length > 0 && (
        <div className="space-y-2.5">
          {rest.map((club) => (
            <ClubCardRow
              key={club.id}
              club={club}
              position={positionOf(club.id)}
              todayDone={club.id === "plank" ? phase === "done" : club.checkedToday}
              onPress={() => press(club.id)}
            />
          ))}
        </div>
      )}

      <Panel>
        <PanelHead title="Подписка" value={money(monthlyTotal)} />
        <DataList className="mt-3">
          {PRICING_RULES.map((price, i) => (
            <DataRow
              key={i}
              mark="subscription"
              label={ORDINAL[i]}
              value={money(price)}
              strong={i + 1 === joined.length}
            />
          ))}
          <DataRow
            mark="deposit"
            label="Депозит"
            value="отдельно"
            note="один счёт на все клубы, возвращается при выходе"
          />
        </DataList>
        <div className="mt-3.5 flex items-baseline justify-between gap-3 border-t border-edge pt-3.5">
          <span className="flex items-center gap-1.5">
            <Mark name="status" size={14} tone="ink3" />
            <span className="text-base font-medium text-ink">
              У вас {count(joined.length)}
            </span>
          </span>
          <span className="num text-md font-medium text-ink">
            {money(monthlyTotal)}
            <span className="text-sm font-normal text-ink-3"> в месяц</span>
          </span>
        </div>
      </Panel>
    </div>
  );
}
