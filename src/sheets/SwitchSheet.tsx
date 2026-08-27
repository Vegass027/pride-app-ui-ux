import { cn } from "../lib/cn";
import { money, timeOfDay } from "../lib/format";
import { PROOF_SHORT, STAT_LABEL, catchWindow, splitFine } from "../data/mock";
import { useApp } from "../state/app";
import { Sheet } from "../components/ui/Sheet";
import { ClubGlyph } from "../components/ClubGlyph";
import { Button } from "../components/ui/Button";
import { Mark } from "../components/ui/Glyph";

export function SwitchSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { joinedClubs, activeClub, phase, setActiveClub, goTab, closeSheet } = useApp();

  return (
    <Sheet open={open} onClose={onClose} title="Ваши клубы">
      <ul className="space-y-2.5">
        {joinedClubs.map((club) => {
          const active = club.id === activeClub.id;
          const done = active ? phase === "done" : club.checkedToday;
          const split = splitFine(club.fine, club.catcherShare);
          const hunt = catchWindow(club);

          return (
            <li key={club.id}>
              <button
                type="button"
                onClick={() => setActiveClub(club.id)}
                className={cn(
                  "press w-full rounded-lg border p-3.5 text-left",
                  "transition-colors duration-200 ease-enter",
                  active ? "border-ink bg-leaf2" : "border-edge hover:border-ink-3",
                )}
              >
                <div className="flex items-center gap-3.5">
                  <ClubGlyph icon={club.icon} active={active} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-medium tracking-tight text-ink">
                      {club.name}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5">
                      {club.stat && <Mark name={club.stat} size={12} tone="ink3" />}
                      <span className="truncate text-sm text-ink-3">
                        {club.stat ? STAT_LABEL[club.stat] : club.motto}
                      </span>
                    </span>
                  </span>
                  <Mark
                    name={done ? "done" : "waiting"}
                    size={18}
                    tone={done ? "moss" : "ink3"}
                    weight={done ? "fill" : "regular"}
                  />
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-edge pt-2.5">
                  <span className="flex items-center gap-1.5">
                    <Mark name="window" size={12} tone="ink3" />
                    <span className="num truncate text-sm text-ink-3">
                      {timeOfDay(club.windowStart)}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Mark name="hunt" size={12} tone="ink3" />
                    <span className="num truncate text-sm text-ink-3">
                      {timeOfDay(hunt.start)}
                    </span>
                  </span>
                  <span className="flex items-center justify-end gap-1.5">
                    <Mark name="fine" size={12} tone="flare" />
                    <span className="num truncate text-sm text-flare">{money(club.fine)}</span>
                    {split.toCatcher > 0 && (
                      <span className="num shrink-0 text-sm text-moss">
                        /{money(split.toCatcher)}
                      </span>
                    )}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 rounded-lg border border-dashed border-edge p-4">
        <div className="flex items-center gap-2.5">
          <Mark name="deposit" size={16} tone="ink3" />
          <p className="min-w-0 flex-1 text-base text-ink-2">
            Депозит общий, подписка растёт за каждую привычку.
          </p>
        </div>
        <Button
          className="mt-3.5"
          variant="secondary"
          onClick={() => {
            closeSheet();
            goTab("clubs");
          }}
        >
          Открыть каталог
        </Button>
      </div>

      <p className="mt-3 pb-2 flex items-center gap-1.5 text-sm text-ink-3">
        <Mark name="chat" size={13} tone="ink3" />
        {activeClub.proofs.map((p) => PROOF_SHORT[p]).join(", ")} в тему «{activeClub.chatTopic}»
      </p>
    </Sheet>
  );
}
