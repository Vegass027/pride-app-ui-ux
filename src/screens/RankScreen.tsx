import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { count, money } from "../lib/format";
import { useApp } from "../state/app";
import { PRIZE_SPLIT, STAT_LABEL, statusFor, type Member } from "../data/mock";
import { Panel, PanelHead, ScreenTitle } from "../components/ui/Surface";
import { Segmented } from "../components/ui/Segmented";
import { Avatar } from "../components/ui/Avatar";
import { ValueLine } from "../components/ui/Meter";
import { NumberRoll } from "../components/ui/NumberRoll";
import { Mark, type MarkKey } from "../components/ui/Glyph";
import { DataList, DataRow } from "../components/ui/Data";

type Board = "streak" | "hunter" | "shame" | "stat";

const BOARDS: Record<
  Board,
  {
    label: string;
    mark: MarkKey;
    unit: string;
    tone: "moss" | "ink" | "flare";
    pick: (m: Member) => number;
  }
> = {
  streak: { label: "Стрик", mark: "streak", unit: "дней", tone: "moss", pick: (m) => m.streak },
  hunter: { label: "Ловцы", mark: "catch", unit: "поимок", tone: "ink", pick: (m) => m.catches },
  shame: { label: "Штрафы", mark: "fine", unit: "штрафов", tone: "flare", pick: (m) => m.violations },
  stat: { label: "Статы", mark: "status", unit: "очков", tone: "ink", pick: (m) => m.statValue },
};

const TEXT_TONE = { moss: "text-moss", ink: "text-ink", flare: "text-flare" } as const;

