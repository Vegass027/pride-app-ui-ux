import { FINED_DAYS, MISSED_DAYS, YOU, buildSeasonLedger, CLUBS } from "../../data/mock";
import { count, money, plural } from "../../lib/format";
import { SeasonLedger } from "../../components/SeasonLedger";
import { Panel, PanelHead } from "../../components/ui/Surface";
import { DataList, DataRow } from "../../components/ui/Data";
import { Section, SectionHead, Reveal } from "../components/Section";

/**
 * The record.
 *
 * The ledger tape is the product's memory, and it carries the asymmetry the
 * previous section set up: a grey cell is a miss nobody reported, a vermilion
 * cell is one that was. Showing it here turns the mechanic into a consequence you
 * can look at.
 */
export function Record() {
  const club = CLUBS[0];
  const days = buildSeasonLedger(club.seasonDay, club.seasonLength, MISSED_DAYS, FINED_DAYS);
  const left = club.seasonLength - club.seasonDay;

  return (
    <Section>
      <Reveal>
        <SectionHead
          title="Сезон видно целиком"
          lead="Сто дней в одной записи. Закрытый день, бесплатный пропуск и пропуск, за который заплатили, различаются сразу."
        />
      </Reveal>

      <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
        <Reveal delay={0.06} className="min-w-0">
          <Panel className="h-full">
            <PanelHead
              title="Запись сезона"
              value={`${count(club.seasonDay)}/${count(club.seasonLength)}`}
            />
            <SeasonLedger className="mt-5" days={days} />
          </Panel>
        </Reveal>

        <Reveal delay={0.12} className="min-w-0">
          <div className="flex h-full flex-col justify-between gap-8">
            <p className="max-w-read text-md leading-relaxed text-ink-2">
              Пропуск, которого никто не заметил, остаётся серым. Он ничего не стоил, но он виден
              всему клубу, и это работает не хуже штрафа.
            </p>

            <DataList framed>
              <DataRow mark="streak" label="Текущий стрик" value={count(YOU.streak)} strong />
              <DataRow mark="catch" label="Поимок за сезон" value={count(YOU.catches)} strong />
              <DataRow mark="pool" label="Фонд клуба" value={money(club.prizePool)} strong />
              <DataRow
                mark="season"
                label="До обнуления рейтинга"
                value={plural(left, "день", "дня", "дней")}
                strong
              />
            </DataList>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
