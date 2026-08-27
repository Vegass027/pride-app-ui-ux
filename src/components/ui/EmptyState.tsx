import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export function EmptyState({
  icon,
  title,
  note,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  note: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-lg border border-dashed border-edge px-6 py-10 text-center",
        className,
      )}
    >
      <span className="grid h-11 w-11 place-items-center rounded-full border border-edge text-ink-3">
        {icon}
      </span>
      <h3 className="mt-4 text-md font-semibold tracking-tight text-ink">{title}</h3>
      <p className="mt-1.5 max-w-[30ch] text-sm text-ink-3">{note}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-sm bg-edgesoft", className)}
      aria-hidden
    />
  );
}

/** Loading shape for the club list. Mirrors the real row geometry. */
export function ClubRowSkeleton() {
  return (
    <div className="rounded-lg border border-edge bg-leaf p-4">
      <div className="flex gap-3.5">
        <Skeleton className="h-11 w-11 rounded-md" />
        <div className="flex-1 space-y-2.5 pt-1">
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      </div>
      <div className="mt-4 h-px bg-edge" />
      <div className="mt-3.5 flex gap-6">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}
