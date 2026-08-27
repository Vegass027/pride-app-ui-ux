import { useMemo, useRef, type ReactNode } from "react";
import {
  CalendarCheck,
  CaretRight,
  CaretUpDown,
  Ranking,
  SquaresFour,
  Wallet,
  type Icon,
} from "@phosphor-icons/react";
import { cn } from "../../lib/cn";
import { clock, money, timeOfDay } from "../../lib/format";
import { useNow } from "../../lib/useNow";
import { CLUBS, PROOF_SHORT, catchWindow, splitFine } from "../../data/mock";
import { ClubGlyph } from "../../components/ClubGlyph";
import { DeadlineTape } from "../../components/DeadlineTape";
import { SplitBar } from "../../components/SplitBar";
import { Panel, PanelHead } from "../../components/ui/Surface";
import { Button } from "../../components/ui/Button";
import { DataList, DataRow } from "../../components/ui/Data";
import { Mark } from "../../components/ui/Glyph";
import { Tag } from "../../components/ui/Tag";
import { Still } from "./Still";

/**
 * Device shell for an interface preview.
 *
 * Elevation is declared once: a tinted offset shadow carries the float, and the
 * material edge is an inset hairline rather than a second border, so the frame
 * obeys the same rule as the app's sheets.
 */
export function PhoneShell({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  label: string;
}) {
  return (
    <figure className={cn("relative", className)}>
      <div
        aria-hidden
        className="relative overflow-hidden rounded-[34px] bg-canvas p-2 shadow-lift"
        style={{ boxShadow: "inset 0 0 0 1px rgb(var(--c-edge)), 0 24px 60px -28px rgb(var(--sh) / 0.42)" }}
      >
        <div className="relative overflow-hidden rounded-[26px] border border-edge bg-canvas">
          {children}
        </div>
      </div>
      <figcaption className="sr-only">{label}</figcaption>
    </figure>
  );
}

const TAB_ITEMS: Array<{ label: string; icon: Icon; active?: boolean }> = [
  { label: "Сегодня", icon: CalendarCheck, active: true },
  { label: "Клубы", icon: SquaresFour },
  { label: "Рейтинг", icon: Ranking },
  { label: "Кошелёк", icon: Wallet },
];

/** The app's own chrome, redrawn at preview scale without the app store. */
function PreviewChrome({ children, clubName }: { children: ReactNode; clubName: string }) {
  return (
    <div className="flex h-[560px] flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-edge px-4">
        <ClubGlyph icon="plank" size="sm" active />
        <span className="min-w-0 flex-1 truncate text-base font-semibold tracking-tight text-ink">
          {clubName}
        </span>
        <CaretUpDown size={14} className="shrink-0 text-ink-3" />
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div className="space-y-3 p-4">{children}</div>
        {/* The screen keeps going past the frame, so the content fades instead
            of ending on a suspiciously tidy edge. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-canvas to-transparent" />
      </div>

      <ul className="flex shrink-0 border-t border-edge bg-leaf/80">
        {TAB_ITEMS.map((item) => {
          const Glyph = item.icon;
          return (
            <li key={item.label} className="relative flex-1">
              {item.active && (
                <span className="absolute inset-x-0 top-0 mx-auto h-[2px] w-5 rounded-full bg-ink" />
              )}
              <div className="grid h-[54px] place-items-center gap-1 pt-1">
                <Glyph
                  size={19}
                  weight={item.active ? "fill" : "regular"}
                  className={item.active ? "text-ink" : "text-ink-3"}
                />
                <span
                  className={cn(
                    "text-2xs font-medium tracking-tight",
                    item.active ? "text-ink" : "text-ink-3",
                  )}
                >
                  {item.label}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Demo readout: an hour has been lost, 26 minutes and change are left. */
const DEMO_SECONDS_LEFT = 26 * 60 + 12;

/**
 * The one screen the product lives on, built from the same components the Mini
 * App ships. Not a screenshot and not a div drawing: the deadline tape, the split
 * bar and the panels are the real ones, fed demo data.
 *
 * The countdown ticks from a mount timestamp rather than the wall clock, because
 * the point of the preview is the urgent phase, and the wall clock would put the
 * plank window in whatever state the visitor happens to arrive in.
 */
export function TodayPreview({ className }: { className?: string }) {
  const club = CLUBS[0];
  const now = useNow();
  const mounted = useRef(now.getTime());

  const secondsLeft = Math.max(0, DEMO_SECONDS_LEFT - (now.getTime() - mounted.current) / 1000);
  const nowMin = club.windowEnd - secondsLeft / 60;

  const hunt = useMemo(() => catchWindow(club), [club]);
  const split = splitFine(club.fine, club.catcherShare);

  return (
    <PhoneShell
      className={className}
      label="Экран «Сегодня» в мини-приложении: до дедлайна 26 минут, на кону 250 ₽"
    >
      {/* A preview is a picture. Nothing inside it is operable or focusable, the
          working mockup is linked next to it instead. */}
      <Still>
        <PreviewChrome clubName={club.name}>
          <Panel tone="flare">
            <div className="flex items-center justify-between gap-3">
              <Tag tone="flare">дедлайн близко</Tag>
              <span className="flex items-center gap-1.5">
                {club.proofs.map((p) => (
                  <Mark key={p} name={p} size={13} tone="ink3" />
                ))}
                <span className="field-label">
                  {club.proofs.map((p) => PROOF_SHORT[p]).join(" · ")}
                </span>
              </span>
            </div>

            <div className="mt-3.5 flex items-end justify-between gap-4">
              <div className="min-w-0">
                <div className="num text-3xl font-medium tracking-tightest text-flare">
                  {clock(secondsLeft)}
                </div>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink-3">
                  <Mark name="window" size={12} tone="ink3" />
                  до дедлайна {timeOfDay(club.windowEnd)}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <div className="num text-base font-medium text-flare">{money(club.fine)}</div>
                <div className="field-label mt-1">под угрозой</div>
              </div>
            </div>

            <DeadlineTape
              className="mt-4"
              windowStart={club.windowStart}
              windowEnd={club.windowEnd}
              huntStart={hunt.start}
              huntEnd={hunt.end}
              now={nowMin}
              phase="urgent"
            />

            <div className="mt-3.5 border-t border-edge pt-3">
              <SplitBar toCatcher={split.toCatcher} toPool={split.toPool} compact />
            </div>

            <Button
              block
              size="md"
              variant="primary"
              className="mt-3.5"
              trailing={<CaretRight size={16} className="ml-auto" />}
            >
              Отправить подтверждение
            </Button>
          </Panel>

          <Panel>
            <PanelHead title="На кону сегодня" value="3 клуба" />
            <div className="mt-2.5 flex items-end justify-between gap-4">
              <span className="num text-2xl font-medium text-ink">{money(400)}</span>
              <span className="flex items-center gap-1.5 pb-1">
                <Mark name="deposit" size={12} tone="ink3" />
                <span className="num text-sm text-ink-3">из {money(2400)}</span>
              </span>
            </div>
            <DataList className="mt-3">
              <DataRow mark="fine" label="Планка 5 минут" value={money(250)} tone="flare" />
              <DataRow mark="done" label="Подъём в 5:30" value={money(0)} tone="moss" />
              <DataRow mark="fine" label="Холодный душ" value={money(150)} tone="flare" />
            </DataList>
          </Panel>
        </PreviewChrome>
      </Still>
    </PhoneShell>
  );
}
