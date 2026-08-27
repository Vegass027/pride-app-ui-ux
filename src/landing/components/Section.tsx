import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../lib/cn";
import { EASE_ENTER } from "../../lib/motion";

/**
 * Section shell.
 *
 * Every section is a band on one continuous sheet: a hairline on top, vertical
 * hairlines on the sheet edge from `lg` up. Same device the app column uses at
 * 480px, scaled to a page, so the landing and the product read as one object.
 */
export function Section({
  id,
  children,
  className,
  innerClassName,
  tone = "canvas",
  pad = true,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  tone?: "canvas" | "leaf" | "ink";
  pad?: boolean;
}) {
  return (
    <section
      id={id}
      className={cn(
        "border-t border-edge",
        tone === "canvas" && "bg-canvas",
        tone === "leaf" && "bg-leaf",
        tone === "ink" && "bg-ink",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto w-full max-w-page border-edge lg:border-x",
          pad && "px-5 py-16 md:px-10 md:py-24",
          innerClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}

/**
 * Section heading. No kicker, no eyebrow, no section number: the same rule the
 * app follows, for the same reason. The heading is the entry point and the lead
 * is allowed exactly one idea.
 */
export function SectionHead({
  title,
  lead,
  className,
  align = "left",
}: {
  title: ReactNode;
  lead?: ReactNode;
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <header
      className={cn(
        align === "center" && "mx-auto text-center",
        "max-w-[44ch]",
        className,
      )}
    >
      <h2 className="text-3xl font-semibold tracking-tightest text-ink md:text-4xl">{title}</h2>
      {lead && <p className="mt-4 text-md leading-relaxed text-ink-2">{lead}</p>}
    </header>
  );
}

/**
 * Scroll entrance. One job: sequence. Content arrives in reading order as it
 * enters, once, and collapses to static under reduced motion.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay, ease: EASE_ENTER }}
    >
      {children}
    </motion.div>
  );
}
