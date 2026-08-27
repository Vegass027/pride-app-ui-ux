import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "@phosphor-icons/react";
import { t } from "../../lib/motion";
import { haptic } from "../../lib/telegram";

/**
 * Bottom sheet. Native expectation inside a Telegram Mini App, and it keeps
 * consequential flows (join, top up, report) out of the main scroll.
 */
export function Sheet({
  open,
  onClose,
  title,
  note,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  note?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-40 flex items-end justify-center">
          <motion.button
            type="button"
            aria-label="Закрыть"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={t.quick}
            className="absolute inset-0 cursor-default bg-field/70 backdrop-blur-[10px]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={t.sheet}
            drag="y"
            dragDirectionLock
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_e, info) => {
              if (info.offset.y > 96 || info.velocity.y > 620) {
                haptic.tap();
                onClose();
              }
            }}
            className="relative flex max-h-[86dvh] w-full max-w-app flex-col rounded-t-2xl bg-leaf shadow-lift"
          >
            <div className="flex cursor-grab justify-center pb-1 pt-2.5 active:cursor-grabbing">
              <span aria-hidden className="h-1 w-9 rounded-full bg-edge" />
            </div>

            <header className="flex items-start justify-between gap-4 px-gutter pb-3 pt-1">
              <div className="min-w-0">
                <h2 className="text-xl font-semibold tracking-tighter text-ink">{title}</h2>
                {note && <p className="mt-1.5 text-sm text-ink-3">{note}</p>}
              </div>
              <button
                type="button"
                aria-label="Закрыть"
                onClick={onClose}
                className="press -mr-1 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-md text-ink-3 transition-colors hover:bg-leaf2 hover:text-ink"
              >
                <X size={18} />
              </button>
            </header>

            <div className="no-bar min-h-0 flex-1 overflow-y-auto px-gutter pb-2">{children}</div>

            {footer && (
              <div className="safe-b border-t border-edge bg-leaf px-gutter pb-4 pt-3.5">
                {footer}
              </div>
            )}
            {!footer && <div className="safe-b pb-3" />}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
