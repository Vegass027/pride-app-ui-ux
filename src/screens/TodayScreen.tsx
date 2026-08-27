import { useMemo } from "react";
import { CaretRight } from "@phosphor-icons/react";
import { clock, count, longDate, money, plural, remaining, timeOfDay } from "../lib/format";
import { deadlineFrom, minutesOfDay, useNow } from "../lib/useNow";
import { openChat } from "../lib/telegram";
import { PROOF_SHORT, STAT_LABEL, splitFine } from "../data/mock";
import { useApp } from "../state/app";
import { DeadlineTape } from "../components/DeadlineTape";
import { SeasonLedger } from "../components/SeasonLedger";
import { SplitBar } from "../components/SplitBar";
import { MemberRow } from "../components/MemberRow";
import { BlockChecklist, type Block } from "../components/BlockChecklist";
import { Panel, PanelHead, ScreenTitle } from "../components/ui/Surface";
import { Button, LinkAction } from "../components/ui/Button";
import { NumberRoll } from "../components/ui/NumberRoll";
import { Tag } from "../components/ui/Tag";
import { Avatar } from "../components/ui/Avatar";
import { Mark } from "../components/ui/Glyph";
import { DataList, DataRow, MetricRow } from "../components/ui/Data";

const PHASE_TAG = {
  open: { label: "ждём подтверждение", tone: "neutral" as const },
  urgent: { label: "дедлайн близко", tone: "flare" as const },
  done: { label: "день закрыт", tone: "moss" as const },
  hunt: { label: "вас могут поймать", tone: "flare" as const },
  closed: { label: "день списан", tone: "neutral" as const },
};

