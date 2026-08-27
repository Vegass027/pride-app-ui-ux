import { APP_MOCKUP, TG_CHANNEL, TG_MINIAPP } from "../lib/config";

const NAV = [
  { href: "#mechanic", label: "Механика" },
  { href: "#money", label: "Деньги" },
  { href: "#clubs", label: "Клубы" },
  { href: "#faq", label: "Вопросы" },
];

const LINKS = [
  { href: TG_MINIAPP, label: "Мини-приложение" },
  { href: TG_CHANNEL, label: "Канал" },
  { href: APP_MOCKUP, label: "Макет интерфейса" },
];

/**
 * Footer.
 *
 * Carries the two legal distinctions the product depends on, because the terms of
 * the deposit and of the subscription are different and a visitor deciding to pay
 * has a right to see that without opening a contract.
 */
export function Footer() {
  return (
    <footer className="border-t border-edge bg-canvas">
      <div className="mx-auto w-full max-w-page border-edge px-5 py-12 md:px-10 lg:border-x">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-16">
          <div>
            <div className="flex items-baseline">
              <span className="text-lg font-semibold tracking-tighter text-ink">Pride</span>
              <span className="text-lg font-semibold tracking-tighter text-ink-3">Club</span>
            </div>
            <p className="mt-3 max-w-[36ch] text-base leading-relaxed text-ink-2">
              Клубы привычек, где у пропуска есть цена, а у дисциплины свидетели.
            </p>
          </div>

          <nav aria-label="Разделы">
            <ul className="space-y-2.5">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-base text-ink-2 no-underline transition-colors hover:text-ink"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Ссылки">
            <ul className="space-y-2.5">
              {LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-base text-ink-2 no-underline transition-colors hover:text-ink"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 border-t border-edge pt-6">
          <p className="max-w-[72ch] text-sm leading-relaxed text-ink-3">
            Подписка это оплата доступа к клубу и не возвращается за оплаченный месяц. Депозит это
            целевой взнос участника программы, он возвращается при выходе за вычетом 5%
            техкомиссии. Призовой фонд распределяется по результатам сезона как поощрение за
            результат.
          </p>
          <p className="mt-5 text-sm text-ink-3">2026, PrideClub</p>
        </div>
      </div>
    </footer>
  );
}
