# PrideClub / Ledger

Second, independent UI/UX concept for the PrideClub Telegram Mini App, plus the
public landing page built on the same tokens. Lives alongside the first mockup in
`../PrideClub-app`, which is untouched.

Design language: precision-instrument / private-ledger. Moss and vermilion on
plaster, light-first with a real dark mode, zero glow. Full rationale and token
reference in [DESIGN.md](DESIGN.md).

## Run

```bash
npm install
npm run dev      # http://localhost:5183
npm run build    # tsc -b && vite build
```

Two entries, two surfaces:

| URL | Surface |
|---|---|
| `/` | Landing page (`src/landing`) |
| `/app.html` | Mini App mockup (`src/App.tsx`) |

## Review deep links

```
/app.html
  ?tab=today|clubs|rank|wallet
  &theme=plaster|graphite
  &state=done
  &sheet=profile|members|report|join|topup|switch|rules
  &club=plank|sunrise|cold|pages|nosmoke|english
```

## Structure

```
src/
  components/
    ui/          Surface, Button, HoldButton, Segmented, Sheet, Avatar,
                 Meter, NumberRoll, Tag, Toast, EmptyState
    AppHeader    contextual identity, theme toggle, profile entry
    TabBar       four destinations, sliding ink indicator
    ClubGlyph    club identity marks, one icon family
    ClubCard     featured card and row card
    MemberRow    roster row with report affordance
    DeadlineTape signature: the day as a tick scale
    SeasonLedger signature: 100 days as a ledger tape
  screens/       TodayScreen, ClubsScreen, RankScreen, WalletScreen
  sheets/        Profile, Members, Report, Join, TopUp, Switch, Rules, SheetHost
  state/app.tsx  single store: theme, tab, clubs, roster, deposit, sheets, toast
  lib/           format (ru money, clock, plurals), telegram bridge, motion, cn
  data/mock.ts   clubs, roster, transactions, badges, pricing rules
  styles/        design tokens and base layer
  landing/
    Landing.tsx  the funnel, section by section
    sections/    Hero, Numbers, Tension, Mechanic, TwoActs, Money, Record,
                 Character, Clubs, Price, Faq, NotForYou, Close, Footer
    components/  Section/SectionHead/Reveal, Nav, TrueFocus, AppPreview, Still
    lib/         landing theme, Telegram entry points
```

## Notes

- The landing reuses the app's real components as its visuals: `DeadlineTape`,
  `SeasonLedger`, `SplitBar`, `StatScale`, `StatusStamp`, `MemberRow`. There are no
  screenshots and no stock photography, and the interface previews are inert.
- Prices, fines, windows, splits and prize shares on the landing are read from
  `data/mock.ts`, so both surfaces always quote the same numbers.
- Telegram integration points are real (`Telegram.WebApp` ready, colorScheme,
  HapticFeedback, openTelegramLink) and degrade to no-ops in a plain browser.
- Fonts are self-hosted through Fontsource. Both families ship Cyrillic.
- Pricing, fines, windows and prize splits are read from `data/mock.ts`, mirroring
  the `pricing_rules` table described in the product docs.
- Replace the Telegram handles in `src/landing/lib/config.ts` before launch.

