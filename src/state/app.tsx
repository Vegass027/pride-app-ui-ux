import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  CLUBS,
  DEPOSIT,
  FINED_DAYS,
  MISSED_DAYS,
  POINTS_PER_CHECKIN,
  ROSTER,
  SUBSCRIPTION_DAYS_LEFT,
  TXNS,
  USER_STATS,
  YOU,
  buildSeasonLedger,
  catchWindow,
  inCatchWindow,
  priceForPosition,
  splitFine,
  statusFor,
  type Club,
  type DayState,
  type Member,
  type Txn,
  type UserStat,
} from "../data/mock";
import { haptic, telegramReady, telegramScheme } from "../lib/telegram";
import { minutesOfDay } from "../lib/useNow";

export type Theme = "plaster" | "graphite";
export type Tab = "today" | "clubs" | "rank" | "wallet";

/** Forced review state, drives the deep-link matrix in DESIGN.md §7. */
export type Forced = "done" | "urgent" | "hunt" | "closed" | "blocked" | "paused" | null;

export type SheetSpec =
  | { kind: "profile" }
  | { kind: "character" }
  | { kind: "members" }
  | { kind: "report"; memberId: string }
  | { kind: "join"; clubId: string }
  | { kind: "topup" }
  | { kind: "switch" }
  | { kind: "rules"; clubId: string };

export type Toast = {
  id: number;
  tone: "moss" | "flare" | "ink";
  title: string;
  note?: string;
  /** rendered as a struck seal instead of a row: the level-up moment only */
  stampMark?: string;
};

const TAB_ORDER: Tab[] = ["today", "clubs", "rank", "wallet"];

function fromQuery() {
  if (typeof window === "undefined") return {};
  const q = new URLSearchParams(window.location.search);
  const tab = q.get("tab");
  const theme = q.get("theme");
  const sheet = q.get("sheet");
  const state = q.get("state");
  const club = q.get("club");

  const sheetSpec: SheetSpec | null =
    sheet === "profile" ||
    sheet === "character" ||
    sheet === "members" ||
    sheet === "topup" ||
    sheet === "switch"
      ? { kind: sheet }
      : sheet === "join"
        ? { kind: "join", clubId: club ?? "pages" }
        : sheet === "rules"
          ? { kind: "rules", clubId: club ?? "plank" }
          : sheet === "report"
            ? { kind: "report", memberId: "m09" }
            : null;

  const forced: Forced =
    state === "done" ||
    state === "urgent" ||
    state === "hunt" ||
    state === "closed" ||
    state === "blocked" ||
    state === "paused"
      ? state
      : null;

  return {
    tab: TAB_ORDER.includes(tab as Tab) ? (tab as Tab) : undefined,
    theme: theme === "graphite" || theme === "plaster" ? (theme as Theme) : undefined,
    sheet: sheetSpec,
    forced,
    club: club ?? undefined,
  };
}

export type CheckPhase = "open" | "urgent" | "done" | "hunt" | "closed";

type Store = {
  theme: Theme;
  toggleTheme: () => void;

  tab: Tab;
  tabIndex: number;
  goTab: (tab: Tab) => void;

  clubs: Club[];
  joinedClubs: Club[];
  activeClub: Club;
  setActiveClub: (id: string) => void;
  joinClub: (id: string) => void;

  roster: Member[];
  you: Member;
  ledger: DayState[];

  /** the resolved state of today in the active club */
  phase: CheckPhase;
  hunt: { start: number; end: number };
  huntOpen: boolean;
  checkIn: () => void;

  deposit: number;
  topUp: (amount: number) => void;
  /** what today can still cost across every joined club */
  exposure: number;
  /** what a single reported miss in the active club would take */
  atRisk: number;

  reported: string[];
  report: (memberId: string) => void;
  /** the reported ids that a flagged pair kept out of the boards */
  excluded: string[];

  stats: UserStat[];
  statTotal: number;
  frozenStats: UserStat[];

  txns: Txn[];
  earned: number;
  prizes: number;
  fined: number;
  monthlyTotal: number;

  subscriptionDaysLeft: number;
  subscriptionExpired: boolean;
  paused: boolean;

  sheet: SheetSpec | null;
  openSheet: (spec: SheetSpec) => void;
  closeSheet: () => void;

  toast: Toast | null;
  dismissToast: () => void;
};

