import { motion } from "motion/react";
import {
  CalendarCheck,
  Ranking,
  SquaresFour,
  Wallet,
  type Icon,
} from "@phosphor-icons/react";
import { cn } from "../lib/cn";
import { t } from "../lib/motion";
import { TAB_ORDER, useApp, type Tab } from "../state/app";

const ITEMS: Array<{ tab: Tab; label: string; icon: Icon }> = [
  { tab: "today", label: "Сегодня", icon: CalendarCheck },
  { tab: "clubs", label: "Клубы", icon: SquaresFour },
  { tab: "rank", label: "Рейтинг", icon: Ranking },
  { tab: "wallet", label: "Кошелёк", icon: Wallet },
];

export function TabBar() {
  const { tab, goTab } = useApp();

  return (
    <nav
      aria-label="Основная навигация"
      className="fixed inset-x-0 bottom-0 z-20 flex justify-center"
    >
      <ul className="safe-b flex w-full max-w-app border-t border-edge bg-leaf/85 backdrop-blur-xl">
        {ITEMS.map((item) => {
          const active = item.tab === tab;
          const Glyph = item.icon;
          return (
            <li key={item.tab} className="flex-1">
              <button
                type="button"
                onClick={() => goTab(item.tab)}
                aria-current={active ? "page" : undefined}
                className="relative grid h-tab w-full place-items-center gap-1 pt-1"
              >
                {active && (
                  <motion.span
                    layoutId="tab-mark"
                    transition={t.spring}
                    className="absolute top-0 h-[2px] w-6 rounded-full bg-ink"
                  />
                )}
                <motion.span
                  animate={{ scale: active ? 1 : 0.94 }}
                  transition={t.spring}
                  className={cn(
                    "transition-colors duration-200",
                    active ? "text-ink" : "text-ink-3",
                  )}
                >
                  <Glyph size={22} weight={active ? "fill" : "regular"} />
                </motion.span>
                <span
                  className={cn(
                    "text-xs font-medium tracking-tight transition-colors duration-200",
                    active ? "text-ink" : "text-ink-3",
                  )}
                >
                  {item.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export { TAB_ORDER };
