import { cn } from "../../lib/cn";
import { initials } from "../../lib/format";
import type { MemberState } from "../../data/mock";

const SIZE = {
  sm: "h-8 w-8 text-2xs",
  md: "h-10 w-10 text-xs",
  lg: "h-12 w-12 text-sm",
} as const;

/**
 * Monogram avatars. No stock faces, no fantasy crests: the ring carries the
 * only thing the roster actually needs to communicate, today's status.
 *
 * A settled miss keeps a faint risk ring rather than a full one, because the
 * money has already moved and the person is no longer actionable.
 */
export function Avatar({
  name,
  state,
  size = "md",
  className,
}: {
  name: string;
  state?: MemberState;
  size?: keyof typeof SIZE;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full border-2 bg-leaf2",
        "font-mono font-medium tracking-wide",
        state === "done" && "border-moss text-moss",
        state === "waiting" && "border-edge text-ink-3",
        state === "missed" && "border-flare text-flare",
        state === "caught" && "border-flare/40 text-ink-3",
        state === "fresh" && "border-dashed border-edge text-ink-3",
        state === "paused" && "border-dashed border-edge text-ink-3",
        !state && "border-edge text-ink-2",
        SIZE[size],
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}