export function TodayScreen() {
  const {
    activeClub: club,
    joinedClubs,
    roster,
    you,
    ledger,
    phase,
    hunt,
    huntOpen,
    checkIn,
    deposit,
    exposure,
    reported,
    excluded,
    openSheet,
    subscriptionExpired,
    subscriptionDaysLeft,
    paused,
    frozenStats,
    goTab,
  } = useApp();

  const now = useNow();
  const nowMin = minutesOfDay(now);

  const secondsLeft = useMemo(() => {
    const target =
      phase === "open" || phase === "urgent"
        ? deadlineFrom(now, club.windowEnd)
        : phase === "hunt"
          ? deadlineFrom(now, hunt.end)
          : deadlineFrom(now, club.windowStart);
    return (target.getTime() - now.getTime()) / 1000;
  }, [club.windowEnd, club.windowStart, hunt.end, now, phase]);

  const rank = useMemo(() => {
    const sorted = [...roster].sort((a, b) => b.streak - a.streak);
    return sorted.findIndex((m) => m.you) + 1;
  }, [roster]);

  const closed = roster.filter((m) => m.state === "done").length;
  const waiting = roster.filter((m) => m.state === "waiting").length;
  const reportable = roster.filter((m) => m.state === "missed" && !m.you);
  const settled = roster.filter((m) => m.state === "caught");

  const split = splitFine(club.fine, club.catcherShare);
  const daysLeft = club.seasonLength - club.seasonDay;
  const canCheckIn = !subscriptionExpired && !paused && (phase === "open" || phase === "urgent");

  /** Every block at once, in the order the bot applies them. */
  const blocks = useMemo(() => {
    const list: Block[] = [];
    if (subscriptionExpired) {
      list.push({
        key: "subscription",
        mark: "subscription",
        title: "Подписка истекла",
        value: "доступ к клубам закрыт",
        action: { label: "Продлить", onPress: () => goTab("wallet") },
      });
    }
    if (paused) {
      list.push({
        key: "paused",
        mark: "deposit",
        title: "Депозит не покрывает штраф",
        value: `${money(deposit)} из ${money(club.fine)}`,
        action: { label: "Пополнить", onPress: () => openSheet({ kind: "topup" }) },
      });
    }
    if (frozenStats.length > 0) {
      list.push({
        key: "frozen",
        mark: "frozen",
        title: `${frozenStats.map((s) => STAT_LABEL[s.stat]).join(", ")} заморожена`,
        value: "разморозит первый чек-ин",
        soft: true,
        action: { label: "Персонаж", onPress: () => openSheet({ kind: "character" }) },
      });
    }
    return list;
  }, [club.fine, deposit, frozenStats, goTab, openSheet, paused, subscriptionExpired]);

  /**
   * A hard block belongs above the task, because it stops it. A stall belongs
   * below, because the task still works and the primary action must not be
   * pushed off the first screen by a notice.
   */
  const hardBlocks = blocks.filter((b) => !b.soft);
  const softBlocks = blocks.filter((b) => b.soft);

  return (
    <div className="space-y-3.5">
      <ScreenTitle
        title="Сегодня"
        note={longDate(now)}
        trailing={
          <Tag icon={<Mark name="season" size={13} tone="ink3" />}>
            <span className="num">{club.seasonDay}</span>
            <span className="text-ink-3">/{club.seasonLength}</span>
          </Tag>
        }
      />

      <BlockChecklist blocks={hardBlocks} />

      {/* The single task of this screen. */}
      <Panel tone={phase === "urgent" || phase === "hunt" ? "flare" : "leaf"}>
        <div className="flex items-center justify-between gap-3">
          <Tag tone={PHASE_TAG[phase].tone}>
            {phase === "done"
              ? `принято в ${timeOfDay(you.checkedAt ?? nowMin)}`
              : PHASE_TAG[phase].label}
          </Tag>
          <span className="flex items-center gap-1.5">
            {club.proofs.map((p) => (
              <Mark key={p} name={p} size={14} tone="ink3" />
            ))}
            <span className="field-label">
              {club.proofs.map((p) => PROOF_SHORT[p]).join(" · ")}
            </span>
          </span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <div
              className={`num text-4xl font-medium tracking-tightest ${
                phase === "urgent" || phase === "hunt" ? "text-flare" : "text-ink"
              }`}
              role="timer"
            >
              {clock(secondsLeft)}
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-3">
              <Mark
                name={phase === "hunt" ? "hunt" : "window"}
                size={13}
                tone={phase === "hunt" ? "flare" : "ink3"}
              />
              {phase === "open" || phase === "urgent"
                ? `до дедлайна ${timeOfDay(club.windowEnd)}`
                : phase === "hunt"
                  ? `окно ловли до ${timeOfDay(hunt.end)}`
                  : `до открытия ${timeOfDay(club.windowStart)}`}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <div
              className={`num text-lg font-medium ${
                phase === "done" ? "text-moss" : "text-flare"
              }`}
            >
              {phase === "done" ? money(0) : money(club.fine)}
            </div>
            <div className="field-label mt-1.5">
              {phase === "done" ? "потеряно" : "под угрозой"}
            </div>
          </div>
        </div>

        <DeadlineTape
          className="mt-5"
          windowStart={club.windowStart}
          windowEnd={club.windowEnd}
          huntStart={hunt.start}
          huntEnd={hunt.end}
          now={nowMin}
          phase={phase}
        />

        {/* The split is the club's own rule, so it belongs next to the risk. */}
        {phase !== "done" && (
          <div className="mt-4 border-t border-edge pt-3.5">
            <SplitBar toCatcher={split.toCatcher} toPool={split.toPool} compact />
          </div>
        )}

        <div className="mt-4">
          {phase === "done" ? (
            <Button
              block
              size="lg"
              variant="secondary"
              icon={<Mark name="chat" size={18} tone="current" />}
              onClick={() => openChat(club.chatUrl)}
            >
              Чат клуба, тема «{club.chatTopic}»
            </Button>
          ) : phase === "hunt" ? (
            /* The window is gone, so the only action that still exists is the
               one pointed at other people. */
            <>
              <Button
                block
                size="lg"
                variant="secondary"
                disabled={reportable.length === 0}
                icon={<Mark name="catch" size={18} tone="current" />}
                trailing={<CaretRight size={17} className="ml-auto" />}
                onClick={() => openSheet({ kind: "members" })}
              >
                {reportable.length > 0
                  ? `Поймать других, ${count(reportable.length)}`
                  : "Ловить некого"}
              </Button>
              <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-sm text-ink-3">
                <Mark name="hunt" size={13} tone="flare" />
                поймать вас можно ещё {remaining(secondsLeft)}
              </p>
            </>
          ) : (
            <>
              <Button
                block
                size="lg"
                variant="primary"
                disabled={!canCheckIn}
                trailing={<CaretRight size={17} className="ml-auto" />}
                onClick={checkIn}
              >
                {club.proofs.length > 1
                  ? "Отправить подтверждение"
                  : `Отправить ${PROOF_SHORT[club.proofs[0]]}`}
              </Button>
              <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-sm text-ink-3">
                {canCheckIn ? (
                  <>
                    <Mark name="chat" size={13} tone="ink3" />
                    тема «{club.chatTopic}», бот проверит сам
                  </>
                ) : hardBlocks.length > 0 ? (
                  <>
                    <Mark name="locked" size={13} tone="flare" />
                    сначала снимите блокировки выше
                  </>
                ) : (
                  <>
                    <Mark name="window" size={13} tone="ink3" />
                    окно откроется через {remaining(secondsLeft)}
                  </>
                )}
              </p>
            </>
          )}
        </div>
      </Panel>

      <BlockChecklist blocks={softBlocks} />

      {/* One deposit funds every club, so the honest number is the combined one. */}
      {joinedClubs.length > 1 && (
        <Panel>
          <PanelHead
            title="На кону сегодня"
            value={plural(joinedClubs.length, "клуб", "клуба", "клубов")}
            action={<LinkAction onClick={() => openSheet({ kind: "switch" })}>Все</LinkAction>}
          />
          <div className="mt-3 flex items-end justify-between gap-4">
            <NumberRoll
              value={money(exposure)}
              className={`block text-3xl font-medium ${
                exposure > deposit ? "text-flare" : "text-ink"
              }`}
            />
            <span className="flex items-center gap-1.5 pb-1">
              <Mark name="deposit" size={13} tone="ink3" />
              <span className="num text-sm text-ink-3">из {money(deposit)}</span>
            </span>
          </div>
          <DataList className="mt-3.5">
            {joinedClubs.map((c) => {
              const done = c.id === club.id ? phase === "done" : c.checkedToday;
              return (
                <DataRow
                  key={c.id}
                  mark={done ? "done" : "fine"}
                  label={c.name}
                  value={done ? money(0) : money(c.fine)}
                  tone={done ? "moss" : "flare"}
                />
              );
            })}
          </DataList>
        </Panel>
      )}

      <MetricRow
        items={[
          { mark: "streak", value: <NumberRoll value={count(you.streak)} />, label: "стрик, дней" },
          {
            mark: "status",
            value: (
              <span>
                {count(rank)}
                <span className="text-base font-normal text-ink-3">/{count(roster.length)}</span>
              </span>
            ),
            label: "место в клубе",
          },
          { mark: "catch", value: <NumberRoll value={count(you.catches)} />, label: "поимок" },
        ]}
      />

      {/* Reporting is the only way money moves, so it gets its own panel. */}
      {(reportable.length > 0 || settled.length > 0) && (
        <Panel tone={huntOpen && reportable.length > 0 ? "flare" : "leaf"}>
          <PanelHead
            title="Можно поймать"
            value={count(reportable.length)}
            action={<LinkAction onClick={() => openSheet({ kind: "members" })}>Все</LinkAction>}
          />

          {reportable.length === 0 ? (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-3">
              <Mark name="done" size={13} tone="moss" />
              всех, кто пропустил, уже поймали
            </p>
          ) : !huntOpen ? (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-3">
              <Mark name="hunt" size={13} tone="ink3" />
              окно ловли откроется в {timeOfDay(hunt.start)}
            </p>
          ) : (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-3">
              <Mark name="hunt" size={13} tone="flare" />
              до {timeOfDay(hunt.end)}, потом пропуск станет бесплатным
            </p>
          )}

          <div className="mt-1 divide-y divide-edge">
            {reportable.slice(0, 2).map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                club={club}
                huntOpen={huntOpen}
                reported={reported.includes(member.id)}
                excluded={excluded.includes(member.id)}
                onReport={(id) => openSheet({ kind: "report", memberId: id })}
              />
            ))}
          </div>

          {reportable.length > 2 && (
            <button
              type="button"
              onClick={() => openSheet({ kind: "members" })}
              className="press mt-1 flex h-10 w-full items-center justify-center gap-1.5 rounded-md border border-edge text-sm font-medium text-ink-2 transition-colors hover:border-ink-3 hover:text-ink"
            >
              <Mark name="members" size={14} tone="current" />
              Ещё {count(reportable.length - 2)}
            </button>
          )}
        </Panel>
      )}

      <Panel>
        <PanelHead
          title="Клуб сегодня"
          value={`${count(club.members)}/${count(club.capacity)}`}
          action={<LinkAction onClick={() => openSheet({ kind: "members" })}>Все</LinkAction>}
        />
        <div className="no-bar edge-fade-r -mx-4 mt-3.5 flex gap-3 overflow-x-auto px-4 pb-1">
          {[...roster]
            .sort((a, b) => Number(Boolean(b.you)) - Number(Boolean(a.you)))
            .map((member) => (
              <div key={member.id} className="w-11 shrink-0 text-center">
                <Avatar name={member.name} state={member.state} />
                <div className="mt-1.5 truncate text-xs text-ink-3">
                  {member.you ? "вы" : member.name.split(" ")[0]}
                </div>
              </div>
            ))}
        </div>
        <MetricRow
          className="mt-4 border-t border-edge pt-3.5"
          framed={false}
          items={[
            { mark: "done", value: count(closed), label: "закрыли", tone: "moss" },
            { mark: "waiting", value: count(waiting), label: "ждут", tone: "muted" },
            { mark: "fine", value: count(settled.length), label: "поймали", tone: "flare" },
          ]}
        />
      </Panel>

      <Panel>
        <PanelHead title="Сезон" value={`${count(club.seasonDay)}/${count(club.seasonLength)}`} />
        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-3">
          <Mark name="season" size={13} tone="ink3" />
          осталось {plural(daysLeft, "день", "дня", "дней")}, затем рейтинг обнулится
        </p>
        <SeasonLedger className="mt-4" days={ledger} />
      </Panel>

      <Panel>
        <PanelHead
          title="Призовой фонд"
          action={
            <LinkAction onClick={() => openSheet({ kind: "rules", clubId: club.id })}>
              Правила
            </LinkAction>
          }
        />
        <div className="mt-3 flex items-end justify-between gap-4">
          <NumberRoll
            value={money(club.prizePool)}
            className="block text-3xl font-medium text-ink"
          />
          <span className="flex items-center gap-1.5 pb-1">
            <Mark name="pool" size={14} tone="ink3" />
            <span className="field-label">топ-5 на депозит</span>
          </span>
        </div>
        <DataList className="mt-3.5">
          <DataRow mark="prize" label="1 место" value={money(club.prizePool * 0.35)} strong />
          <DataRow mark="prize" label="2 место" value={money(club.prizePool * 0.25)} />
          <DataRow mark="prize" label="3 место" value={money(club.prizePool * 0.2)} />
        </DataList>
        {subscriptionDaysLeft > 0 && (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-ink-3">
            <Mark name="subscription" size={13} tone="ink3" />
            подписка активна ещё {plural(subscriptionDaysLeft, "день", "дня", "дней")}
          </p>
        )}
      </Panel>
    </div>
  );
}
