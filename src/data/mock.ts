/**
 * Mock domain data for the PrideClub "Ledger" concept build.
 *
 * Product truth this file encodes (2026-08-22):
 * - A missed check-in costs nothing until another member reports it. There is no
 *   automatic debit.
 * - A confirmed report splits the fine: a fixed amount goes to the reporter's
 *   deposit, the remainder goes to the club prize pool.
 * - The deposit is the single real account. Prizes land there too.
 * - Character points are a second axis, global per stat, shared across clubs.
 */

export type Category = "body" | "regime" | "study" | "quit";
export type Proof = "video" | "photo" | "report";
export type IconKey = "plank" | "sunrise" | "book" | "quit" | "cold" | "language";

/** A day in the season record. `missed` cost nothing, `fined` was reported. */
export type DayState = "done" | "missed" | "fined" | "today" | "future";

/**
 * `missed` is reportable, `caught` is already settled today, `fresh` is inside
 * the joinee grace period, `paused` cannot check in until the deposit is topped.
 */
export type MemberState = "done" | "waiting" | "missed" | "caught" | "fresh" | "paused";

export type StatKey =
  | "intelligence"
  | "strength"
  | "endurance"
  | "balance"
  | "energy"
  | "focus"
  | "creativity"
  | "connections";

export type StatusKey = "hatchling" | "stream" | "charge" | "flame" | "wolf";

export type Club = {
  id: string;
  name: string;
  motto: string;
  category: Category;
  icon: IconKey;
  /** one to three accepted proof types */
  proofs: Proof[];
  /** canonical character stat this club feeds, null when the owner has not mapped it */
  stat: StatKey | null;
  /** minutes from midnight */
  windowStart: number;
  windowEnd: number;
  /** hours subtracted from the next check-in window to close the catch window */
  catchBuffer: number;
  fine: number;
  /** fixed amount of the fine paid to whoever reports the miss, 0 = all to the pool */
  catcherShare: number;
  depositMin: number;
  members: number;
  capacity: number;
  prizePool: number;
  seasonDay: number;
  seasonLength: number;
  joined: boolean;
  /** rank of this membership in the user basket, drives the price tier */
  basketIndex?: number;
  /** today's check-in already recorded for clubs other than the active one */
  checkedToday?: boolean;
  /** membership is suspended while the deposit cannot cover a single fine */
  paused?: boolean;
  chatUrl: string;
  /** the check-in topic inside the club chat, the bot only listens there */
  chatTopic: string;
};

export type Member = {
  id: string;
  name: string;
  streak: number;
  catches: number;
  /** confirmed misses that were reported and debited */
  violations: number;
  state: MemberState;
  /** minutes from midnight, present when state is done */
  checkedAt?: number;
  you?: boolean;
  /** character points in this club's stat */
  statValue: number;
  /** total across every stat, drives the global status */
  statTotal: number;
  frozen?: boolean;
  /** flagged pair: money still moved, the catch is excluded from the boards */
  suspicious?: boolean;
  /** joined less than a day ago, cannot be reported yet */
  fresh?: boolean;
};

export type TxnKind =
  | "fine"
  | "topup"
  | "subscription"
  | "prize"
  | "catch"
  | "waived";

export type Txn = {
  id: string;
  date: string;
  kind: TxnKind;
  club?: string;
  amount: number;
  /** one short clause, shown only when it carries information a label cannot */
  note?: string;
};

export const CATEGORY_LABEL: Record<Category, string> = {
  body: "Тело",
  regime: "Режим",
  study: "Учёба",
  quit: "Отказ",
};

export const PROOF_LABEL: Record<Proof, string> = {
  video: "Видео-кружок",
  photo: "Фото",
  report: "Отчёт боту",
};

export const PROOF_SHORT: Record<Proof, string> = {
  video: "кружок",
  photo: "фото",
  report: "отчёт",
};

