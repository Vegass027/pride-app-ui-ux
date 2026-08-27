import {
  Bank,
  Barbell,
  BatteryCharging,
  Brain,
  CalendarBlank,
  Camera,
  ChatCircleText,
  CheckCircle,
  Crosshair,
  Egg,
  Eye,
  Fire,
  Gift,
  HandCoins,
  Heartbeat,
  Hourglass,
  Lightning,
  Lock,
  MagnifyingGlass,
  Medal,
  Note,
  PaintBrush,
  PawPrint,
  PlusCircle,
  Prohibit,
  SealWarning,
  ShareNetwork,
  ShieldCheck,
  Snowflake,
  Target,
  Ticket,
  TrendUp,
  Trophy,
  UsersThree,
  Vault,
  VideoCamera,
  Waves,
  XCircle,
  YinYang,
  type Icon,
} from "@phosphor-icons/react";
import { cn } from "../../lib/cn";
import type { StatKey, StatusKey } from "../../data/mock";

/**
 * The mark vocabulary.
 *
 * A closed set, one library, one stroke weight. Every mark has exactly one
 * meaning and appears in exactly one role: anchored to the left of a value or a
 * row label. A mark is never decoration next to a heading, and no two marks in
 * this map share a shape, so the eye learns the alphabet once and then reads the
 * screen without reading the sentences.
 *
 * This is what replaces explanatory prose across the app.
 */
export type MarkKey =
  // money
  | "deposit"
  | "fine"
  | "pool"
  | "catch"
  | "prize"
  | "topup"
  | "subscription"
  | "withdraw"
  | "waived"
  // time and place
  | "window"
  | "hunt"
  | "season"
  | "members"
  | "chat"
  | "rules"
  | "search"
  // state
  | "done"
  | "missed"
  | "waiting"
  | "frozen"
  | "locked"
  | "excluded"
  // progress
  | "streak"
  | "status"
  // proof types
  | "video"
  | "photo"
  | "report"
  // the eight stats and the five statuses
  | StatKey
  | StatusKey;

const MARK: Record<MarkKey, Icon> = {
  deposit: Vault,
  fine: HandCoins,
  pool: Trophy,
  catch: Crosshair,
  prize: Gift,
  topup: PlusCircle,
  subscription: Ticket,
  withdraw: Bank,
  waived: SealWarning,

  window: CalendarBlank,
  hunt: Eye,
  season: CalendarBlank,
  members: UsersThree,
  chat: ChatCircleText,
  rules: ShieldCheck,
  search: MagnifyingGlass,

  done: CheckCircle,
  missed: XCircle,
  waiting: Hourglass,
  frozen: Snowflake,
  locked: Lock,
  excluded: Prohibit,

  streak: TrendUp,
  status: Medal,

  video: VideoCamera,
  photo: Camera,
  report: Note,

  intelligence: Brain,
  strength: Barbell,
  endurance: Heartbeat,
  balance: YinYang,
  energy: BatteryCharging,
  focus: Target,
  creativity: PaintBrush,
  connections: ShareNetwork,

  hatchling: Egg,
  stream: Waves,
  charge: Lightning,
  flame: Fire,
  wolf: PawPrint,
};

export type MarkTone = "ink" | "ink2" | "ink3" | "moss" | "flare" | "current";

const TONE: Record<MarkTone, string> = {
  ink: "text-ink",
  ink2: "text-ink-2",
  ink3: "text-ink-3",
  moss: "text-moss",
  flare: "text-flare",
  current: "",
};

/**
 * A mark. Sizes are fixed to three steps so a column of them never wobbles:
 * 14 inside rows, 16 beside values, 20 inside a stamp.
 */
export function Mark({
  name,
  size = 15,
  tone = "current",
  weight = "regular",
  className,
}: {
  name: MarkKey;
  size?: number;
  tone?: MarkTone;
  weight?: "regular" | "bold" | "fill";
  className?: string;
}) {
  const Glyph = MARK[name];
  return (
    <Glyph
      size={size}
      weight={weight}
      aria-hidden
      className={cn("shrink-0", TONE[tone], className)}
    />
  );
}

export { MARK };
