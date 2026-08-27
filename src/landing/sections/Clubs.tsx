import { CheckCircle, Plus } from "@phosphor-icons/react";
import { cn } from "../../lib/cn";
import { count, money, timeOfDay } from "../../lib/format";
import { haptic } from "../../lib/telegram";
import { CATEGORY_LABEL, CLUBS, PROOF_SHORT, STAT_LABEL, splitFine } from "../../data/mock";
import { ClubGlyph } from "../../components/ClubGlyph";
import { Mark } from "../../components/ui/Glyph";
import { Field } from "../../components/ui/Tag";
import { Section, SectionHead, Reveal } from "../components/Section";

/**
 * The catalogue, doubling as the basket.
 *
 * Pricing is position based, so the choice of clubs is what sets the price. That
 * makes the catalogue the right place to select rather than a place to browse, and
 * the section below reads the same basket. The grid stays uniform on purpose: six
 * clubs are here to be compared, and comparison needs identical columns.
 */
export function Clubs({
  basket,
  onToggle,
}: {
  basket: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <Section id="clubs">
      <Reveal>
        <SectionHead
          title="Шесть клубов, разные правила"
          lead="Окно, доказательство, штраф и доля поймавшему настраиваются отдельно в каждом клубе. Соберите набор, цена посчитается ниже."
        />
      </Reveal>

      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {CLUBS.map((club, i) => {
          const picked = basket.includes(club.id);
          const split = splitFine(club.fine, club.catcherShare);
          const seatsLeft = club.capacity - club.members;

          return (
            <Reveal key={club.id} delay={Math.min(i, 3) * 0.05} className="min-w-0">
              <div
                className={cn(
                  "flex h-full flex-col rounded-lg border bg-leaf p-4 transition-colors duration-200 ease-enter",
                  picked ? "border-moss" : "border-edge",
                )}
              >
                <div className="flex items-start gap-3.5">
                  <ClubGlyph icon={club.icon} size="md" active={picked} />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-md font-semibold tracking-tight text-ink">
                      {club.name}
                    </h3>
                    <p className="mt-1 truncate text-sm text-ink-3">{club.motto}</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3.5 border-t border-edge pt-3.5">
                  <Field
                    label="окно"
                    value={`${timeOfDay(club.windowStart)}-${timeOfDay(club.windowEnd)}`}
                    tone="muted"
                  />
                  <Field label="штраф" value={money(club.fine)} tone="flare" />
                  <Field
                    label="поймавшему"
                    value={money(split.toCatcher)}
                    tone={split.toCatcher > 0 ? "moss" : "muted"}
                  />
                  <Field label="депозит" value={money(club.depositMin)} />
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-edge pt-3.5">
                  <span className="flex items-center gap-1.5">
                    {club.proofs.map((proof) => (
                      <Mark key={proof} name={proof} size={14} tone="ink3" />
                    ))}
                    <span className="field-label truncate">
                      {club.proofs.map((proof) => PROOF_SHORT[proof]).join(" · ")}
                    </span>
                  </span>
                  <span className="field-label shrink-0">
                    {CATEGORY_LABEL[club.category]}
                    {club.stat ? `, ${STAT_LABEL[club.stat].toLowerCase()}` : ", без персонажа"}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 pt-1">
                  <span className="num text-sm text-ink-3">
                    {count(seatsLeft)} из {count(club.capacity)} мест свободно
                  </span>
                  <button
                    type="button"
                    aria-pressed={picked}
                    onClick={() => {
                      haptic.tap();
                      onToggle(club.id);
                    }}
                    className={cn(
                      "press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border px-3 text-sm font-medium tracking-tight",
                      "transition-colors duration-200 ease-enter",
                      picked
                        ? "border-moss/40 bg-moss-wash text-moss"
                        : "border-edge bg-leaf2 text-ink-2 hover:border-ink-3 hover:text-ink",
                    )}
                  >
                    {picked ? <CheckCircle size={15} /> : <Plus size={15} />}
                    {picked ? "В наборе" : "Выбрать"}
                  </button>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