/* ------------------------------------------------------------------ *
 * Character axis
 * ------------------------------------------------------------------ */

/** The eight canonical stats. A club points at one of them, never at its own. */
export const STAT_LABEL: Record<StatKey, string> = {
  intelligence: "Интеллект",
  strength: "Сила",
  endurance: "Выносливость",
  balance: "Баланс",
  energy: "Энергия",
  focus: "Фокус",
  creativity: "Креативность",
  connections: "Связи",
};

export const STAT_ORDER: StatKey[] = [
  "strength",
  "endurance",
  "energy",
  "intelligence",
  "balance",
  "focus",
  "creativity",
  "connections",
];

export type StatusDef = {
  key: StatusKey;
  label: string;
  threshold: number;
  /** kept for the bot, push notifications and screen readers, never rendered as UI */
  emoji: string;
};

export const STATUSES: StatusDef[] = [
  { key: "hatchling", label: "Птенец", threshold: 0, emoji: "🐣" },
  { key: "stream", label: "Поток", threshold: 30, emoji: "🌊" },
  { key: "charge", label: "Разряд", threshold: 100, emoji: "⚡" },
  { key: "flame", label: "Пламя", threshold: 300, emoji: "🔥" },
  { key: "wolf", label: "Волк", threshold: 700, emoji: "🐺" },
];

export const POINTS_PER_CHECKIN = 2;
export const POINTS_PER_FINE = 1;
export const FREEZE_AFTER_DAYS = 30;
export const FROZEN_REASON = "Отказался расти дальше";

export function statusFor(total: number): StatusDef {
  let found = STATUSES[0];
  for (const s of STATUSES) if (total >= s.threshold) found = s;
  return found;
}

export function nextStatusFor(total: number): StatusDef | null {
  return STATUSES.find((s) => s.threshold > total) ?? null;
}

export type UserStat = {
  stat: StatKey;
  value: number;
  frozen: boolean;
  /** days since the last check-in in any club feeding this stat */
  idleDays: number;
  /** every club that feeds this one stat, which is why the value is global */
  clubIds: string[];
};

/* ------------------------------------------------------------------ *
 * Money
 * ------------------------------------------------------------------ */

/** Position based pricing, mirrors the pricing_rules table. */
export const PRICING_RULES = [1000, 1000, 1000, 500];

export function priceForPosition(position: number): number {
  return PRICING_RULES[Math.min(position, PRICING_RULES.length) - 1];
}

/** Prize split announced in the club offer. Credited to the deposit. */
export const PRIZE_SPLIT = [
  { place: 1, share: 0.35 },
  { place: 2, share: 0.25 },
  { place: 3, share: 0.2 },
  { place: 4, share: 0.12 },
  { place: 5, share: 0.08 },
];

export const DEPOSIT_FEE = 0.05;

/* ------------------------------------------------------------------ *
 * Clubs
 * ------------------------------------------------------------------ */

