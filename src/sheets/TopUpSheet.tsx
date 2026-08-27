import { useState } from "react";
import { cn } from "../lib/cn";
import { count, money, plural } from "../lib/format";
import { useApp } from "../state/app";
import { Sheet } from "../components/ui/Sheet";
import { Button } from "../components/ui/Button";
import { haptic } from "../lib/telegram";
import { Mark } from "../components/ui/Glyph";
import { DataList, DataRow } from "../components/ui/Data";
import { TickMeter } from "../components/ui/Meter";

const PRESETS = [500, 1250, 2500, 5000];

export function TopUpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { deposit, activeClub, joinedClubs, exposure, topUp } = useApp();
  const [amount, setAmount] = useState(1250);

  const after = deposit + amount;
  const covered = Math.floor(after / Math.max(1, activeClub.fine));

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Пополнить депозит"
      note="Один депозит на все клубы"
      footer={
        <>
          <Button block size="lg" variant="primary" onClick={() => topUp(amount)}>
            Пополнить на {money(amount)}
          </Button>
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-sm text-ink-3">
            <Mark name="deposit" size={13} tone="ink3" />
            станет {money(after)}, хватит на {plural(covered, "штраф", "штрафа", "штрафов")}
          </p>
        </>
      }
    >
      <DataList framed>
        <DataRow mark="deposit" label="Сейчас на депозите" value={money(deposit)} strong />
        <DataRow
          mark="fine"
          label="На кону сегодня"
          value={money(exposure)}
          tone={exposure > deposit ? "flare" : "ink"}
          note={plural(joinedClubs.length, "клуб", "клуба", "клубов")}
        />
      </DataList>

      <fieldset className="mt-4">
        <legend className="field-label">сумма пополнения</legend>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {PRESETS.map((preset) => {
            const active = preset === amount;
            const fines = Math.floor(preset / Math.max(1, activeClub.fine));
            return (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  haptic.select();
                  setAmount(preset);
                }}
                aria-pressed={active}
                className={cn(
                  "press flex h-[68px] flex-col justify-center rounded-md border px-3.5 text-left",
                  "transition-colors duration-200 ease-enter",
                  active ? "border-ink bg-leaf2" : "border-edge bg-transparent hover:border-ink-3",
                )}
              >
                <span className="num text-md font-medium text-ink">{money(preset)}</span>
                <span className="mt-1.5 flex items-center gap-1.5">
                  <Mark name="fine" size={12} tone="ink3" />
                  <span className="num text-sm text-ink-3">{count(fines)}</span>
                  <TickMeter total={8} filled={Math.min(8, fines)} tone={active ? "moss" : "ink"} />
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <p className="mt-4 pb-2 flex items-start gap-1.5 text-sm text-ink-3">
        <span className="mt-[3px]">
          <Mark name="locked" size={13} tone="ink3" />
        </span>
        Когда депозит не покрывает один штраф, чек-ины перестают приниматься во всех клубах.
      </p>
    </Sheet>
  );
}
