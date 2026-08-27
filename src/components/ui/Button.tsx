import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { haptic } from "../../lib/telegram";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "quiet";
type Size = "sm" | "md" | "lg";

const VARIANT: Record<Variant, string> = {
  primary: "bg-moss text-onaccent hover:bg-moss-2",
  secondary: "border border-edge bg-leaf2 text-ink hover:border-ink-3",
  ghost: "text-ink-2 hover:text-ink",
  danger: "bg-flare text-onaccent hover:opacity-90",
  quiet: "border border-edge bg-transparent text-ink-2 hover:text-ink hover:border-ink-3",
};

const SIZE: Record<Size, string> = {
  sm: "h-9 px-3 text-sm rounded-md gap-1.5",
  md: "h-11 px-4 text-base rounded-md gap-2",
  lg: "h-[52px] px-5 text-md rounded-md gap-2.5",
};

export function Button({
  children,
  variant = "secondary",
  size = "md",
  block,
  icon,
  trailing,
  className,
  onClick,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  icon?: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        haptic.tap();
        onClick?.(e);
      }}
      className={cn(
        "press inline-flex select-none items-center justify-center whitespace-nowrap font-medium tracking-tight",
        "transition-[background-color,border-color,color,opacity] duration-200 ease-enter",
        "disabled:pointer-events-none disabled:opacity-40",
        VARIANT[variant],
        SIZE[size],
        block && "w-full",
        className,
      )}
      {...rest}
    >
      {icon}
      <span className="truncate">{children}</span>
      {trailing}
    </button>
  );
}

/** Compact icon-only control for headers and rows. */
export function IconButton({
  children,
  label,
  className,
  onClick,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        haptic.tap();
        onClick?.(e);
      }}
      className={cn(
        "press grid h-10 w-10 shrink-0 place-items-center rounded-md border border-edge bg-leaf2 text-ink-2",
        "transition-colors duration-200 ease-enter hover:border-ink-3 hover:text-ink",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Text link that behaves like a control. Used for "see all" affordances. */
export function LinkAction({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        haptic.tap();
        onClick?.();
      }}
      className="shrink-0 text-sm font-medium text-ink-3 underline decoration-edge decoration-1 underline-offset-4 transition-colors duration-200 hover:text-ink hover:decoration-ink-3"
    >
      {children}
    </button>
  );
}
