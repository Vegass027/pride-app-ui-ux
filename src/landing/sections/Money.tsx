import { useState } from "react";
import { cn } from "../../lib/cn";
import { money } from "../../lib/format";
import { haptic } from "../../lib/telegram";
import { CLUBS, PRIZE_SPLIT, ROSTER, splitFine } from "../../data/mock";
import { SplitBar } from "../../components/SplitBar";
import { MemberRow } from "../../components/MemberRow";
import { Panel, PanelHead } from "../../components/ui/Surface";
import { DataList, DataRow, MetricRow } from "../../components/ui/Data";
import { Mark } from "../../components/ui/Glyph";
import { Section, SectionHead, Reveal } from "../components/Section";
import { Still } from "../components/Still";

/**
 * Club selector.
 *
 * Same geometry as the app's `ChipRow`, without its gutter bleed: the landing
 * has a different horizontal rhythm and the app's negative margin would hang the
 * chips outside the sheet.
 */
function ClubChips({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <div className="no-bar flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Клуб">
      {CLUBS.map((club) => {
        const active = club.id === value;
        return (
          <button
            key={club.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              if (!active) haptic.select();
              onChange(club.id);
            }}
            className={cn(
              "press h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium tracking-tight",
              "transition-colors duration-200 ease-enter",
              active
                ? "border-ink bg-ink text-canvas"
                : "border-edge bg-leaf2 text-ink-2 hover:border-ink-3",
            )}
          >
            {club.name}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Where the money goes.
 *
 * The split is a club setting, so it is shown as a control rather than a claim:
 * pick a club and the fine, the reporter's share, the pool and the roster row all
 * change together. Both edges are honest, including clubs that pay the reporter
 * nothing.
 */
export function Money() {
  const [clubId, setClubId] = useState(CLUBS[0].id);
  const club = CLUBS.find((c) => c.id === clubId) ?? CLUBS[0];
  const split = splitFine(club.fine, club.catcherShare);

  /* Two real roster rows: one still reportable, one already settled today. */
  const reportable = ROSTER.find((m) => m.id === "m09")!;
  const settled = ROSTER.find((m) => m.id === "m22")!;

  return (
    <Section id="money">
      <Reveal>
        <SectionHead
          title="Штраф не исчезает. Он делится."
          lead="Деньги двигаются только после подтверждённого пропуска. Часть уходит тому, кто его заметил, остальное в призовой фонд клуба."
        />
      </Reveal>

      <Reveal delay={0.06} className="mt-10">
        <ClubChips value={clubId} onChange={setClubId} />
      </Reveal>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        <Reveal delay={0.1} className="min-w-0">
          <Panel className="h-full">
            <PanelHead
              title="Один подтверждённый пропуск"
              action={<span className="field-label shrink-0 truncate">{club.name}</span>}
            />

            <MetricRow
              className="mt-5"
              framed={false}
              items={[
                { mark: "fine", value: money(club.fine), label: "штраф", tone: "flare" },
                { mark: "catch", value: money(split.toCatcher), label: "поймавшему", tone: "moss" },
                { mark: "pool", value: money(split.toPool), label: "в фонд", tone: "ink" },
              ]}
            />

            <SplitBar className="mt-6" toCatcher={split.toCatcher} toPool={split.toPool} />

            <p className="mt-6 border-t border-edge pt-4 text-base leading-relaxed text-ink-2">
              Долю поймавшего задаёт клуб. Ноль тоже допустим: тогда весь штраф идёт в фонд.
            </p>
          </Panel>
        </Reveal>

        <Reveal delay={0.16} className="min-w-0">
          <Panel className="h-full">
            <PanelHead
              title="Список участников"
              action={<span className="field-label shrink-0">фрагмент</span>}
            />
            {/* Real roster rows from the Mini App, shown as a still. */}
            <Still className="mt-2 divide-y divide-edge">
              <MemberRow
                member={reportable}
                club={club}
                huntOpen
                reported={false}
                onReport={() => undefined}
              />
              <MemberRow
                member={settled}
                club={club}
                huntOpen
                reported
                onReport={() => undefined}
              />
            </Still>
            <p className="mt-4 flex items-start gap-2 border-t border-edge pt-4 text-base leading-relaxed text-ink-2">
              <Mark name="rules" size={15} tone="ink3" className="mt-1" />
              Обе стороны всегда названы: и тот, кто пропустил, и тот, кто получил долю.
            </p>
          </Panel>
        </Reveal>
      </div>

      <Reveal delay={0.2} className="mt-6">
        <Panel>
          <PanelHead title="Призовой фонд клуба" value={money(club.prizePool)} />
          <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-3">
            <Mark name="pool" size={13} tone="ink3" />
            топ-5 сезона получают долю на депозит
          </p>
          <DataList className="mt-4">
            {PRIZE_SPLIT.map((prize) => (
              <DataRow
                key={prize.place}
                mark="prize"
                label={`${prize.place} место`}
                value={money(club.prizePool * prize.share)}
                strong={prize.place === 1}
                tone={prize.place === 1 ? "ink" : "muted"}
              />
            ))}
          </DataList>
          <p className="mt-4 border-t border-edge pt-4 text-base leading-relaxed text-ink-2">
            Депозит остаётся единственным счётом: с него уходят штрафы, на него приходят доли за
            поимки и призы. Остаток выводится за вычетом 5% техкомиссии.
          </p>
        </Panel>
      </Reveal>
    </Section>
  );
}
