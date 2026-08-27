import { money, timeOfDay } from "../../lib/format";
import { CLUBS } from "../../data/mock";
import { cn } from "../../lib/cn";
import { Mark, type MarkKey } from "../../components/ui/Glyph";
import { Section, SectionHead, Reveal } from "../components/Section";

type Step = {
  mark: MarkKey;
  title: string;
  body: string;
  value: string;
  label: string;
  tone: "ink" | "moss" | "flare";
};

/**
 * The loop, as four events on one rail.
 *
 * Each column is a mark, a verb, one clause and the number that event costs, so
 * the mechanic can be read without reading paragraphs. The order is the order the
 * bot applies, which is also the order money can move.
 */
export function Mechanic() {
  const club = CLUBS[0];

  const steps: Step[] = [
    {
      mark: "subscription",
      title: "Вступаете",
      body: "Подписка открывает доступ, депозит покрывает будущие штрафы. Это два разных платежа.",
      value: money(1000),
      label: "в месяц",
      tone: "ink",
    },
    {
      mark: "video",
      title: "Подтверждаете",
      body: "Кружок, фото или отчёт в тему чата клуба. Бот проверяет чат, тип файла и время сам.",
      value: `${timeOfDay(club.windowStart)}-${timeOfDay(club.windowEnd)}`,
      label: "окно чек-ина",
      tone: "moss",
    },
    {
      mark: "missed",
      title: "Пропускаете",
      body: "Автоматического списания нет. Пропуск попадает в запись, но пока ничего не стоит.",
      value: money(0),
      label: "списано",
      tone: "ink",
    },
    {
      mark: "catch",
      title: "Вас ловят",
      body: "Участник подтверждает пропуск в окне ловли. Только теперь деньги уходят с депозита.",
      value: `-${money(club.fine)}`,
      label: "с депозита",
      tone: "flare",
    },
  ];

  return (
    <Section id="mechanic">
      <Reveal>
        <SectionHead
          title="Четыре события, дальше только повтор"
          lead="Ни одного шага, который можно закрыть словами. Каждое событие оставляет след в записи клуба."
        />
      </Reveal>

      <div className="mt-12 grid divide-y divide-edge lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        {steps.map((step, i) => (
          <Reveal
            key={step.title}
            delay={i * 0.06}
            className="py-7 lg:px-6 lg:py-0 lg:first:pl-0 lg:last:pr-0"
          >
            <div className="h-full">
              <Mark
                name={step.mark}
                size={20}
                tone={step.tone === "flare" ? "flare" : step.tone === "moss" ? "moss" : "ink"}
              />
              <h3 className="mt-4 text-lg font-semibold tracking-tighter text-ink">{step.title}</h3>
              <p className="mt-2.5 text-base leading-relaxed text-ink-2">{step.body}</p>
              <div className="mt-5 border-t border-edge pt-3.5">
                <div
                  className={cn(
                    "num text-xl font-medium",
                    step.tone === "flare" && "text-flare",
                    step.tone === "moss" && "text-moss",
                    step.tone === "ink" && "text-ink",
                  )}
                >
                  {step.value}
                </div>
                <div className="field-label mt-1.5">{step.label}</div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
