import { ArrowUpRight } from "@phosphor-icons/react";
import { openChat } from "../../lib/telegram";
import { Button } from "../../components/ui/Button";
import { DataList, DataRow } from "../../components/ui/Data";
import { Section, Reveal } from "../components/Section";
import { CTA_LABEL, TG_MINIAPP } from "../lib/config";

/**
 * The closing band.
 *
 * One statement, one action, and the sequence that follows the tap, because the
 * last thing a person needs before paying is to know exactly what happens next.
 * The page keeps its theme here: the CTA carries the contrast, not an inverted
 * section.
 */
export function Close() {
  return (
    <Section tone="leaf">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:gap-16">
        <Reveal>
          <h2 className="max-w-[26ch] text-4xl font-semibold leading-[0.98] tracking-tightest text-ink md:text-5xl">
            Первый день начинается с одного подтверждения
          </h2>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-ink-2">
            Дальше работает механика: окно, запись, окно ловли. Вам остаётся только присылать
            доказательство.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Button
              variant="primary"
              size="lg"
              trailing={<ArrowUpRight size={17} />}
              onClick={() => openChat(TG_MINIAPP)}
            >
              {CTA_LABEL}
            </Button>
            <span className="text-sm text-ink-3">Откроется внутри Telegram</span>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="min-w-0">
          <DataList framed>
            <DataRow mark="rules" label="Правила клуба до оплаты" value="1" strong />
            <DataRow mark="subscription" label="Подписка и депозит" value="2" strong />
            <DataRow mark="chat" label="Бот добавит в тему чек-инов" value="3" strong />
            <DataRow mark="window" label="Окно откроется в тот же день" value="4" strong />
          </DataList>
        </Reveal>
      </div>
    </Section>
  );
}
