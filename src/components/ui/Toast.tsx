import { AnimatePresence, motion } from "motion/react";
import { CheckCircle, Info, WarningCircle } from "@phosphor-icons/react";
import { t } from "../../lib/motion";
import { useApp } from "../../state/app";
import { Mark, type MarkKey } from "./Glyph";

const ICON = {
  moss: CheckCircle,
  flare: WarningCircle,
  ink: Info,
} as const;

const COLOR = {
  moss: "text-moss",
  flare: "text-flare",
  ink: "text-ink-2",
} as const;

/**
 * Toasts. The one place that earns a celebration is the status change, and it is
 * rendered as a struck seal rather than confetti: the mark presses in once, at
 * 320ms, and never loops. Crossing a threshold happens a handful of times per
 * season, which is exactly the frequency where delight is still welcome.
 */
export function ToastHost() {
  const { toast, dismissToast } = useApp();
  const stamp = toast?.stampMark as MarkKey | undefined;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(theme(spacing.tab)+14px)] z-30 flex justify-center px-gutter">
      <AnimatePresence>
        {toast && (
          <motion.button
            key={toast.id}
            type="button"
            onClick={dismissToast}
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={t.spring}
            className="pointer-events-auto flex w-full max-w-app items-center gap-3 rounded-lg bg-leaf px-4 py-3.5 text-left shadow-lift"
          >
            {stamp ? (
              <motion.span
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="stamp grid h-11 w-11 shrink-0 place-items-center text-ink"
              >
                <Mark name={stamp} size={22} tone="current" />
              </motion.span>
            ) : (
              (() => {
                const Icon = ICON[toast.tone];
                return (
                  <Icon
                    size={20}
                    weight="fill"
                    className={`shrink-0 ${COLOR[toast.tone]}`}
                    aria-hidden
                  />
                );
              })()
            )}
            <span className="min-w-0">
              <span className="block truncate text-base font-semibold tracking-tight text-ink">
                {toast.title}
              </span>
              {toast.note && <span className="mt-0.5 block text-sm text-ink-3">{toast.note}</span>}
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
