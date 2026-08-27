import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

/**
 * A "leaf" is the only panel primitive in this system: hairline edge, flat.
 * Elevation is declared once per element, so leaves never also carry a shadow.
 */
export function Panel({
  children,
  className,
  pad = true,
  tone = "leaf",
}: {
  children: ReactNode;
  className?: string;
  pad?: boolean;
  tone?: "leaf" | "moss" | "flare" | "plain";
}) {
  return (
    <section
      className={cn(
        "rounded-lg border",
        tone === "leaf" && "border-edge bg-leaf",
        tone === "moss" && "border-moss/25 bg-moss-wash",
        tone === "flare" && "border-flare/25 bg-flare-wash",
        tone === "plain" && "border-transparent bg-transparent",
        pad && "p-4",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function PanelHead({
  title,
  value,
  action,
  className,
}: {
  title: string;
  value?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex items-baseline justify-between gap-3", className)}>
      <h2 className="text-md font-semibold tracking-tight text-ink">
        {title}
        {value !== undefined && (
          <span className="ml-2 num text-sm font-medium text-ink-3">{value}</span>
        )}
      </h2>
      {action}
    </header>
  );
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px bg-edge", className)} role="presentation" />;
}

/** Screen title. No kicker above it, ever. */
export function ScreenTitle({
  title,
  note,
  trailing,
}: {
  title: string;
  note?: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4 pb-1">
      <div>
        <h1 className="text-2xl font-semibold tracking-tightest text-ink">{title}</h1>
        {note && <p className="mt-1.5 text-sm text-ink-3">{note}</p>}
      </div>
      {trailing}
    </div>
  );
}

/** Hairline separated data row. Replaces the three-identical-cards habit. */
export function StatRow({
  items,
  className,
}: {
  items: Array<{ label: string; value: ReactNode; tone?: "ink" | "moss" | "flare" }>;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-3 rounded-lg border border-edge bg-leaf", className)}>
      {items.map((item, i) => (
        <div
          key={item.label}
          className={cn("px-3 py-3.5", i > 0 && "border-l border-edge")}
        >
          <div
            className={cn(
              "num text-xl font-medium",
              (!item.tone || item.tone === "ink") && "text-ink",
              item.tone === "moss" && "text-moss",
              item.tone === "flare" && "text-flare",
            )}
          >
            {item.value}
          </div>
          <div className="field-label mt-1.5">{item.label}</div>
        </div>
      ))}
    </div>
  );
}
