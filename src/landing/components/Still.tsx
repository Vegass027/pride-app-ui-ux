import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../../lib/cn";

/**
 * A still frame of live product UI.
 *
 * Interface previews on this page are built from the Mini App's real components,
 * which means they contain real buttons. A picture must not be operable or
 * reachable by keyboard, so the wrapper is inert as well as hidden: `aria-hidden`
 * alone would leave focusable controls inside a hidden subtree, which is an
 * accessibility bug rather than a decoration.
 */
export function Still({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    /* Set imperatively: React 18 has no typed `inert` prop. */
    ref.current?.setAttribute("inert", "");
  }, []);

  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none select-none", className)}>
      {children}
    </div>
  );
}
