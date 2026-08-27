import { cn } from "../lib/cn";
import { money, timeOfDay } from "../lib/format";
import { splitFine, type Club, type Member } from "../data/mock";
import { Avatar } from "./ui/Avatar";
import { Button } from "./ui/Button";
import { Tag } from "./ui/Tag";
import { Mark, type MarkKey } from "./ui/Glyph";

/**
 * A roster row. The status line is a mark plus one value, not a sentence, so a
 * list of twenty stays scannable.
 *
 * Five states matter and each blocks or allows the one action on this screen:
 * `missed` is the only reportable one, `caught` is already settled today,
 * `fresh` is inside the joinee grace period, `paused` cannot check in at all.
 */
export function MemberRow({
  member,
  club,
  huntOpen,
  reported,
  excluded,
  onReport,
  className,
}: {
  member: Member;
  club: Club;
  huntOpen: boolean;
  reported: boolean;
  excluded?: boolean;
  onReport: (id: string) => void;
  className?: string;
}) {
  const split = splitFine(club.fine, club.catcherShare);

  const status: { mark: MarkKey; text: string; tone: string } = (() => {
    switch (member.state) {
      case "done":
        return {
          mark: "done",
          text: timeOfDay(member.checkedAt ?? 0),
          tone: "text-ink-3",
        };
      case "waiting":
        return { mark: "waiting", text: timeOfDay(club.windowEnd), tone: "text-ink-3" };
      case "missed":
        return { mark: "fine", text: money(club.fine), tone: "text-flare" };
      case "caught":
        return { mark: "fine", text: `${money(club.fine)} списано`, tone: "text-ink-3" };
      case "fresh":
        return { mark: "locked", text: "вступил сегодня", tone: "text-ink-3" };
      case "paused":
        return { mark: "deposit", text: "депозит пуст", tone: "text-ink-3" };
    }
  })();

  const reportable = member.state === "missed" && !member.you;

  return (
    <div className={cn("flex items-center gap-3 py-3", className)}>
      <Avatar name={member.name} state={member.state} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-base font-medium tracking-tight text-ink">
            {member.name}
          </span>
          {member.you && <span className="field-label shrink-0">вы</span>}
          {member.frozen && <Mark name="frozen" size={13} tone="ink3" />}
          {member.suspicious && <Mark name="excluded" size={13} tone="ink3" />}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5">
          <Mark
            name={status.mark}
            size={13}
            tone={member.state === "missed" ? "flare" : member.state === "done" ? "moss" : "ink3"}
          />
          <span className={cn("num truncate text-sm", status.tone)}>{status.text}</span>
        </div>
      </div>

      {reportable &&
        (reported ? (
          <Tag tone={excluded ? "neutral" : "flare"}>
            {excluded ? "вне рейтинга" : "поймали"}
          </Tag>
        ) : huntOpen ? (
          <Button
            size="sm"
            variant="quiet"
            icon={<Mark name="catch" size={14} tone="current" />}
            onClick={() => onReport(member.id)}
          >
            {split.toCatcher > 0 ? `+${money(split.toCatcher)}` : "Поймать"}
          </Button>
        ) : (
          <span className="field-label shrink-0">окно закрыто</span>
        ))}
    </div>
  );
}
