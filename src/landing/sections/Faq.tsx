import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Minus, Plus } from "@phosphor-icons/react";
import { EASE_ENTER, EASE_EXIT } from "../../lib/motion";
import { Section, SectionHead, Reveal } from "../components/Section";

const ITEMS: Array<{ q: string; a: string }> = [
  {
    q: "Это не казино?",
    a: "Ставок между участниками нет. Подписка это оплата доступа, депозит это обеспечительный взнос участника программы, а призовой фонд распределяется по итогам сезона как поощрение за результат.",
  },
  {
    q: "Что если я пропущу, а никто не заметит?",
    a: "Ничего не спишется. Пропуск останется в записи сезона серой отметкой и обнулит стрик, но денег не стоит.",
  },
  {
    q: "Можно договориться и ловить друг друга?",
    a: "Пара с подозрительной симметрией помечается. Деньги двигаются как обычно, потому что сговор в этой модели убыточен для обоих, но такие поимки не попадают в рейтинг охотников, и их количество показано прямо на доске.",
  },
  {
    q: "Что если на депозите не хватает денег?",
    a: "Чек-ин блокируется до пополнения. Штраф списывается в пределах остатка, а недостача видна обеим сторонам ещё до подтверждения поимки.",
  },
  {
    q: "Можно забрать деньги?",
    a: "Остаток депозита возвращается за вычетом 5% техкомиссии. Подписка за текущий месяц не возвращается, потому что доступ уже был предоставлен.",
  },
  {
    q: "Кто видит мои пропуски?",
    a: "Участники тех клубов, в которых вы состоите. За пределами клуба записи не публикуются.",
  },
];

/**
 * The objections, answered before they are asked.
 *
 * An accordion rather than a list of paragraphs: six answers written out would be
 * a wall, and the visitor only has two or three of these questions. Rows stay on
 * one hairline rhythm, and the open row is the only one that spends vertical space.
 */
export function Faq() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Section id="faq">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-16">
        <Reveal>
          <SectionHead
            title="Что мы не прячем"
            lead="Деньги, возвраты и антифрод описаны здесь, а не в приложении на третьем экране."
          />
        </Reveal>

        <Reveal delay={0.06} className="min-w-0">
          <ul className="divide-y divide-edge border-y border-edge">
            {ITEMS.map((item, i) => {
              const expanded = open === i;
              return (
                <li key={item.q}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`faq-panel-${i}`}
                    onClick={() => setOpen(expanded ? null : i)}
                    className="flex w-full items-center gap-4 py-5 text-left"
                  >
                    <span className="min-w-0 flex-1 text-md font-medium tracking-tight text-ink">
                      {item.q}
                    </span>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-edge text-ink-3">
                      {expanded ? <Minus size={13} /> : <Plus size={13} />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div
                        id={`faq-panel-${i}`}
                        key="panel"
                        initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                        exit={
                          reduce
                            ? { opacity: 0 }
                            : {
                                height: 0,
                                opacity: 0,
                                /* Content leaves faster than it arrives. */
                                transition: { duration: 0.18, ease: EASE_EXIT },
                              }
                        }
                        transition={{ duration: reduce ? 0.001 : 0.28, ease: EASE_ENTER }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-read pb-5 text-base leading-relaxed text-ink-2">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
