import {
  BookOpenText,
  CigaretteSlash,
  Drop,
  PersonSimpleTaiChi,
  SunHorizon,
  Translate,
  type Icon,
} from "@phosphor-icons/react";
import { cn } from "../lib/cn";
import type { IconKey } from "../data/mock";

/**
 * Club identity marks. Kept clear of the semantic mark vocabulary in
 * `ui/Glyph.tsx`: a club mark always sits inside a bordered box, a semantic mark
 * never does, and no icon is used in both roles.
 */
const GLYPH: Record<IconKey, Icon> = {
  plank: PersonSimpleTaiChi,
  sunrise: SunHorizon,
  book: BookOpenText,
  quit: CigaretteSlash,
  cold: Drop,
  language: Translate,
};

const BOX = {
  sm: "h-8 w-8 rounded-sm",
  md: "h-11 w-11 rounded-md",
  lg: "h-14 w-14 rounded-md",
} as const;

const GLYPH_SIZE = { sm: 16, md: 21, lg: 26 } as const;

/** One icon family, one stroke weight, no decoration. */
export function ClubGlyph({
  icon,
  size = "md",
  active,
  className,
}: {
  icon: IconKey;
  size?: keyof typeof BOX;
  active?: boolean;
  className?: string;
}) {
  const Glyph = GLYPH[icon];
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center border",
        active ? "border-moss/30 bg-moss-wash text-moss" : "border-edge bg-leaf2 text-ink-2",
        BOX[size],
        className,
      )}
    >
      <Glyph size={GLYPH_SIZE[size]} />
    </span>
  );
}
