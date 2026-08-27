import { Mark } from "../../components/ui/Glyph";
import { Section, SectionHead, Reveal } from "../components/Section";

const LINES = [
  "вам нужен режим без последствий и мягкие напоминания",
  "вы не готовы платить за внешнюю дисциплину",
  "вы ищете быстрый заработок на чужих штрафах",
  "вам не подходит, что пропуск видят живые люди",
];

/**
 * Disqualification.
 *
 * The product asks for money and for exposure, so it is cheaper for everyone to
 * say who should walk away here than to refund them in a month. Centred manifesto
 * shape, used once on the page.
 */
export function NotForYou() {
  return (
    <Section>
      <Reveal>
        <SectionHead
          className="mx-auto text-center"
          align="center"
          title="Не приходите, если"
        />
      </Reveal>

      <Reveal delay={0.06} className="mx-auto mt-10 max-w-[46ch]">
        <ul className="divide-y divide-edge border-y border-edge">
          {LINES.map((line) => (
            <li key={line} className="flex items-start gap-3 py-4">
              <span className="flex h-[1.5em] items-center">
                <Mark name="missed" size={15} tone="flare" />
              </span>
              <span className="text-md leading-relaxed text-ink-2">{line}</span>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal delay={0.12}>
        <p className="mx-auto mt-10 max-w-[36ch] text-center text-xl font-semibold leading-tight tracking-tighter text-ink">
          Если ни один пункт не ваш, остаётся выбрать клуб.
        </p>
      </Reveal>
    </Section>
  );
}
