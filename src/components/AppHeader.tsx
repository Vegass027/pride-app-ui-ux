import { useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { CaretUpDown, MoonStars, Sun } from "@phosphor-icons/react";
import { cn } from "../lib/cn";
import { t } from "../lib/motion";
import { haptic } from "../lib/telegram";
import { statusFor } from "../data/mock";
import { useApp } from "../state/app";
import { ClubGlyph } from "./ClubGlyph";
import { Avatar } from "./ui/Avatar";
import { IconButton } from "./ui/Button";
import { Mark } from "./ui/Glyph";

export function AppHeader() {
  const { tab, activeClub, theme, toggleTheme, openSheet, you, statTotal } = useApp();
  const { scrollY } = useScroll();
  const [lifted, setLifted] = useState(false);

  useMotionValueEvent(scrollY, "change", (v) => {
    const next = v > 6;
    setLifted((prev) => (prev === next ? prev : next));
  });

  const clubContext = tab === "today" || tab === "rank";
  const status = statusFor(statTotal);

  return (
    <header className="fixed inset-x-0 top-0 z-20 flex justify-center">
      <div className="relative w-full max-w-app">
        <div aria-hidden className="absolute inset-0 bg-canvas/80 backdrop-blur-xl" />
        <motion.div
          aria-hidden
          initial={false}
          animate={{ opacity: lifted ? 1 : 0 }}
          transition={t.quick}
          className="absolute inset-x-0 bottom-0 h-px bg-edge"
        />
        <div className="relative flex h-14 items-center gap-2 px-gutter">
          {clubContext ? (
            <button
              type="button"
              onClick={() => {
                haptic.tap();
                openSheet({ kind: "switch" });
              }}
              className="press -ml-1 flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-1 py-1 text-left"
            >
              <ClubGlyph icon={activeClub.icon} size="sm" active />
              <span className="min-w-0 truncate text-md font-semibold tracking-tight text-ink">
                {activeClub.name}
              </span>
              <CaretUpDown size={15} className="shrink-0 text-ink-3" />
            </button>
          ) : (
            <div className="flex min-w-0 flex-1 items-baseline">
              <span className="text-lg font-semibold tracking-tighter text-ink">Pride</span>
              <span className="text-lg font-semibold tracking-tighter text-ink-3">Club</span>
            </div>
          )}

          <IconButton
            label={theme === "plaster" ? "Тёмная тема" : "Светлая тема"}
            onClick={toggleTheme}
            className="h-9 w-9 rounded-full border-transparent bg-transparent"
          >
            {theme === "plaster" ? <MoonStars size={19} /> : <Sun size={19} />}
          </IconButton>

          {/* The status mark rides the avatar, so the character axis has a
              permanent anchor without spending a fifth tab on it. */}
          <button
            type="button"
            aria-label={`Профиль, статус ${status.label}`}
            onClick={() => {
              haptic.tap();
              openSheet({ kind: "profile" });
            }}
            className={cn("press relative rounded-full")}
          >
            <Avatar name={you.name} size="md" />
            <span className="absolute -bottom-1 -right-1 grid h-[19px] w-[19px] place-items-center rounded-full border border-edge bg-leaf text-ink">
              <Mark name={status.key} size={12} tone="current" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
