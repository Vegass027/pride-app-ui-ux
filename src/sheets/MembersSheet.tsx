import { useMemo, useState } from "react";
import { count, timeOfDay } from "../lib/format";
import type { MemberState } from "../data/mock";
import { useApp } from "../state/app";
import { Sheet } from "../components/ui/Sheet";
import { Segmented } from "../components/ui/Segmented";
import { MemberRow } from "../components/MemberRow";
import { EmptyState } from "../components/ui/EmptyState";
import { Mark } from "../components/ui/Glyph";
import { MetricRow } from "../components/ui/Data";

type Scope = "all" | "missed" | "waiting";

const GROUP_ORDER: Record<MemberState, number> = {
  missed: 0,
  waiting: 1,
  caught: 2,
  paused: 3,
  fresh: 4,
  done: 5,
};

export function MembersSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { roster, activeClub, reported, excluded, huntOpen, hunt, openSheet } = useApp();
  const [scope, setScope] = useState<Scope>("all");
  const [query, setQuery] = useState("");

  const missed = roster.filter((m) => m.state === "missed");
  const waiting = roster.filter((m) => m.state === "waiting");
  const caught = roster.filter((m) => m.state === "caught");

  /** Reportable first: the only group with an action on it. */
  const list = useMemo(() => {
    const base = scope === "missed" ? missed : scope === "waiting" ? waiting : roster;
    const q = query.trim().toLowerCase();
    const filtered = q ? base.filter((m) => m.name.toLowerCase().includes(q)) : base;
    return [...filtered].sort(
      (a, b) => GROUP_ORDER[a.state] - GROUP_ORDER[b.state] || b.streak - a.streak,
    );
  }, [missed, query, roster, scope, waiting]);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Участники"
      note={
        huntOpen
          ? `Окно ловли до ${timeOfDay(hunt.end)}`
          : `Окно ловли откроется в ${timeOfDay(hunt.start)}`
      }
    >
      <MetricRow
        items={[
          { mark: "missed", value: count(missed.length), label: "можно поймать", tone: "flare" },
          { mark: "waiting", value: count(waiting.length), label: "ждут", tone: "muted" },
          { mark: "fine", value: count(caught.length), label: "поймали", tone: "muted" },
        ]}
      />

      <Segmented
        className="mt-3"
        id="members-scope"
        value={scope}
        onChange={setScope}
        options={[
          { value: "all", label: "Все", count: roster.length },
          { value: "waiting", label: "Ждут", count: waiting.length },
          { value: "missed", label: "Пропуск", count: missed.length },
        ]}
      />

      <label className="mt-3 flex h-11 items-center gap-2.5 rounded-md border border-edge bg-leaf2 px-3.5">
        <Mark name="search" size={17} tone="ink3" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по имени"
          aria-label="Поиск участника"
          className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3"
        />
      </label>

      {list.length === 0 ? (
        <EmptyState
          className="mt-4"
          icon={<Mark name="members" size={20} tone="current" />}
          title="Никого не нашли"
          note="Проверьте имя или переключите фильтр."
        />
      ) : (
        <ul className="mt-1 divide-y divide-edge">
          {list.map((member) => (
            <li key={member.id}>
              <MemberRow
                member={member}
                club={activeClub}
                huntOpen={huntOpen}
                reported={reported.includes(member.id)}
                excluded={excluded.includes(member.id)}
                onReport={(id) => openSheet({ kind: "report", memberId: id })}
              />
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 pb-2 text-sm text-ink-3">
        Пока пропуск никто не подтвердил, он ничего не стоит.
      </p>
    </Sheet>
  );
}
