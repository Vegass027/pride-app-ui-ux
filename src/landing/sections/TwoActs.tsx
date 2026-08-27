import { useMemo } from "react";
import { plural, timeOfDay } from "../../lib/format";
import { minutesOfDay, useNow } from "../../lib/useNow";
import { CLUBS, catchWindow, inCatchWindow } from "../../data/mock";
import { DeadlineTape } from "../../components/DeadlineTape";
import { Mark } from "../../components/ui/Glyph";
import { Section, SectionHead, Reveal } from "../components/Section";

/**
 * The turn in the argument.
 *
 * A missed check-in costs nothing on its own, which sounds like a loophole until
 * the second act appears: for the next seven hours any member can confirm the
 * miss and take a cut of the fine. The tape is the app's own instrument, running
 * on the visitor's real clock, so the claim is demonstrated instead of described.
 */
export function TwoActs() {
  const club = CLUBS[0];
  const now = useNow(1000);
  const nowMin = minutesOfDay(now);

  const hunt = useMemo(() => catchWindow(club), [club]);

  const inWindow = nowMin >= club.windowStart && nowMin < club.windowEnd;
  const hunting = inCatchWindow(club, nowMin);
  const phase = inWindow
    ? club.windowEnd - nowMin <= 60
      ? ("urgent" as const)
      : ("open" as const)
    : hunting
      ? ("hunt" as const)
      : ("closed" as const);

  const openMinutes = club.windowEnd - club.windowStart;
  const huntMinutes = (hunt.end - hunt.start + 1440) % 1440;

  return (
    <Section tone="leaf">
      <Reveal>
        <SectionHead
          title="У дня два акта"
          lead="Первый акт закрывает день. Второй решает, стоил ли пропуск денег."
        />
      </Reveal>

      <Reveal delay={0.06} className="mt-12">
        <DeadlineTape
          windowStart={club.windowStart}
          windowEnd={club.windowEnd}
          huntStart={hunt.start}
          huntEnd={hunt.end}
          now={nowMin}
          phase={phase}
        />
        <p className="mt-3 text-sm text-ink-3">
          Шкала клуба «{club.name}» и ваше текущее время. Ромб отмечает сейчас.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-12">
        <Reveal delay={0.1}>
          <div className="flex items-center gap-2.5">
            <Mark name="window" size={18} tone="moss" />
            <span className="num text-xl font-medium text-moss">
              {timeOfDay(club.windowStart)}-{timeOfDay(club.windowEnd)}
            </span>
          </div>
          <h3 className="mt-4 text-lg font-semibold tracking-tighter text-ink">
            Окно чек-ина
          </h3>
          <p className="mt-2.5 max-w-read text-base leading-relaxed text-ink-2">
            Единственный интервал, когда день ещё можно закрыть. За час до конца шкала уходит
            в красный, потому что дальше выбора не будет.
          </p>
          <p className="field-label mt-4">{plural(openMinutes / 60, "час", "часа", "часов")}</p>
        </Reveal>

        <Reveal delay={0.16}>
          <div className="flex items-center gap-2.5">
            <Mark name="hunt" size={18} tone="flare" />
            <span className="num text-xl font-medium text-flare">
              {timeOfDay(hunt.start)}-{timeOfDay(hunt.end)}
            </span>
          </div>
          <h3 className="mt-4 text-lg font-semibold tracking-tighter text-ink">
            Окно ловли
          </h3>
          <p className="mt-2.5 max-w-read text-base leading-relaxed text-ink-2">
            Открывается в ту минуту, когда закрылось первое. Пока оно идёт, любой участник может
            подтвердить ваш пропуск и забрать свою долю штрафа.
          </p>
          <p className="field-label mt-4">{plural(huntMinutes / 60, "час", "часа", "часов")}</p>
        </Reveal>
      </div>

      <Reveal delay={0.2} className="mt-12 border-t border-edge pt-8">
        <p className="max-w-[52ch] text-xl font-semibold leading-tight tracking-tighter text-ink">
          После {timeOfDay(hunt.end)} пропуск закрывается навсегда и остаётся бесплатным.
          Дисциплину держат люди, а не таймер.
        </p>
      </Reveal>
    </Section>
  );
}
