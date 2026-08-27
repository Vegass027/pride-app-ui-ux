import { useEffect, useState } from "react";
import { cn } from "../../lib/cn";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
const SPACES = [" ", "\u00A0", "\u2009"];

/**
 * Digit-column roll. Motivated: money and streak values change as a result of a
 * user action, and the roll is the feedback that the number actually moved.
 * Not for the countdown, which is an instrument readout and must not lag.
 */
export function NumberRoll({
  value,
  className,
}: {
  /** already formatted string, e.g. "47 300 ₽" */
  value: string;
  className?: string;
}) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setArmed(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <span className={cn("num inline-flex items-baseline", className)}>
      <span className="sr-only">{value}</span>
      {value.split("").map((char, i) => {
        if (SPACES.includes(char)) {
          return <span key={`s-${i}`} aria-hidden className="inline-block w-[0.28em]" />;
        }
        const digit = DIGITS.indexOf(char);
        if (digit < 0) {
          return (
            <span key={`c-${i}`} aria-hidden>
              {char}
            </span>
          );
        }
        return (
          <span
            key={`d-${i}`}
            aria-hidden
            className="relative inline-block h-[1em] overflow-hidden align-baseline"
          >
            <span
              className="flex flex-col transition-transform duration-[520ms] ease-enter"
              style={{ transform: `translateY(-${(armed ? digit : 0) * 10}%)` }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1em] leading-[1em]">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
