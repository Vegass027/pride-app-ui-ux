import { cn } from "../lib/cn";
import { Mark, type MarkKey } from "./ui/Glyph";
import { Button } from "./ui/Button";

export type Block = {
  key: string;
  mark: MarkKey;
  /** what is wrong, in the product's own words */
  title: string;
  /** the single value that proves it */
  value: string;
  /** the recovery, as a control label */
  action?: { label: string; onPress: () => void };
  /** a stall rather than a block: shown, but does not stop the check-in */
  soft?: boolean;
};

/**
 * Every active block at once.
 *
 * Subscription, deposit and character freeze are independent, and a returning
 * participant can hit all three on the same morning. Surfacing them one at a time
 * makes the person fix, retry, fail and fix again, so they are listed together in
 * the order the bot applies them, with the hard blocks first and the stall last.
 */
export function BlockChecklist({
  blocks,
  className,
}: {
  blocks: Block[];
  className?: string;
}) {
  if (blocks.length === 0) return null;

  const hard = blocks.filter((b) => !b.soft).length;

  return (
    <section
      className={cn(
        "rounded-lg border bg-leaf",
        hard > 0 ? "border-flare/30" : "border-edge",
        className,
      )}
    >
      <header className="flex items-center gap-2.5 border-b border-edge px-4 py-3">
        <Mark name={hard > 0 ? "locked" : "frozen"} size={16} tone={hard > 0 ? "flare" : "ink3"} />
        <h2 className="min-w-0 flex-1 text-md font-semibold tracking-tight text-ink">
          {hard > 0 ? "Чек-ин не примут" : "Характеристика встала"}
        </h2>
        <span className="num field-label">{hard > 0 ? hard : blocks.length}</span>
      </header>

      <ol className="divide-y divide-edge">
        {blocks.map((block) => (
          <li key={block.key} className="flex items-center gap-3 px-4 py-3">
            <Mark
              name={block.mark}
              size={15}
              tone={block.soft ? "ink3" : "flare"}
            />
            <div className="min-w-0 flex-1">
              <div
                className={cn(
                  "truncate text-base font-medium tracking-tight",
                  block.soft ? "text-ink-2" : "text-ink",
                )}
              >
                {block.title}
              </div>
              <div className="num mt-0.5 truncate text-sm text-ink-3">{block.value}</div>
            </div>
            {block.action && (
              <Button size="sm" variant="quiet" onClick={block.action.onPress}>
                {block.action.label}
              </Button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
