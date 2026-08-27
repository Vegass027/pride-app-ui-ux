import { ArrowUpRight } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { EASE_ENTER } from "../../lib/motion";
import { openChat } from "../../lib/telegram";
import { Button } from "../../components/ui/Button";
import { TrueFocus } from "../components/TrueFocus";
import { TodayPreview } from "../components/AppPreview";
import { APP_MOCKUP, CTA_LABEL, TG_MINIAPP } from "../lib/config";

/**
 * Asymmetric split hero: the claim on the left, the instrument on the right.
 *
 * The headline is a `TrueFocus` line because the sentence is the product thesis
 * and the component enacts it: attention lands on one word at a time, the way the
 * app lands on one obligation at a time. Three short words keep it readable even
 * while two of them are held out of focus.
 */
export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section id="top" className="bg-canvas">
      <div className="mx-auto w-full max-w-page border-edge px-5 pb-16 pt-24 md:px-10 md:pb-20 lg:border-x">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14">
          <div className="min-w-0">
            <motion.h1
              initial={reduce ? undefined : { opacity: 0, y: 14 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_ENTER }}
              className="text-[clamp(2.5rem,8.5vw,4.5rem)] font-semibold leading-[0.94] tracking-tightest text-ink"
            >
              <TrueFocus
                sentence="Деньги держат слово"
                blurAmount={4.5}
                animationDuration={0.5}
                pauseBetweenAnimations={1.1}
                borderColor="rgb(var(--c-moss))"
              />
            </motion.h1>

            <motion.p
              initial={reduce ? undefined : { opacity: 0, y: 12 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE_ENTER }}
              className="mt-7 max-w-[42ch] text-lg leading-relaxed text-ink-2"
            >
              Закрытые клубы привычек в Telegram. Каждый день вы присылаете доказательство.
              Пропуск замечают участники, а не приложение.
            </motion.p>

            <motion.div
              initial={reduce ? undefined : { opacity: 0, y: 12 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE_ENTER }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <Button
                variant="primary"
                size="lg"
                trailing={<ArrowUpRight size={17} />}
                onClick={() => openChat(TG_MINIAPP)}
              >
                {CTA_LABEL}
              </Button>
              <a
                href="#mechanic"
                className="press inline-flex h-[52px] select-none items-center justify-center rounded-md border border-edge px-5 text-md font-medium tracking-tight text-ink-2 no-underline transition-colors duration-200 ease-enter hover:border-ink-3 hover:text-ink"
              >
                Как это работает
              </a>
            </motion.div>
          </div>

          <motion.div
            initial={reduce ? undefined : { opacity: 0, y: 18 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease: EASE_ENTER }}
            className="mx-auto w-full max-w-[380px] lg:mx-0"
          >
            <TodayPreview />
            <p className="mt-4 text-center text-sm text-ink-3 lg:text-left">
              <a
                href={APP_MOCKUP}
                className="font-medium text-ink-2 decoration-edge underline-offset-4 transition-colors hover:text-ink"
              >
                Открыть рабочий макет интерфейса
              </a>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
