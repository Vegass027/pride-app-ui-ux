import { money } from "../../lib/format";
import { DataList, DataRow } from "../../components/ui/Data";
import { Section, SectionHead, Reveal } from "../components/Section";

/**
 * The recognition beat.
 *
 * Everything the visitor already tried is listed with the one number that
 * explains why it failed: nothing was at stake. The comparison is a hairline
 * list rather than a pricing table, because the point is the missing risk, not a
 * feature matrix.
 */
export function Tension() {
  return (
    <Section>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-16">
        <Reveal>
          <SectionHead
            title="Обещание без цены ничего не стоит"
            lead="Трекер прощает любой пропуск: он не спишет денег и никому не расскажет. Через две недели приложение удалено, а привычки нет."
          />
        </Reveal>

        <Reveal delay={0.06} className="min-w-0">
          <DataList>
            <DataRow
              mark="waiting"
              label="Бесплатный трекер"
              value={money(0)}
              note="пропуск видит только он сам"
              tone="muted"
              strong
            />
            <DataRow
              mark="missed"
              label="Обещание себе"
              value="0"
              note="ни одного свидетеля"
              tone="muted"
              strong
            />
            <DataRow
              mark="subscription"
              label="Личный тренер"
              value={`от ${money(5000)}`}
              note="дорого и всё равно без записи"
              tone="muted"
              strong
            />
            <DataRow
              mark="deposit"
              label="Клуб с депозитом"
              value={money(250)}
              note="столько стоит один подтверждённый пропуск"
              tone="flare"
              strong
            />
          </DataList>

          <p className="mt-6 max-w-read text-md leading-relaxed text-ink-2">
            Дисциплина появляется там, где у слова есть цена и есть люди, которые её видят.
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
