import { useApp } from "../state/app";
import { ProfileSheet } from "./ProfileSheet";
import { CharacterSheet } from "./CharacterSheet";
import { MembersSheet } from "./MembersSheet";
import { ReportSheet } from "./ReportSheet";
import { JoinSheet } from "./JoinSheet";
import { TopUpSheet } from "./TopUpSheet";
import { SwitchSheet } from "./SwitchSheet";
import { RulesSheet } from "./RulesSheet";

/**
 * One sheet at a time. The store owns which one, so no screen has to know about
 * another screen's overlays.
 */
export function SheetHost() {
  const { sheet, closeSheet } = useApp();

  return (
    <>
      <ProfileSheet open={sheet?.kind === "profile"} onClose={closeSheet} />
      <CharacterSheet open={sheet?.kind === "character"} onClose={closeSheet} />
      <MembersSheet open={sheet?.kind === "members"} onClose={closeSheet} />
      <SwitchSheet open={sheet?.kind === "switch"} onClose={closeSheet} />
      <TopUpSheet open={sheet?.kind === "topup"} onClose={closeSheet} />
      {sheet?.kind === "report" && (
        <ReportSheet open onClose={closeSheet} memberId={sheet.memberId} />
      )}
      {sheet?.kind === "join" && <JoinSheet open onClose={closeSheet} clubId={sheet.clubId} />}
      {sheet?.kind === "rules" && <RulesSheet open onClose={closeSheet} clubId={sheet.clubId} />}
    </>
  );
}
