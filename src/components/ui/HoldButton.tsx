import { useCallback, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, type AnimationPlaybackControls } from "motion/react";
import { cn } from "../../lib/cn";
import { haptic } from "../../lib/telegram";

/**
 * Press and hold to confirm. Used for the one action in the product that costs
 * another human real money, so a stray tap must not be able to fire it.
 * The fill is the button surface itself, not a decorative track.
 */
export function HoldButton({
  children,
  hint,
  holdMs = 750,
  onConfirm,
  tone = "danger",
  disabled,
  className,
}: {
  children: ReactNode;
  hint?: string;
  holdMs?: number;
  onConfirm: () => void;
  tone?: "danger" | "primary";
  disabled?: boolean;
  className?: string;
}) {
  const progress = useMotionValue(0);
  const playback = useRef<AnimationPlaybackControls | null>(null);
  const [holding, setHolding] = useState(false);

  const stop = useCallback(() => {
    playback.current?.stop();
    playback.current = null;
    setHolding(false);
    animate(progress, 0, { duration: 0.22, ease: [0.4, 0, 1, 1] });
  }, [progress]);

  const start = useCallback(() => {
    if (disabled || playback.current) return;
    setHolding(true);
    haptic.tap("soft");
    playback.current = animate(progress, 1, {
      duration: holdMs / 1000,
      ease: "linear",
      onComplete: () => {
        playback.current = null;
        setHolding(false);
        progress.set(0);
        onConfirm();
      },
    });
  }, [disabled, holdMs, onConfirm, progress]);

  return (
    <div className={cn("select-none", className)}>
      <button
        type="button"
        disabled={disabled}
        onPointerDown={start}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            start();
          }
        }}
        onKeyUp={stop}
        className={cn(
          "relative w-full overflow-hidden rounded-md text-md font-medium tracking-tight",
          "h-[52px] transition-transform duration-150 ease-enter",
          "border disabled:pointer-events-none disabled:opacity-40",
          tone === "danger" ? "border-flare/40 text-flare" : "border-moss/40 text-moss",
          holding && "scale-[0.99]",
        )}
      >
        <motion.span
          aria-hidden
          style={{ scaleX: progress }}
          className={cn(
            "absolute inset-0 origin-left",
            tone === "danger" ? "bg-flare-wash" : "bg-moss-wash",
          )}
        />
        <span className="relative grid h-full place-items-center px-4">{children}</span>
      </button>
      {hint && <p className="mt-2 text-center text-sm text-ink-3">{hint}</p>}
    </div>
  );
}
