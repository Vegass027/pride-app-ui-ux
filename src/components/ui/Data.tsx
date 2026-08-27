import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Mark, type MarkKey, type MarkTone } from "./Glyph";

type Tone = "ink" | "moss" | "flare" | "muted";

const TEXT: Record<Tone, string> = {
  ink: "text-ink",
  moss: "text-moss",
  flare: "text-flare",
  muted: "text-ink-2",
};

const MARK_TONE: Record<Tone, MarkTone> = {
  ink: "ink3",
  moss: "moss",
  flare: "flare",
  muted: "ink3",
};

/**
 * The scanning atom: mark, then value, then a micro label underneath.
 *
 * Everything that used to be a sentence ("хватит на 9 штрафов по 250 ₽") becomes
 * one of these, because a mark plus a mono numeral is read in a glance and a
 * clause is not.
 */
export function Metric({
  mark,
  value,
  label,
  tone = "ink",
  size = "md",
  className,
}: {
  mark: MarkKey;
  value: ReactNode;
  label: string;
  tone?: Tone;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex items-center gap-1.5">
        <Mark name={mark} size={size === "lg" ? 16 : 14} tone={MARK_TONE[tone]} />
        <span
          className={cn(
            "num truncate font-medium",
            size === "sm" && "text-base",
            size === "md" && "text-lg",
            size === "lg" && "text-xl",
            TEXT[tone],
          )}
        >
          {value}
        </span>
      </div>
      <div className="field-label mt-1.5">{label}</div>
    </div>
  );
}

/** Two to four metrics separated by hairlines. Replaces the identical-cards habit. */
export function MetricRow({
  items,
  className,
  framed = true,
}: {
  items: Array<{
    mark: MarkKey;
    value: ReactNode;
    label: string;
    tone?: Tone;
  }>;
  className?: string;
  framed?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid",
        framed && "rounded-lg border border-edge bg-leaf",
        items.length === 2 && "grid-cols-2",
        items.length === 3 && "grid-cols-3",
        items.length >= 4 && "grid-cols-4",
        className,
      )}
    >
      {items.map((item, i) => (
        <Metric
          key={item.label}
          {...item}
          className={cn(
            framed ? "px-3 py-3.5" : "pr-3",
            i > 0 && cn("border-l border-edge", framed ? "" : "pl-3"),
          )}
        />
      ))}
    </div>
  );
}

/**
 * Hairline data row: mark, label, value. The unit of every list that used to be
 * a paragraph. `note` is allowed one short clause and only when the value cannot
 * carry the meaning on its own.
 */
export function DataRow({
  mark,
  label,
  value,
  note,
  tone = "ink",
  strong,
  className,
}: {
  mark?: MarkKey;
  label: ReactNode;
  value: ReactNode;
  note?: string;
  tone?: Tone;
  strong?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-baseline gap-3 py-2.5", className)}>
      {mark && (
        <span className="flex h-[1.35em] items-center">
          <Mark name={mark} size={14} tone="ink3" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate text-base",
            strong ? "font-medium text-ink" : "text-ink-2",
          )}
        >
          {label}
        </span>
        {note && <span className="mt-0.5 block text-sm text-ink-3">{note}</span>}
      </span>
      <span className={cn("num shrink-0 text-base font-medium", TEXT[tone])}>{value}</span>
    </div>
  );
}

/** A stack of DataRows on a shared hairline rhythm. */
export function DataList({
  children,
  className,
  framed,
}: {
  children: ReactNode;
  className?: string;
  framed?: boolean;
}) {
  return (
    <div
      className={cn(
        "divide-y divide-edge",
        framed ? "rounded-lg border border-edge px-4" : "border-t border-edge",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * A struck seal. Used for the character status and for the level-up moment.
 * Hairline plus one inset, never an outer shadow and never a gradient.
 */
export function Stamp({
  mark,
  title,
  value,
  className,
  size = "md",
}: {
  mark: MarkKey;
  title: string;
  value?: ReactNode;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <div
      className={cn(
        "stamp flex items-center gap-3",
        size === "sm" ? "px-3 py-2" : "px-3.5 py-3",
        className,
      )}
    >
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-sm border border-edge bg-leaf text-ink",
          size === "sm" ? "h-8 w-8" : "h-10 w-10",
        )}
      >
        <Mark name={mark} size={size === "sm" ? 17 : 20} tone="current" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-base font-semibold tracking-tight text-ink">
          {title}
        </span>
        {value !== undefined && (
          <span className="num mt-0.5 block text-sm text-ink-3">{value}</span>
        )}
      </span>
    </div>
  );
}