export const CLUBS: Club[] = [
  {
    id: "plank",
    name: "Планка 5 минут",
    motto: "Каждый день, без объяснений",
    category: "body",
    icon: "plank",
    proofs: ["video", "photo"],
    stat: "strength",
    windowStart: 6 * 60,
    windowEnd: 21 * 60,
    catchBuffer: 2,
    fine: 250,
    catcherShare: 100,
    depositMin: 1250,
    members: 24,
    capacity: 30,
    prizePool: 47300,
    seasonDay: 41,
    seasonLength: 100,
    joined: true,
    basketIndex: 1,
    chatUrl: "https://t.me/prideclub_plank",
    chatTopic: "Чек-ины",
  },
  {
    id: "sunrise",
    name: "Подъём в 5:30",
    motto: "Утро решает остальной день",
    category: "regime",
    icon: "sunrise",
    proofs: ["video"],
    stat: "energy",
    windowStart: 5 * 60,
    windowEnd: 6 * 60 + 15,
    catchBuffer: 2,
    fine: 300,
    catcherShare: 0,
    depositMin: 1500,
    members: 62,
    capacity: 80,
    prizePool: 68900,
    seasonDay: 41,
    seasonLength: 100,
    joined: true,
    basketIndex: 2,
    checkedToday: true,
    chatUrl: "https://t.me/prideclub_sunrise",
    chatTopic: "Чек-ины",
  },
  {
    id: "cold",
    name: "Холодный душ",
    motto: "Две минуты и день твой",
    category: "body",
    icon: "cold",
    proofs: ["video"],
    stat: "endurance",
    windowStart: 5 * 60,
    windowEnd: 11 * 60,
    catchBuffer: 2,
    fine: 150,
    catcherShare: 150,
    depositMin: 750,
    members: 74,
    capacity: 90,
    prizePool: 31450,
    seasonDay: 41,
    seasonLength: 100,
    joined: true,
    basketIndex: 3,
    checkedToday: false,
    chatUrl: "https://t.me/prideclub_cold",
    chatTopic: "Чек-ины",
  },
  {
    id: "pages",
    name: "30 страниц в день",
    motto: "Читают все, дочитывают немногие",
    category: "study",
    icon: "book",
    proofs: ["photo", "report"],
    stat: "intelligence",
    windowStart: 8 * 60,
    windowEnd: 23 * 60 + 30,
    catchBuffer: 2,
    fine: 200,
    catcherShare: 50,
    depositMin: 1000,
    members: 37,
    capacity: 60,
    prizePool: 24150,
    seasonDay: 41,
    seasonLength: 100,
    joined: false,
    chatUrl: "https://t.me/prideclub_pages",
    chatTopic: "Чек-ины",
  },
  {
    id: "nosmoke",
    name: "Без сигарет",
    motto: "Отчёт вечером, честно",
    category: "quit",
    icon: "quit",
    proofs: ["report"],
    stat: "balance",
    windowStart: 20 * 60,
    windowEnd: 23 * 60,
    catchBuffer: 2,
    fine: 400,
    catcherShare: 200,
    depositMin: 2000,
    members: 29,
    capacity: 40,
    prizePool: 39600,
    seasonDay: 41,
    seasonLength: 100,
    joined: false,
    chatUrl: "https://t.me/prideclub_nosmoke",
    chatTopic: "Отчёты",
  },
  {
    id: "english",
    name: "Английский, 20 минут",
    motto: "Скучно, зато работает",
    category: "study",
    icon: "language",
    proofs: ["photo", "video", "report"],
    // Second club on the same stat. Points land in one shared Intelligence row.
    stat: "intelligence",
    windowStart: 7 * 60,
    windowEnd: 23 * 60,
    catchBuffer: 2,
    fine: 200,
    catcherShare: 0,
    depositMin: 1000,
    members: 55,
    capacity: 70,
    prizePool: 18720,
    seasonDay: 41,
    seasonLength: 100,
    joined: false,
    chatUrl: "https://t.me/prideclub_english",
    chatTopic: "Чек-ины",
  },
];

/** The catch window opens when the check-in window closes. It crosses midnight. */
export function catchWindow(club: Club): { start: number; end: number } {
  return {
    start: club.windowEnd,
    end: (club.windowStart - club.catchBuffer * 60 + 1440) % 1440,
  };
}

export function inCatchWindow(club: Club, now: number): boolean {
  const { start, end } = catchWindow(club);
  return start <= end ? now >= start && now < end : now >= start || now < end;
}

/** Fine split. Integer arithmetic, the two parts always sum to the fine. */
export function splitFine(
  fine: number,
  catcherShare: number,
  available = Number.POSITIVE_INFINITY,
): { debited: number; toCatcher: number; toPool: number; short: number } {
  const debited = Math.min(fine, Math.max(0, available));
  const toCatcher = Math.min(catcherShare, debited);
  return {
    debited,
    toCatcher,
    toPool: debited - toCatcher,
    short: fine - debited,
  };
}

