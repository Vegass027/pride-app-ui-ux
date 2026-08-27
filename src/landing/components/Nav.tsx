import { useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRight, MoonStars, Sun } from "@phosphor-icons/react";
import { t } from "../../lib/motion";
import { openChat } from "../../lib/telegram";
import { Button, IconButton } from "../../components/ui/Button";
import { CTA_LABEL, TG_MINIAPP } from "../lib/config";
import type { Theme } from "../lib/useLandingTheme";

/** Four destinations, the same restraint the app's tab bar shows. */
const LINKS = [
  { href: "#mechanic", label: "Механика" },
  { href: "#money", label: "Деньги" },
  { href: "#clubs", label: "Клубы" },
  { href: "#faq", label: "Вопросы" },
];

/**
 * Fixed bar, 64px, one line at every width. The hairline underneath is absent
 * over the hero and fades in once the page has moved, which is the app's own
 * scroll-crossing behaviour reused here.
 */
export function Nav({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  const { scrollY } = useScroll();
  const [lifted, setLifted] = useState(false);

  useMotionValueEvent(scrollY, "change", (v) => {
    const next = v > 8;
    setLifted((prev) => (prev === next ? prev : next));
  });

  return (
    <header className="fixed inset-x-0 top-0 z-30">
      <div className="relative">
        <div aria-hidden className="absolute inset-0 bg-canvas/85 backdrop-blur-xl" />
        <motion.div
          aria-hidden
          initial={false}
          animate={{ opacity: lifted ? 1 : 0 }}
          transition={t.quick}
          className="absolute inset-x-0 bottom-0 h-px bg-edge"
        />

        <nav className="relative mx-auto flex h-16 w-full max-w-page items-center gap-3 px-5 md:px-10">
          <a href="#top" className="flex items-baseline no-underline" aria-label="PrideClub">
            <span className="text-lg font-semibold tracking-tighter text-ink">Pride</span>
            <span className="text-lg font-semibold tracking-tighter text-ink-3">Club</span>
          </a>

          <ul className="ml-6 hidden items-center gap-6 lg:flex">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-base text-ink-2 no-underline transition-colors duration-200 hover:text-ink"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex items-center gap-2">
            <IconButton
              label={theme === "plaster" ? "Тёмная тема" : "Светлая тема"}
              onClick={onToggleTheme}
              className="h-9 w-9"
            >
              {theme === "plaster" ? <MoonStars size={18} /> : <Sun size={18} />}
            </IconButton>
            <Button
              variant="primary"
              size="sm"
              trailing={<ArrowUpRight size={15} />}
              onClick={() => openChat(TG_MINIAPP)}
            >
              {CTA_LABEL}
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
