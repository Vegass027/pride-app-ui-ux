import { motion, useReducedMotion } from "motion/react";
import { cn } from "../lib/cn";
import { count } from "../lib/format";
import type { DayState } from "../data/mock";
import { Mark } from "./ui/Glyph";

const CELL: Record<DayState, string> = {
  done: "bg-moss",
  // A miss nobody reported cost nothing, so it is not drawn as a loss. It still
  // has to separate cleanly from what is still ahead, hence a mid grey rather
  // than the hairline tone.
  missed: "bg-ink-3/45",
  fined: "bg-flare",
  today: "bg-leaf2 ring-[1.5px] ring-inset ring-ink",
  future: "bg-edgesoft",
};

const LEGEND: Array<{ state: DayState; label: string }> = [
  { state: "done", label: "закрыт" },
  { state: "missed", label: "пропуск даром" },
  { state: "fined", label: "поймали" },
  { state: "today", label: "сегодня" },
];

/**
 * The season as a ledger tape. This is the record itself, not an illustration
 * of it, and the one place in the app that earns an authored entrance.
 *
 * It distinguishes two kinds of miss, which is the product's core asymmetry: a
 * day nobody reported is grey and free, a day that was reported is vermilion and
 * paid for.
 */
export function SeasonLedger({
  days,
  className,
}: {
  days: DayState[];
  className?: string;
}) {
  const reduce = useReducedMotion();
  const done = days.filter((d) => d === "done").length;
  const missed = days.filter((d) => d === "missed").length;
  const fined = days.filter((d) => d === "fined").length;

  return (
    <div className={className}>
      <motion.ol
        className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px]"
        initial={reduce ? undefined : "hidden"}
        whileInView={reduce ? undefined : "shown"}
        viewport={{ once: true, amount: 0.25 }}
        variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.004 } } }}
      >
        {days.map((state, i) => (
          <motion.li
            key={i}
            variants={{
              hidden: { opacity: 0, scale: 0.55 },
              shown: {
                opacity: 1,
                scale: 1,
                transition: { duration: 0.34, ease: [0.16, 1, 0.3, 1] },
              },
            }}
            className={cn("aspect-square rounded-[2px]", CELL[state])}
            title={`День ${i + 1}`}
          />
        ))}
      </motion.ol>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        {LEGEND.map((item) => (
          <span key={item.state} className="flex items-center gap-1.5 text-sm text-ink-3">
            <span className={cn("h-2.5 w-2.5 rounded-[2px]", CELL[item.state])} />
            {item.label}
          </span>
        ))}
      </div>

      <dl className="mt-4 grid grid-cols-3 border-t border-edge pt-3.5">
        <div>
          <dd className="flex items-center gap-1.5">
            <Mark name="done" size={13} tone="moss" />
            <span className="num text-lg font-medium text-moss">{count(done)}</span>
          </dd>
          <dt className="field-label mt-1.5">закрыто</dt>
        </div>
        <div className="border-l border-edge pl-3">
          <dd className="flex items-center gap-1.5">
            <Mark name="missed" size={13} tone="ink3" />
            <span className="num text-lg font-medium text-ink-2">{count(missed)}</span>
          </dd>
          <dt className="field-label mt-1.5">даром</dt>
        </div>
        <div className="border-l border-edge pl-3">
          <dd className="flex items-center gap-1.5">
            <Mark name="fine" size={13} tone="flare" />
            <span className="num text-lg font-medium text-flare">{count(fined)}</span>
          </dd>
          <dt className="field-label mt-1.5">поймали</dt>
        </div>
      </dl>
    </div>
  );
}