/* ------------------------------------------------------------------ *
 * People
 * ------------------------------------------------------------------ */

export const ROSTER: Member[] = [
  { id: "m01", name: "Артём Кислов", streak: 31, catches: 7, violations: 1, state: "done", checkedAt: 6 * 60 + 48, statValue: 96, statTotal: 268 },
  { id: "m02", name: "Даша Верещак", streak: 27, catches: 12, violations: 0, state: "done", checkedAt: 7 * 60 + 12, statValue: 88, statTotal: 341 },
  { id: "m03", name: "Тимур Аглиуллин", streak: 24, catches: 3, violations: 2, state: "done", checkedAt: 8 * 60 + 5, statValue: 81, statTotal: 152 },
  { id: "m04", name: "Ника Строева", streak: 22, catches: 9, violations: 1, state: "done", checkedAt: 9 * 60 + 31, statValue: 77, statTotal: 214 },
  { id: "m05", name: "Гоша Пантелеев", streak: 19, catches: 1, violations: 3, state: "done", checkedAt: 10 * 60 + 2, statValue: 64, statTotal: 118 },
  { id: "m06", name: "Лиля Мансурова", streak: 18, catches: 5, violations: 1, state: "waiting", statValue: 61, statTotal: 176 },
  { id: "m07", name: "Костя Ерёменко", streak: 17, catches: 14, violations: 6, state: "done", checkedAt: 11 * 60 + 44, statValue: 52, statTotal: 97, suspicious: true },
  { id: "m08", name: "Вера Ошуркова", streak: 16, catches: 4, violations: 2, state: "done", checkedAt: 12 * 60 + 9, statValue: 58, statTotal: 149 },
  { id: "m09", name: "Марк Дюжев", streak: 0, catches: 2, violations: 8, state: "missed", statValue: 34, statTotal: 71 },
  { id: "m10", name: "Рустам Валеев", streak: 15, catches: 8, violations: 0, state: "done", checkedAt: 7 * 60 + 55, statValue: 71, statTotal: 203 },
  { id: "m11", name: "Влад Сотников", streak: 14, catches: 3, violations: 4, state: "waiting", you: true, statValue: 84, statTotal: 195 },
  { id: "m12", name: "Саня Бекетов", streak: 13, catches: 13, violations: 3, state: "done", checkedAt: 13 * 60 + 20, statValue: 46, statTotal: 88, suspicious: true },
  { id: "m13", name: "Оля Прошина", streak: 12, catches: 6, violations: 1, state: "done", checkedAt: 8 * 60 + 41, statValue: 49, statTotal: 132 },
  { id: "m14", name: "Егор Наумчик", streak: 11, catches: 0, violations: 5, state: "waiting", statValue: 41, statTotal: 61 },
  { id: "m15", name: "Полина Гринь", streak: 10, catches: 2, violations: 2, state: "done", checkedAt: 14 * 60 + 3, statValue: 38, statTotal: 104 },
  { id: "m16", name: "Захар Мельников", streak: 0, catches: 4, violations: 11, state: "missed", statValue: 22, statTotal: 39 },
  { id: "m17", name: "Алина Тарасюк", streak: 8, catches: 1, violations: 2, state: "done", checkedAt: 9 * 60 + 18, statValue: 31, statTotal: 84 },
  { id: "m18", name: "Дима Хлебников", streak: 7, catches: 0, violations: 4, state: "done", checkedAt: 15 * 60 + 37, statValue: 28, statTotal: 45 },
  { id: "m19", name: "Соня Ржевская", streak: 6, catches: 3, violations: 3, state: "waiting", statValue: 26, statTotal: 67 },
  { id: "m20", name: "Илья Багров", streak: 5, catches: 1, violations: 7, state: "done", checkedAt: 10 * 60 + 52, statValue: 19, statTotal: 33 },
  { id: "m21", name: "Юля Кондратьева", streak: 4, catches: 0, violations: 2, state: "done", checkedAt: 16 * 60 + 14, statValue: 17, statTotal: 28 },
  { id: "m22", name: "Паша Лоскутов", streak: 0, catches: 2, violations: 9, state: "caught", statValue: 12, statTotal: 24 },
  { id: "m23", name: "Настя Жигунова", streak: 2, catches: 0, violations: 5, state: "paused", statValue: 9, statTotal: 16, frozen: true },
  { id: "m24", name: "Максим Дегтярёв", streak: 1, catches: 0, violations: 13, state: "fresh", fresh: true, statValue: 2, statTotal: 4 },
];