export function RankScreen() {
  const { roster, activeClub, statTotal, openSheet } = useApp();
  const [board, setBoard] = useState<Board>("streak");
  const reduce = useReducedMotion();
  const cfg = BOARDS[board];

  /**
   * Flagged pairs keep their money but leave the hunter board, otherwise two
   * accounts reporting each other every night would own the top of it. The rule
   * has to be visible on the board it changes, or a reporter whose rank does not
   * move will read it as a bug.
   */
  const excludedFromBoard = board === "hunter" ? roster.filter((m) => m.suspicious).length : 0;

  const ranked = useMemo(() => {
    const base = board === "hunter" ? roster.filter((m) => !m.suspicious) : roster;
    return [...base].sort((a, b) => cfg.pick(b) - cfg.pick(a));
  }, [board, cfg, roster]);

  const top = ranked.slice(0, 3);
  const rest = ranked.slice(3, 10);
  const max = Math.max(1, cfg.pick(ranked[0]));
  const youIndex = ranked.findIndex((m) => m.you);
  const you = ranked[youIndex];

  const gapToThird = you && top[2] ? cfg.pick(top[2]) - cfg.pick(you) + 1 : 0;
  const youNote =
    board === "shame"
      ? "штрафов за сезон"
      : gapToThird > 0
        ? `до третьего ${count(gapToThird)} ${cfg.unit}`
        : "вы в трёх лучших";

  return (
    <div className="space-y-3.5">
      <ScreenTitle
        title="Рейтинг"
        note={`Фонд ${money(activeClub.prizePool)} уходит топ-5 на депозит`}
      />

      <Segmented
        id="rank-board"
        value={board}
        onChange={setBoard}
        options={[
          { value: "streak", label: BOARDS.streak.label },
          { value: "hunter", label: BOARDS.hunter.label },
          { value: "shame", label: BOARDS.shame.label },
          { value: "stat", label: BOARDS.stat.label },
        ]}
      />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={board}
          initial={reduce ? undefined : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3"
        >
          {/* The board's own rule, as one marked line rather than a paragraph. */}
          <div className="flex items-center justify-between gap-3 px-1">
            <span className="flex min-w-0 items-center gap-1.5">
              <Mark name={cfg.mark} size={14} tone="ink3" />
              <span className="truncate text-sm text-ink-3">
                {board === "streak" && "дни подряд без пропуска"}
                {board === "hunter" && "подтверждённые поимки"}
                {board === "shame" && "пропуски, за которые списали"}
                {board === "stat" && (
                  activeClub.stat
                    ? `${STAT_LABEL[activeClub.stat]}, все клубы этой оси`
                    : "клубу не задана характеристика"
                )}
              </span>
            </span>
            {excludedFromBoard > 0 && (
              <span className="flex shrink-0 items-center gap-1.5">
                <Mark name="excluded" size={13} tone="ink3" />
                <span className="num text-sm text-ink-3">{excludedFromBoard}</span>
                <span className="field-label">вне рейтинга</span>
              </span>
            )}
          </div>

          <Panel>
            <ol className="divide-y divide-edge">
              {top.map((member, i) => (
                <li key={member.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="grid grid-cols-[26px_auto_1fr_auto] items-center gap-3">
                    <span
                      className={`num text-xl font-medium ${i === 0 ? "text-ink" : "text-ink-3"}`}
                    >
                      {i + 1}
                    </span>
                    <Avatar name={member.name} size="lg" />
                    <span className="min-w-0">
                      <span className="block truncate text-md font-medium tracking-tight text-ink">
                        {member.you ? "Вы" : member.name}
                      </span>
                      {board === "stat" && (
                        <span className="mt-0.5 flex items-center gap-1.5">
                          <Mark name={statusFor(member.statTotal).key} size={12} tone="ink3" />
                          <span className="num text-sm text-ink-3">
                            {statusFor(member.statTotal).label} · {count(member.statTotal)}
                          </span>
                        </span>
                      )}
                    </span>
                    <span className="text-right">
                      <NumberRoll
                        value={count(cfg.pick(member))}
                        className={`block text-2xl font-medium ${
                          i === 0 ? TEXT_TONE[cfg.tone] : "text-ink"
                        }`}
                      />
                      <span className="field-label mt-1 block">{cfg.unit}</span>
                    </span>
                  </div>
                  <ValueLine
                    className={`mt-3.5 ${i === 0 ? "" : i === 1 ? "opacity-50" : "opacity-30"}`}
                    ratio={cfg.pick(member) / max}
                    tone={cfg.tone}
                  />
                </li>
              ))}
            </ol>
          </Panel>

          <Panel pad={false}>
            <ol className="divide-y divide-edge px-4">
              {rest.map((member, i) => (
                <li
                  key={member.id}
                  className="grid grid-cols-[26px_auto_1fr_auto] items-center gap-3 py-3"
                >
                  <span className="num text-base text-ink-3">{i + 4}</span>
                  <Avatar name={member.name} size="sm" />
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-base text-ink">
                      {member.you ? "Вы" : member.name}
                    </span>
                    {board === "stat" && member.frozen && (
                      <Mark name="frozen" size={13} tone="ink3" />
                    )}
                  </span>
                  <span className={`num text-md font-medium ${TEXT_TONE[cfg.tone]}`}>
                    {count(cfg.pick(member))}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>

          {you && youIndex > 2 && (
            <div className="rounded-lg border border-ink bg-leaf px-4 py-3.5">
              <div className="grid grid-cols-[26px_auto_1fr_auto] items-center gap-3">
                <span className="num text-base font-medium text-ink">{youIndex + 1}</span>
                <Avatar name={you.name} size="sm" />
                <div className="min-w-0">
                  <span className="block text-base font-medium text-ink">Вы</span>
                  <span className="num text-sm text-ink-3">{youNote}</span>
                </div>
                <span className={`num text-md font-medium ${TEXT_TONE[cfg.tone]}`}>
                  {count(cfg.pick(you))}
                </span>
              </div>
            </div>
          )}

          {board === "stat" && (
            <Panel>
              <PanelHead
                title="Ваш персонаж"
                action={
                  <button
                    type="button"
                    onClick={() => openSheet({ kind: "character" })}
                    className="shrink-0 text-sm font-medium text-ink-3 underline decoration-edge decoration-1 underline-offset-4 transition-colors hover:text-ink"
                  >
                    Открыть
                  </button>
                }
              />
              <div className="mt-3 flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-edge bg-leaf2 text-ink">
                  <Mark name={statusFor(statTotal).key} size={21} tone="current" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-base font-medium tracking-tight text-ink">
                    {statusFor(statTotal).label}
                  </div>
                  <div className="num mt-0.5 text-sm text-ink-3">
                    {count(statTotal)} очков во всех клубах
                  </div>
                </div>
              </div>
            </Panel>
          )}

          <Panel>
            <PanelHead title="Призы сезона" value={money(activeClub.prizePool)} />
            <DataList className="mt-3">
              {PRIZE_SPLIT.map((row) => (
                <DataRow
                  key={row.place}
                  mark="prize"
                  label={`${row.place} место`}
                  value={money(activeClub.prizePool * row.share)}
                  strong={row.place === 1}
                />
              ))}
            </DataList>
            <p className="mt-3 flex items-center gap-1.5 text-sm text-ink-3">
              <Mark name="deposit" size={13} tone="ink3" />
              зачисляется на депозит, не на карту
            </p>
          </Panel>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
