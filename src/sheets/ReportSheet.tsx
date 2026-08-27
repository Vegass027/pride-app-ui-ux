import { money, timeOfDay } from "../lib/format";
import { splitFine } from "../data/mock";
import { useApp } from "../state/app";
import { Sheet } from "../components/ui/Sheet";
import { HoldButton } from "../components/ui/HoldButton";
import { Avatar } from "../components/ui/Avatar";
import { SplitBar } from "../components/SplitBar";
import { Mark } from "../components/ui/Glyph";
import { DataList, DataRow } from "../components/ui/Data";

/**
 * Confirming a miss.
 *
 * This action now pays the person taking it, which changes its ethics: it is no
 * longer only a penalty, it is a transfer with a beneficiary. So the sheet
 * discloses all four facts before the hold completes — what leaves the violator,
 * what arrives on your deposit, what goes to the pool, and the two ways your
 * payout can end up smaller than the headline number.
 */
export function ReportSheet({
  open,
  onClose,
  memberId,
}: {
  open: boolean;
  onClose: () => void;
  memberId: string;
}) {
  const { roster, activeClub, report, hunt, huntOpen } = useApp();
  const member = roster.find((m) => m.id === memberId);
  if (!member) return null;

  const split = splitFine(activeClub.fine, activeClub.catcherShare);
  const flagged = Boolean(member.suspicious);
  const capped = member.state === "paused";

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Подтвердить пропуск"
      note={`Окно ловли до ${timeOfDay(hunt.end)}, отменить нельзя`}
      footer={
        <HoldButton
          onConfirm={() => report(member.id)}
          disabled={!huntOpen}
          hint={
            huntOpen
              ? "Держите кнопку, чтобы подтвердить"
              : `Окно ловли откроется в ${timeOfDay(hunt.start)}`
          }
        >
          {split.toCatcher > 0
            ? `Поймать и забрать ${money(split.toCatcher)}`
            : "Поймать"}
        </HoldButton>
      }
    >
      <div className="flex items-center gap-3.5 rounded-lg border border-edge p-4">
        <Avatar name={member.name} size="lg" state={member.state} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-md font-semibold tracking-tight text-ink">
            {member.name}
          </div>
          <div className="mt-1 flex items-center gap-1.5">
            <Mark name="missed" size={13} tone="flare" />
            <span className="num text-sm text-flare">
              чек-ина до {timeOfDay(activeClub.windowEnd)} нет
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-edge p-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="flex items-center gap-1.5">
            <Mark name="fine" size={14} tone="flare" />
            <span className="field-label">спишется у участника</span>
          </span>
          <span className="num text-lg font-medium text-flare">{money(split.debited)}</span>
        </div>
        <SplitBar className="mt-4" toCatcher={split.toCatcher} toPool={split.toPool} />
      </div>

      <DataList className="mt-3" framed>
        <DataRow
          mark="deposit"
          label="Вам на депозит"
          value={split.toCatcher > 0 ? money(split.toCatcher) : money(0)}
          tone={split.toCatcher > 0 ? "moss" : "muted"}
          strong={split.toCatcher > 0}
          note={
            capped
              ? "депозит нарушителя пуст, придёт меньше"
              : split.toCatcher === 0
                ? "в этом клубе вся сумма идёт в фонд"
                : undefined
          }
        />
        <DataRow
          mark="catch"
          label="В рейтинг ловцов"
          value={flagged ? "нет" : "+1"}
          tone={flagged ? "muted" : "ink"}
          note={flagged ? "пара помечена как подозрительная" : undefined}
        />
        <DataRow
          mark={activeClub.stat ?? "status"}
          label="Характеристика нарушителя"
          value="−1"
          tone="flare"
        />
        <DataRow mark="streak" label="Его стрик" value="обнулится" />
      </DataList>

      <p className="mt-3 pb-2 flex items-start gap-1.5 text-sm text-ink-3">
        <span className="mt-[3px]">
          <Mark name="hunt" size={13} tone="ink3" />
        </span>
        Если никто не подтвердит пропуск до {timeOfDay(hunt.end)}, он останется бесплатным.
      </p>
    </Sheet>
  );
}