export const YOU = ROSTER.find((m) => m.you) as Member;

/* ------------------------------------------------------------------ *
 * The signed-in participant
 * ------------------------------------------------------------------ */

export const DEPOSIT = 2400;
export const SUBSCRIPTION_DUE = "12 сентября";
export const SUBSCRIPTION_DAYS_LEFT = 21;

/**
 * Global character sheet. `intelligence` is frozen because the reading club was
 * left 38 days ago, while the other three stats keep growing. This is the shape
 * that makes the global rule visible: one row per stat, clubs nested inside.
 */
export const USER_STATS: UserStat[] = [
  { stat: "strength", value: 84, frozen: false, idleDays: 0, clubIds: ["plank"] },
  { stat: "energy", value: 52, frozen: false, idleDays: 1, clubIds: ["sunrise"] },
  { stat: "endurance", value: 47, frozen: false, idleDays: 0, clubIds: ["cold"] },
  { stat: "intelligence", value: 12, frozen: true, idleDays: 38, clubIds: ["pages"] },
];

/** Season ledger for the active club. Index 0 is day 1. */
export function buildSeasonLedger(
  seasonDay: number,
  seasonLength: number,
  missed: number[],
  fined: number[],
): DayState[] {
  return Array.from({ length: seasonLength }, (_, i) => {
    const day = i + 1;
    if (day > seasonDay) return "future";
    if (day === seasonDay) return "today";
    if (fined.includes(day)) return "fined";
    if (missed.includes(day)) return "missed";
    return "done";
  });
}

/** Days nobody reported, so they cost nothing. */
export const MISSED_DAYS = [11, 26];
/** Days that were reported and debited. */
export const FINED_DAYS = [4, 18];

export const TXNS: Txn[] = [
  { id: "t01", date: "2026-08-21", kind: "catch", club: "Планка 5 минут", amount: 100, note: "поимка @m09" },
  { id: "t02", date: "2026-08-18", kind: "fine", club: "Планка 5 минут", amount: -250, note: "поимал @m02" },
  { id: "t03", date: "2026-08-19", kind: "topup", amount: 1000 },
  { id: "t04", date: "2026-08-16", kind: "catch", club: "Холодный душ", amount: 150, note: "поимка @m16" },
  { id: "t05", date: "2026-08-15", kind: "waived", club: "Подъём в 5:30", amount: -180, note: "из 300 ₽, остаток прощён" },
  { id: "t06", date: "2026-08-12", kind: "subscription", amount: -3000, note: "3 клуба" },
  { id: "t07", date: "2026-08-09", kind: "catch", club: "Планка 5 минут", amount: 100, note: "вне рейтинга" },
  { id: "t08", date: "2026-08-04", kind: "fine", club: "Холодный душ", amount: -150, note: "поимал @m05" },
  { id: "t09", date: "2026-07-28", kind: "prize", club: "Холодный душ", amount: 4200, note: "4 место, сезон 2" },
];

export const TXN_LABEL: Record<TxnKind, string> = {
  fine: "Штраф",
  topup: "Пополнение",
  subscription: "Подписка",
  prize: "Приз сезона",
  catch: "Доля за поимку",
  waived: "Штраф частично",
};