const Ctx = createContext<Store | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(fromQuery, []);
  const forced = initial.forced ?? null;

  const [theme, setTheme] = useState<Theme>(
    () => initial.theme ?? (telegramScheme() === "dark" ? "graphite" : "plaster"),
  );
  const [tab, setTab] = useState<Tab>(initial.tab ?? "today");
  const [clubs, setClubs] = useState<Club[]>(() =>
    forced === "paused"
      ? CLUBS.map((c) => (c.id === "plank" ? { ...c, paused: true } : c))
      : CLUBS,
  );
  const [activeClubId, setActiveClubId] = useState<string>(
    initial.club && CLUBS.some((c) => c.id === initial.club && c.joined) ? initial.club : "plank",
  );
  const [roster, setRoster] = useState<Member[]>(() =>
    forced === "done"
      ? ROSTER.map((m) =>
          m.you ? { ...m, state: "done" as const, streak: m.streak + 1, checkedAt: 8 * 60 + 26 } : m,
        )
      : ROSTER,
  );
  const [deposit, setDeposit] = useState(forced === "paused" ? 0 : DEPOSIT);
  const [reported, setReported] = useState<string[]>([]);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [stats, setStats] = useState<UserStat[]>(USER_STATS);
  const [txns, setTxns] = useState<Txn[]>(TXNS);
  const [sheet, setSheet] = useState<SheetSpec | null>(initial.sheet ?? null);
  const [toast, setToast] = useState<Toast | null>(null);

  const subscriptionExpired = forced === "blocked";
  const subscriptionDaysLeft = subscriptionExpired ? 0 : SUBSCRIPTION_DAYS_LEFT;

  useEffect(() => {
    telegramReady();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const pushToast = useCallback((next: Omit<Toast, "id">) => {
    setToast({ ...next, id: Date.now() });
  }, []);

  const activeClub = useMemo(
    () => clubs.find((c) => c.id === activeClubId) ?? clubs[0],
    [clubs, activeClubId],
  );

  const joinedClubs = useMemo(() => clubs.filter((c) => c.joined), [clubs]);

  const you = useMemo(() => roster.find((m) => m.you) ?? YOU, [roster]);

  const ledger = useMemo(
    () =>
      buildSeasonLedger(
        activeClub.seasonDay,
        activeClub.seasonLength,
        MISSED_DAYS,
        FINED_DAYS,
      ),
    [activeClub.seasonDay, activeClub.seasonLength],
  );

  const hunt = useMemo(() => catchWindow(activeClub), [activeClub]);

  /**
   * The phase is derived from the clock, then overridden only by an explicit
   * review deep link, so the default run always shows the real state of the day.
   */
  const { phase, huntOpen } = useMemo(() => {
    if (forced === "done") return { phase: "done" as CheckPhase, huntOpen: false };
    if (forced === "urgent") return { phase: "urgent" as CheckPhase, huntOpen: false };
    if (forced === "hunt") return { phase: "hunt" as CheckPhase, huntOpen: true };
    if (forced === "closed") return { phase: "closed" as CheckPhase, huntOpen: false };

    const nowMin = minutesOfDay(new Date());
    const open = nowMin >= activeClub.windowStart && nowMin <= activeClub.windowEnd;
    const hunting = inCatchWindow(activeClub, nowMin);

    if (you.state === "done") {
      return { phase: "done" as CheckPhase, huntOpen: hunting };
    }
    if (open) {
      const left = (activeClub.windowEnd - nowMin) * 60;
      return { phase: (left <= 3600 ? "urgent" : "open") as CheckPhase, huntOpen: false };
    }
    return { phase: (hunting ? "hunt" : "closed") as CheckPhase, huntOpen: hunting };
  }, [activeClub, forced, you.state]);

  const atRisk = activeClub.fine;

  /**
   * One deposit funds every club, so the honest number is what today can take in
   * total, not what one club can take.
   */
  const exposure = useMemo(
    () =>
      joinedClubs.reduce((sum, club) => {
        const closed = club.id === activeClub.id ? you.state === "done" : club.checkedToday;
        return closed ? sum : sum + club.fine;
      }, 0),
    [activeClub.id, joinedClubs, you.state],
  );

  const statTotal = useMemo(() => stats.reduce((sum, s) => sum + s.value, 0), [stats]);
  const frozenStats = useMemo(() => stats.filter((s) => s.frozen), [stats]);

  const earned = useMemo(
    () => txns.filter((t) => t.kind === "catch").reduce((s, t) => s + t.amount, 0),
    [txns],
  );
  const prizes = useMemo(
    () => txns.filter((t) => t.kind === "prize").reduce((s, t) => s + t.amount, 0),
    [txns],
  );
  const fined = useMemo(
    () =>
      txns
        .filter((t) => t.kind === "fine" || t.kind === "waived")
        .reduce((s, t) => s + Math.abs(t.amount), 0),
    [txns],
  );

  const monthlyTotal = useMemo(
    () => joinedClubs.reduce((sum, _c, i) => sum + priceForPosition(i + 1), 0),
    [joinedClubs],
  );

  const toggleTheme = useCallback(() => {
    haptic.select();
    setTheme((prev) => (prev === "plaster" ? "graphite" : "plaster"));
  }, []);

  const goTab = useCallback((next: Tab) => {
    setTab((prev) => {
      if (prev !== next) haptic.select();
      return next;
    });
  }, []);

  const setActiveClub = useCallback((id: string) => {
    haptic.tap();
    setActiveClubId(id);
    setSheet(null);
    setTab("today");
  }, []);

  /**
   * A successful check-in closes the day and adds points to the stat this club
   * feeds. Because stats are global, the same check-in can move a row that two
   * clubs share, and it always thaws a frozen row for that stat.
   */
  const checkIn = useCallback(() => {
    const statKey = activeClub.stat;
    haptic.notify("success");

    setRoster((prev) =>
      prev.map((m) =>
        m.you
          ? {
              ...m,
              state: "done",
              streak: m.streak + 1,
              statValue: m.statValue + POINTS_PER_CHECKIN,
              statTotal: m.statTotal + POINTS_PER_CHECKIN,
              checkedAt: minutesOfDay(new Date()),
            }
          : m,
      ),
    );

    if (!statKey) {
      pushToast({ tone: "moss", title: "Чек-ин принят", note: "Клубу не задана характеристика" });
      return;
    }

    const before = statTotal;
    const after = before + POINTS_PER_CHECKIN;
    setStats((prev) => {
      const has = prev.some((s) => s.stat === statKey);
      if (!has) {
        return [
          ...prev,
          { stat: statKey, value: POINTS_PER_CHECKIN, frozen: false, idleDays: 0, clubIds: [activeClub.id] },
        ];
      }
      return prev.map((s) =>
        s.stat === statKey
          ? { ...s, value: s.value + POINTS_PER_CHECKIN, frozen: false, idleDays: 0 }
          : s,
      );
    });

    const crossed = statusFor(before).key !== statusFor(after).key;
    if (crossed) {
      const next = statusFor(after);
      haptic.tap("medium");
      pushToast({
        tone: "ink",
        title: next.label,
        note: `Новый статус, ${after} очков`,
        stampMark: next.key,
      });
      return;
    }

    pushToast({
      tone: "moss",
      title: "Чек-ин принят",
      note: `+${POINTS_PER_CHECKIN} к характеристике, стрик ${you.streak + 1}`,
    });
  }, [activeClub.id, activeClub.stat, pushToast, statTotal, you.streak]);

  /**
   * A confirmed report debits the violator and credits the reporter in the same
   * move. The payout is capped by what the violator's deposit can actually cover,
   * and a flagged pair still moves the money but keeps the catch off the boards.
   */
  const report = useCallback(
    (memberId: string) => {
      const target = roster.find((m) => m.id === memberId);
      if (!target || reported.includes(memberId)) return;

      const available = target.state === "paused" ? Math.round(activeClub.fine * 0.6) : activeClub.fine;
      const split = splitFine(activeClub.fine, activeClub.catcherShare, available);
      const flagged = Boolean(target.suspicious);

      haptic.notify("warning");
      setReported((prev) => [...prev, memberId]);
      if (flagged) setExcluded((prev) => [...prev, memberId]);

      setRoster((prev) =>
        prev.map((m) => {
          if (m.id === memberId) {
            return { ...m, state: "caught", violations: m.violations + 1, streak: 0 };
          }
          if (m.you && !flagged) return { ...m, catches: m.catches + 1 };
          return m;
        }),
      );

      if (split.toPool > 0) {
        setClubs((prev) =>
          prev.map((c) =>
            c.id === activeClub.id ? { ...c, prizePool: c.prizePool + split.toPool } : c,
          ),
        );
      }

      if (split.toCatcher > 0) {
        setDeposit((prev) => prev + split.toCatcher);
        setTxns((prev) => [
          {
            id: `tx-${Date.now()}`,
            date: new Date().toISOString().slice(0, 10),
            kind: "catch",
            club: activeClub.name,
            amount: split.toCatcher,
            note: flagged ? "вне рейтинга" : undefined,
          },
          ...prev,
        ]);
      }

      setSheet(null);
      pushToast({
        tone: flagged ? "flare" : "moss",
        title: split.toCatcher > 0 ? `Вам ${split.toCatcher} ₽ на депозит` : "Поимка зачтена",
        note: flagged
          ? "Пара помечена, в рейтинг не пойдёт"
          : split.short > 0
            ? `Депозит нарушителя покрыл ${split.debited} из ${activeClub.fine} ₽`
            : `${split.toPool} ₽ ушло в фонд клуба`,
      });
    },
    [activeClub.catcherShare, activeClub.fine, activeClub.id, activeClub.name, pushToast, reported, roster],
  );

  const topUp = useCallback(
    (amount: number) => {
      haptic.notify("success");
      setDeposit((prev) => prev + amount);
      setTxns((prev) => [
        {
          id: `tx-${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          kind: "topup",
          amount,
        },
        ...prev,
      ]);
      setClubs((prev) => prev.map((c) => ({ ...c, paused: false })));
      setSheet(null);
      pushToast({ tone: "moss", title: "Депозит пополнен", note: "Чек-ины снова принимаются" });
    },
    [pushToast],
  );

  const joinClub = useCallback(
    (id: string) => {
      const club = clubs.find((c) => c.id === id);
      if (!club || club.joined) return;
      haptic.notify("success");
      const position = clubs.filter((c) => c.joined).length + 1;
      setClubs((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, joined: true, basketIndex: position, members: c.members + 1 } : c,
        ),
      );
      setDeposit((prev) => prev + club.depositMin);

      // A club with a canonical stat joins the existing global row rather than
      // creating a per-club one. Unmapped clubs simply do not feed the character.
      const statKey = club.stat;
      if (statKey) {
        setStats((prev) =>
          prev.some((s) => s.stat === statKey)
            ? prev.map((s) =>
                s.stat === statKey ? { ...s, clubIds: [...s.clubIds, club.id] } : s,
              )
            : [
                ...prev,
                { stat: statKey, value: 0, frozen: false, idleDays: 0, clubIds: [club.id] },
              ],
        );
      }
      setSheet(null);
      setActiveClubId(id);
      setTab("today");
      pushToast({
        tone: "moss",
        title: `Вы в клубе «${club.name}»`,
        note: "Первый чек-ин уже сегодня",
      });
    },
    [clubs, pushToast],
  );

  const value: Store = {
    theme,
    toggleTheme,
    tab,
    tabIndex: TAB_ORDER.indexOf(tab),
    goTab,
    clubs,
    joinedClubs,
    activeClub,
    setActiveClub,
    joinClub,
    roster,
    you,
    ledger,
    phase,
    hunt,
    huntOpen,
    checkIn,
    deposit,
    topUp,
    exposure,
    atRisk,
    reported,
    report,
    excluded,
    stats,
    statTotal,
    frozenStats,
    txns,
    earned,
    prizes,
    fined,
    monthlyTotal,
    subscriptionDaysLeft,
    subscriptionExpired,
    paused: Boolean(activeClub.paused) || deposit < activeClub.fine,
    sheet,
    openSheet: setSheet,
    closeSheet: () => setSheet(null),
    toast,
    dismissToast: () => setToast(null),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export { TAB_ORDER };
