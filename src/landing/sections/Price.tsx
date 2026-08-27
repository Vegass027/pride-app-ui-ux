import { ArrowUpRight } from "@phosphor-icons/react";
import { count, money, plural } from "../../lib/format";
import { openChat } from "../../lib/telegram";
import { CLUBS, DEPOSIT_FEE, PRICING_RULES, priceForPosition } from "../../data/mock";
import { Panel, PanelHead } from "../../components/ui/Surface";
import { DataList, DataRow } from "../../components/ui/Data";
import { TickMeter } from "../../components/ui/Meter";
import { NumberRoll } from "../../components/ui/NumberRoll";
import { EmptyState } from "../../components/ui/EmptyState";
import { Button } from "../../components/ui/Button";
import { Mark } from "../../components/ui/Glyph";
import { Section, SectionHead, Reveal } from "../components/Section";
import { CTA_LABEL, TG_MINIAPP } from "../lib/config";

/** Ten days of total failure is the yardstick the tick meter counts against. */
const COVERAGE_SCALE = 10;

/**
 * The bill, computed from the basket.
 *
 * Subscription is position based and the deposit follows the fines, so the only
 * honest way to show price is to let the visitor assemble the thing they are
 * buying. Both numbers are named separately because they are legally different
 * payments with different terms.
 */
export function Price({ basket }: { basket: string[] }) {
  const picked = basket
    .map((id) => CLUBS.find((club) => club.id === id))
    .filter((club): club is (typeof CLUBS)[number] => Boolean(club));

  const monthly = picked.reduce((sum, _, i) => sum + priceForPosition(i + 1), 0);
  const deposit = picked.reduce((sum, club) => sum + club.depositMin, 0);
  const dailyRisk = picked.reduce((sum, club) => sum + club.fine, 0);
  const coverage = dailyRisk > 0 ? Math.floor(deposit / dailyRisk) : 0;

  return (
    <Section tone="leaf">
      <Reveal>
        <SectionHead
          title="Сколько это стоит"
          lead="Подписка открывает доступ к клубам, депозит покрывает будущие штрафы. Разные платежи, разные условия возврата."
        />
      </Reveal>

      {picked.length === 0 ? (
        <Reveal delay={0.06} className="mt-10">
          <EmptyState
            icon={<Mark name="deposit" size={20} tone="current" />}
            title="Набор пуст"
            note="Выберите клуб в каталоге выше, и расчёт появится здесь."
            action={
              <a
                href="#clubs"
                className="press inline-flex h-11 items-center rounded-md border border-edge bg-leaf2 px-4 text-base font-medium tracking-tight text-ink no-underline transition-colors hover:border-ink-3"
              >
                К каталогу клубов
              </a>
            }
          />
        </Reveal>
      ) : (
        <>
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <Reveal delay={0.06} className="min-w-0">
              <Panel className="h-full">
                <PanelHead
                  title="Подписка"
                  value={plural(picked.length, "клуб", "клуба", "клубов")}
                />
                <NumberRoll
                  value={money(monthly)}
                  className="mt-4 block text-4xl font-medium text-ink"
                />
                <div className="field-label mt-2">в месяц</div>

                <DataList className="mt-5">
                  {picked.map((club, i) => (
                    <DataRow
                      key={club.id}
                      mark="subscription"
                      label={club.name}
                      value={money(priceForPosition(i + 1))}
                      strong
                    />
                  ))}
                </DataList>

                <p className="mt-4 border-t border-edge pt-4 text-base leading-relaxed text-ink-2">
                  Первые {count(PRICING_RULES.length - 1)} клуба по {money(PRICING_RULES[0])},
                  каждый следующий по {money(PRICING_RULES[PRICING_RULES.length - 1])}. Цены живут в
                  настройках, а не в коде приложения.
                </p>
              </Panel>
            </Reveal>

            <Reveal delay={0.12} className="min-w-0">
              <Panel className="h-full">
                <PanelHead
                  title="Депозит"
                  action={<span className="field-label shrink-0">один на все клубы</span>}
                />
                <NumberRoll
                  value={money(deposit)}
                  className="mt-4 block text-4xl font-medium text-ink"
                />
                <div className="field-label mt-2">при входе</div>

                <div className="mt-6 border-t border-edge pt-4">
                  <TickMeter total={COVERAGE_SCALE} filled={Math.min(coverage, COVERAGE_SCALE)} />
                  <p className="mt-3 flex items-center gap-1.5 text-base text-ink-2">
                    <Mark name="deposit" size={14} tone="moss" />
                    хватит на {plural(coverage, "день", "дня", "дней")} полного провала
                  </p>
                </div>

                <DataList className="mt-5">
                  <DataRow
                    mark="fine"
                    label="Максимум за один день"
                    value={money(dailyRisk)}
                    note="если пропущены все клубы и всех подтвердили"
                    tone="flare"
                    strong
                  />
                  <DataRow
                    mark="withdraw"
                    label="Вывод остатка"
                    value={`-${Math.round(DEPOSIT_FEE * 100)}%`}
                    note="техкомиссия платёжного провайдера"
                    tone="muted"
                    strong
                  />
                </DataList>
              </Panel>
            </Reveal>
          </div>

          <Reveal delay={0.16} className="mt-6">
            <div className="flex flex-col gap-4 rounded-lg border border-edge bg-leaf2 p-5 md:flex-row md:items-center md:justify-between md:gap-6">
              <p className="max-w-[52ch] text-base leading-relaxed text-ink-2">
                Депозит не тратится сам. Первое списание возможно только после того, как ваш
                пропуск подтвердит другой участник.
              </p>
              <Button
                variant="primary"
                size="lg"
                className="shrink-0"
                trailing={<ArrowUpRight size={17} />}
                onClick={() => openChat(TG_MINIAPP)}
              >
                {CTA_LABEL}
              </Button>
            </div>
          </Reveal>
        </>
      )}
    </Section>
  );
}
