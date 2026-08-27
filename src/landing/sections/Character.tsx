import {
  CLUBS,
  POINTS_PER_CHECKIN,
  POINTS_PER_FINE,
  STAT_LABEL,
  STAT_ORDER,
  USER_STATS,
} from "../../data/mock";
import { count } from "../../lib/format";
import { StatScale } from "../../components/StatScale";
import { StatusStamp, StatusLadder } from "../../components/StatusStamp";
import { DataList, DataRow } from "../../components/ui/Data";
import { Mark } from "../../components/ui/Glyph";
import { Section, SectionHead, Reveal } from "../components/Section";

/**
 * The second axis.
 *
 * Money and character must not borrow each other's signals, so this section uses
 * the app's progress components as they are: counted tick scales in ink, a struck
 * seal for the status, no accent colour anywhere. The frozen row is kept on
 * purpose, because a stalled stat is part of the honest picture.
 */
export function Character() {
  const total = USER_STATS.reduce((sum, stat) => sum + stat.value, 0);
  const strongest = Math.max(...USER_STATS.map((stat) => stat.value));
  const opened = new Set(USER_STATS.map((stat) => stat.stat));
  const untouched = STAT_ORDER.filter((stat) => !opened.has(stat));

  return (
    <Section tone="leaf">
      <Reveal>
        <SectionHead
          title="Вторая ось: персонаж"
          lead="Подтверждённый день растит характеристику, оплаченный пропуск её снижает. Очки не обмениваются на деньги и живут отдельно от депозита."
        />
      </Reveal>

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-14">
        <Reveal delay={0.06} className="min-w-0">
          <StatusStamp total={total} />
          <StatusLadder className="mt-8" total={total} />
        </Reveal>

        <Reveal delay={0.12} className="min-w-0">
          <div className="space-y-2.5">
            {USER_STATS.map((stat) => (
              <StatScale key={stat.stat} entry={stat} clubs={CLUBS} scaleTo={strongest} />
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {untouched.map((stat) => (
              <span
                key={stat}
                className="inline-flex h-7 items-center gap-1.5 rounded-full border border-dashed border-edge px-2.5 text-sm text-ink-3"
              >
                <Mark name={stat} size={13} tone="ink3" />
                {STAT_LABEL[stat]}
              </span>
            ))}
          </div>

          <DataList className="mt-8">
            <DataRow
              mark="done"
              label="Подтверждённый день"
              value={`+${count(POINTS_PER_CHECKIN)}`}
              tone="moss"
              strong
            />
            <DataRow
              mark="fine"
              label="Оплаченный пропуск"
              value={`-${count(POINTS_PER_FINE)}`}
              tone="flare"
              strong
            />
            <DataRow
              mark="frozen"
              label="30 дней без чек-ина"
              value="заморозка"
              note="значение сохраняется, рост останавливается"
              tone="muted"
              strong
            />
          </DataList>

          <p className="mt-6 max-w-read text-base leading-relaxed text-ink-2">
            Характеристика общая: два клуба, которые кормят одну и ту же, складываются в одну
            строку. Клуб без привязки персонажа не кормит, и приложение говорит об этом прямо.
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
