import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type Tone = "neutral" | "moss" | "flare" | "ink";

const TONE: Record<Tone, string> = {
  neutral: "border-edge bg-leaf2 text-ink-2",
  moss: "border-moss/30 bg-moss-wash text-moss",
  flare: "border-flare/30 bg-flare-wash text-flare",
  ink: "border-ink bg-ink text-canvas",
};

export function Tag({
  children,
  tone = "neutral",
  icon,
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5",
        "text-sm font-medium tracking-tight",
        TONE[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

/** Small label + value pair used inside dense hairline grids. */
export function Field({
  label,
  value,
  tone,
  className,
}: {
  label: string;
  value: ReactNode;
  tone?: "ink" | "moss" | "flare" | "muted";
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="field-label">{label}</div>
      <div
        className={cn(
          "num mt-1.5 truncate text-base font-medium",
          (!tone || tone === "ink") && "text-ink",
          tone === "moss" && "text-moss",
          tone === "flare" && "text-flare",
          tone === "muted" && "text-ink-2",
        )}
      >
        {value}
      </div>
    </div>
  );
}
