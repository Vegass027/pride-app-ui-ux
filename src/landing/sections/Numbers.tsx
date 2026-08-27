import { CLUBS } from "../../data/mock";
import { count, money, plural } from "../../lib/format";
import { Mark, type MarkKey } from "../../components/ui/Glyph";
import { Section, Reveal } from "../components/Section";

/**
 * The scale strip, directly under the hero.
 *
 * Hairline columns instead of cards, values in mono, every figure computed from
 * the same dataset the mockup runs on rather than typed in by hand. Each mark
 * keeps the single meaning it has everywhere else in the system, so the club count
 * lives in the caption instead of borrowing somebody else's mark.
 */
export function Numbers() {
  const members = CLUBS.reduce((sum, club) => sum + club.members, 0);
  const pools = CLUBS.reduce((sum, club) => sum + club.prizePool, 0);
  const minFine = Math.min(...CLUBS.map((club) => club.fine));
  const season = CLUBS[0];

  const items: Array<{ mark: MarkKey; value: string; label: string }> = [
    { mark: "members", value: count(members), label: "участников" },
    { mark: "pool", value: money(pools), label: "в призовых фондах" },
    { mark: "fine", value: money(minFine), label: "штраф начинается с" },
    {
      mark: "season",
      value: `${count(season.seasonDay)}/${count(season.seasonLength)}`,
      label: "день сезона",
    },
  ];

  return (
    <Section pad={false} innerClassName="px-5 py-9 md:px-10 md:py-11">
      <Reveal>
        <dl className="grid grid-cols-2 gap-y-7 md:grid-cols-4">
          {items.map((item, i) => (
            <div
              key={item.label}
              className={i > 0 ? "md:border-l md:border-edge md:pl-6" : undefined}
            >
              <dd className="flex items-center gap-2">
                <Mark name={item.mark} size={15} tone="ink3" />
                <span className="num text-xl font-medium text-ink">{item.value}</span>
              </dd>
              <dt className="field-label mt-2">{item.label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-7 text-sm text-ink-3">
          {plural(CLUBS.length, "клуб", "клуба", "клубов")} демонстрационного сезона.
        </p>
      </Reveal>
    </Section>
  );
}
