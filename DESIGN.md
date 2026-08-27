# PrideClub / "Ledger" — design system

Second, independent design concept for the PrideClub Mini App. It shares the
product truth from `../PrideClub-app/docs/01-concept.md` and nothing else with
the first mockup: palette, typography, layout language, components, motion and
information architecture are all newly authored here.

Stack: React 18, TypeScript 5, Vite 6, TailwindCSS 3, Motion, Phosphor Icons.

---

## 1. Design read

> An Operate-mode Telegram Mini App for adults who pay real money for external
> discipline, in a precision-instrument / private-ledger language: moss and
> vermilion on plaster, light-first with a real dark mode, zero glow.

Dials: `DESIGN_VARIANCE 6`, `MOTION_INTENSITY 5`, `VISUAL_DENSITY 5`.

The product is a paid account with a daily obligation and a public record.
So the interface is built as a **ledger**, not as a game: hairlines, tick
scales, tabular numerals, countable marks. Money is rendered in ink, because
money is the subject, not a reward animation.

The product also carries a real progression system: eight character stats, five
statuses, thresholds, freezing. That is a game mechanic, and it is not denied
here. It is given **its own axis inside the same language** rather than a second
visual world. See §2.5 and §3.

### Anti-reference

The first mockup is treated as an explicit anti-reference. None of the
following appears here:

| Rejected | Used instead |
|---|---|
| Near-black canvas `#080B0D` | Plaster `#ECEEE7`, light by default |
| Teal + gold neon duo | Moss + vermilion, two semantic signals only |
| Outer glow as status language | Colour, weight, position and hairlines |
| Conic-gradient progress ring | Horizontal 48-tick day scale (`DeadlineTape`) |
| Serif club names | One grotesk, one mono, no display serif |
| Fantasy crest avatars, glowing fire glyphs | Monograms with a semantic status ring, monochrome status seals |
| Ornate frames, diamond dividers | 1px hairlines and negative space |
| 5 tabs with a centre action button | 4 tabs, sliding ink indicator |
| Filled XP bar for progression | Counted tick scales in `ink` over `ink-wash` |
| Colour emoji as status icons | Drawn marks from one icon library, emoji kept for the bot and for screen readers |

---

## 2. Foundations

### 2.1 Colour

Two semantic accents, everything else is neutral. Colour never decorates.

- **Moss** means safe: done, covered, on track, primary action.
- **Vermilion** means at risk: fine, missed, overdue, critical deposit.
- **Ink** means value: money, streaks, ranks, totals. Rendered in ink so the
  numbers stay authoritative rather than celebratory.

Tokens live in `src/styles/index.css` as space-separated RGB channels, so
Tailwind alpha modifiers keep working in both themes.

| Token | Plaster (light) | Graphite (dark) | Role |
|---|---|---|---|
| `field` | `#DADED2` | `#0F110E` | Page field behind the app column |
| `canvas` | `#ECEEE7` | `#171915` | App background |
| `leaf` | `#F8F9F5` | `#1E211C` | Panel |
| `leaf2` | `#FFFFFF` | `#262A23` | Inner block, control fill |
| `edge` | `#D5D9CC` | `#343930` | Hairline |
| `edgesoft` | `#E3E6DC` | `#2A2E26` | Inactive tick, future ledger cell |
| `ink` | `#14170F` | `#E9EBE3` | Headings, values |
| `ink-2` | `#454B3F` | `#A9AFA1` | Body |
| `ink-3` | `#5E6556` | `#8E9587` | Meta, field labels |
| `ink-wash` | `#DDE0D5` | `#3D4238` | Unearned ticks on the progress axis |
| `moss` | `#35562C` | `#9AC486` | Safe / primary |
| `moss-wash` | `#E0E9D9` | `#232B20` | Safe surface |
| `flare` | `#B23A1E` | `#EB7B5F` | Risk |
| `flare-wash` | `#F5E1DA` | `#2F221E` | Risk surface |
| `on-accent` | `#F8F9F5` | `#14170F` | Text on a filled accent |

Every pairing shipped in the UI clears WCAG AA. The lowest measured ratio is
`ink-3` on `canvas` at 4.9:1 and `flare` on `flare-wash` at 4.7:1.

Light is the default because the use scene is a phone in daylight, during a
morning or evening routine. Dark mode is real, not an inversion: it moves to
warm graphite and lifts both accents, and it follows `Telegram.WebApp.colorScheme`
on launch with a manual toggle in the header and in the profile sheet.

`ink-wash` is the only token added for the progression system, and it is
deliberately not a hue. Adding a third accent would have broken the rule that
moss and vermilion are the *only* two signals, so progression accumulates in ink
at low alpha instead: growth reads as ink collecting in a register.

### 2.2 Typography

- **Onest Variable** for the interface. A Cyrillic-first grotesk with more
  character than Inter and none of its ubiquity. Self-hosted via Fontsource.
- **Geist Mono Variable** for every numeral, timer, money value, rank and
  field label. Mono here is measurement, not costume: it keeps columns of
  money and times aligned via `tabular-nums`.

| Role | Size | Weight | Tracking |
|---|---|---|---|
| Screen title | 26px | 600 | -0.035em |
| Sheet title | 22px | 600 | -0.025em |
| Panel heading | 15.5px | 600 | -0.015em |
| Body | 14.5px | 400 | 0 |
| Meta | 12.5px | 400 | 0 |
| Field label | 10.5px mono caps | 400 | 0.11em |
| Value | 18 to 22px mono | 500 | -0.025em |
| Hero value | 34 to 42px mono | 500 | -0.035em |

There is **no kicker or eyebrow above any heading**. The small caps mono label
is a data label that sits next to or beneath its value, never as a decorative
lead-in.

### 2.3 Shape and elevation

One radius scale: **14px panels, 10px inner blocks and controls, pill only for
tags and chips**, 4px for ledger cells.

Elevation is declared once per element, never twice:

- Static panels carry a **1px hairline and no shadow**.
- Floating surfaces (sheet, toast) carry a **tinted offset shadow and no border**.
- Fixed chrome (header, tab bar) carries a **single hairline** plus a backdrop blur.

Shadows are tinted from the canvas hue (`--sh`), never pure black, and always
carry both an offset and a blur.

### 2.5 Marks instead of prose

The product has a lot to disclose: two windows a day, a fine that splits two
ways, three independent blocks, eight stats, five statuses, six transaction
kinds. Written out, that is a screen of paragraphs nobody reads at 06:00.

So the system carries a **closed mark vocabulary** (`components/ui/Glyph.tsx`):
one Phosphor family, one stroke weight, one meaning per mark, no two marks
sharing a shape. Rules:

- A mark is always anchored to a value or a row label. It never decorates a
  heading, and there is no mark without something to mark.
- Three sizes only: 13–14 inside rows, 16 beside a value, 20–26 inside a seal.
- Club identity marks live in a separate namespace and always sit inside a
  bordered box. No icon is used both as a club mark and as a semantic mark.
- Colour emoji never render as UI. The canonical statuses ship with emoji for the
  bot and for push, and those strings survive as `aria-label`, but the app draws
  the monochrome mark: five colour emoji would introduce five uncontrolled hues
  into a two-accent palette and drop out of the type stack.

Three primitives consume the vocabulary and replace almost every former
paragraph (`components/ui/Data.tsx`):

| Primitive | Shape | Replaces |
|---|---|---|
| `Metric` | mark, mono value, micro label | "хватит на 9 штрафов по 250 ₽" |
| `DataRow` | mark, label, value, at most one clause | any rule that has a number |
| `Stamp` | boxed mark, title, value | a status described in words |

The budget that follows from this: **one panel, at most one line of prose.**
Anything longer moves into the rules sheet, which is itself built from `DataRow`.

### 2.6 Two axes, one language

Money and progression are different subjects and must not borrow each other's
signals.

| | Money axis | Progress axis |
|---|---|---|
| Carries | deposit, fine, pool, prize | stats, status, streak |
| Colour | `ink` for value, `moss`/`flare` for meaning | `ink` over `ink-wash`, no accent |
| Geometry | hairline panels, ledger cells, split bars | counted tick scales, struck seals |
| Celebration | never | once, on a status change |

### 2.4 Layout

Mobile-first, 4px base grid, 20px gutter, single 440px column. Above 480px the
column keeps its width, centres itself and gains side hairlines, so the app
reads as an intentional narrow surface rather than a stretched page. Content
uses `min-h-[100dvh]`, never `h-screen`.

---

## 3. Signature components

### `DeadlineTape`

The day as an instrument scale, in **two acts**. 48 half-hour ticks with hour and
six-hour hierarchy, a 2px ink needle with a diamond head marking now, and two
bands:

1. **Check-in window**, moss: the only interval where the day can still be closed.
   It goes flare in the last hour, and **spent grey** once it has closed on a
   missed day, because moss means safe and a lost window was not.
2. **Catch window**, hazard hatch: opens the moment the first one shuts and runs
   until the buffer before tomorrow. Since it crosses midnight it renders as two
   segments on a 0–24 scale, which is the honest picture.

A single-act tape would hide the half of the day where the money actually moves,
because a missed check-in costs nothing until someone reports it inside act two.
A progress ring cannot show any of this.

### `SeasonLedger`

One hundred days as a 20 by 5 tape of 4px cells. It distinguishes the product's
core asymmetry: moss for a closed day, **mid grey for a miss nobody reported**
(which cost nothing), vermilion for a miss that was reported and debited, an ink
ring for today, `edgesoft` for what is still ahead. This is the record itself,
not an illustration of it, and it is the only element in the app that earns an
authored entrance (a 4ms per-cell stagger, once, on first view).

### `SplitBar`

The fine split, drawn once instead of explained three times: a moss segment for
the reporter's share, an `ink-2` segment for the pool, both labelled with their
mark and their amount. The proportion is a club setting, so it appears in the
marketplace card, the join sheet, the hero panel, the report sheet, the rules
sheet and the wallet. Both edges are legitimate: zero to the reporter sends
everything to the pool, and a share equal to the fine leaves the pool empty.

### `StatScale` and `StatusStamp`

The progression pair. `StatScale` is one stat as a register row: mark, name,
value, a counted tick scale, and the contributing clubs nested inside as chips.
Nested rather than repeated, because a stat is **global** — two clubs feeding
Intelligence produce one row, and that rule is made visible by the layout instead
of by a sentence. Frozen rows keep their value and drop to a dashed baseline,
since freezing is a stall and must not borrow the risk colour.

`StatusStamp` is the global status as a struck seal: hairline plus a single
inset, never an outer shadow, with the threshold range labelled at both ends.

### `BlockChecklist`

Subscription, deposit and character freeze are independent, and a returning
participant can hit all three on one morning. They are listed together in the
order the bot applies them. Hard blocks render **above** the task because they
stop it; a stall renders **below**, so a notice never pushes the primary action
off the first screen.

### `HoldButton`

The report action costs another member real money and now also pays the person
pressing it, so it cannot be a tap. Press and hold for 750ms while the button's
own surface fills from the left. Cancels on pointer leave or key up. Keyboard
accessible via Enter and Space.

### `TickMeter`

Deposit coverage as countable ticks rather than a filled progress track, so
"enough for nine more fines" is legible without reading the sentence.

### `NumberRoll`

Digit columns that roll when a value changes. Applied only to values that move
as a result of a user action: deposit, prize pool, streak, catches. Deliberately
**not** applied to the countdown, which must read as an instrument and never lag.

### `Avatar`

Two-letter monogram, neutral surface, and a 2px ring that carries the roster
state: moss for done, edge for waiting, vermilion for reportable, faded
vermilion for already settled, dashed for a fresh joinee or a paused membership.
No stock faces, no generated crests. In the header the avatar also carries the
status mark, which is how the character axis gets a permanent anchor without
spending a fifth tab on it.

---

## 4. Information architecture

Four tabs instead of five. `Участники` folds into the club screen where the
report action lives, and the profile moves to the header avatar, which keeps the
bottom bar calm and every tab a genuine destination.

| Tab | Job |
|---|---|
| `Сегодня` | The one task: is today closed, how long is left, what is at stake, who can still be reported |
| `Клубы` | Catalog and my memberships, join flow, pricing truth, the fine split per club |
| `Рейтинг` | Streaks, hunters, fines, character points, and what the top five actually win |
| `Кошелёк` | Deposit, what it earned, what it lost, subscription, history |

Eight sheets carry every consequential or secondary flow: profile, character,
roster, report, join, top up, club switch, club rules.

The character surface is a sheet off the header avatar, not a fifth tab: the tab
bar carries four genuine destinations, and the character belongs to the person,
so it lives where the profile lives. The character leaderboard is a fourth
segment on `Рейтинг` instead of a separate screen.

### Screen state coverage

- Check-in: `open`, `urgent` (under one hour), `done`, `hunt` (window lost, still
  reportable), `closed` (settled, nothing left to do today)
- Blocks: subscription expired, deposit below one fine, character frozen, and all
  of them at once
- Roster: done, waiting, reportable, already settled, fresh joinee, paused
- Deposit: normal and critical, plus combined exposure across every joined club
- Fine split: reporter share of zero, partial, and the whole fine
- Lists: populated, filtered-empty, and search-empty
- Every leaderboard board has its own unit, tone, mark and "you" note, and the
  hunter board shows how many flagged pairs it excluded
- Skeleton shapes mirror the real club row geometry

---

## 5. Motion

`MOTION_INTENSITY 5`. Every animation answers to one of four jobs: hierarchy,
storytelling, feedback, state transition. Nothing loops.

| Moment | Motion | Job |
|---|---|---|
| Tab change | 240ms direction-aware fade and 14px slide | spatial state transition |
| Tab indicator | spring 420/34 via `layoutId` | state transition |
| Segmented thumb | same spring via `layoutId` | state transition |
| Sheet | spring 320/32 from below, drag to dismiss | feedback, native expectation |
| Season ledger | 4ms per-cell stagger, once | storytelling |
| Value change | 520ms digit roll | feedback |
| Hold to confirm | linear 750ms surface fill, 220ms snap back | feedback |
| Status change | 320ms seal press-in, once, with `impact('medium')` | the one earned celebration |
| Header hairline | 180ms opacity on scroll crossing | hierarchy |
| Toast | spring in, faster out | feedback |

The status change is the only place in the app that celebrates, and it does so as
a **struck seal** rather than confetti: the mark scales from 0.96 with opacity,
once, and never loops. Crossing a threshold happens a handful of times per season,
which is exactly the frequency where delight is still welcome instead of costly.

Curves are exponential ease-out `cubic-bezier(0.16, 1, 0.3, 1)` for entrances
and a faster `cubic-bezier(0.4, 0, 1, 1)` for exits, so content leaves quicker
than it arrives. Only `transform` and `opacity` animate. Scroll is read through
Motion's `useScroll`, never a raw scroll listener. `prefers-reduced-motion`
collapses every entrance and stagger, globally in CSS and per-component through
`useReducedMotion`.

Haptics route through `Telegram.WebApp.HapticFeedback` and degrade to no-ops in
a plain browser: selection on tab and filter changes, impact on taps, success
on check-in and top up, warning on a confirmed report.

---

## 6. Browser surfaces

Themed rather than left to the user agent: text selection, caret colour, focus
ring, scrollbar track and thumb, link underline offset and thickness, and
tabular numerals in every data column.

---

## 7. Review deep links

Any screen or overlay opens directly for review:

```
?tab=today|clubs|rank|wallet
&theme=plaster|graphite
&state=done|urgent|hunt|closed|blocked|paused
&sheet=profile|character|members|report|join|topup|switch|rules
&club=plank|sunrise|cold|pages|nosmoke|english
```

`state` overrides the phase that would otherwise be derived from the real clock:

| `state` | What it shows |
|---|---|
| `done` | day closed, deposit untouched, chat link |
| `urgent` | under an hour left, hero on the risk surface |
| `hunt` | window lost, catch window open, you are reportable and so are others |
| `closed` | catch window over, the miss stayed free |
| `blocked` | subscription expired plus a frozen stat, both listed at once |
| `paused` | deposit below one fine, check-in refused |

Example: `?tab=today&state=hunt&sheet=report`

---

## 8. Product rules encoded in the UI

Product truth as of 2026-08-22, surfaced honestly rather than decorated. The
three rules marked **changed** replace the earlier model this mockup was first
built on, and they are the reason for the two-act day, the split bar and the
two-kind season ledger.

- Check-in requires media proof. There is no "just did it" button anywhere. A club
  may accept one to three proof types, and the bot only listens in one chat topic.
- **changed** A missed check-in costs nothing on its own. There is no automatic
  debit: money moves only when another member confirms the miss inside the catch
  window. That is why the day has two acts and the season ledger separates a free
  miss from a paid one.
- **changed** A confirmed report splits the fine. A fixed amount, set per club,
  lands on the reporter's deposit; the remainder goes to the club pool. The split
  is shown before joining, before reporting, and in the wallet. Zero to the
  reporter and the whole fine to the reporter are both valid configurations.
- **changed** Prizes are credited to the winner's deposit, not paid out to a card,
  and the split is 35 / 25 / 20 / 12 / 8 across the top five.
- The deposit is the single real account. It funds fines across every club at
  once, it receives reporter shares and prizes, and withdrawal is a separate
  operation minus a 5% technical fee.
- Money never moves without both parties being visible in the record. A reported
  member is named, the reporter's payout is named, and a payout capped by an empty
  deposit is disclosed before the hold completes.
- Flagged pairs keep their money and lose their board position. The count of
  excluded catches is shown on the hunter board, because a reporter whose rank
  does not move would otherwise read it as a bug.
- Character points are not money and are never exchangeable for it. They are
  global per stat, shared across every club feeding that stat, floored at zero,
  and they freeze after 30 days without a check-in without blocking anything.
- Subscription and deposit are shown as different payments with different terms,
  in the wallet and again in the join sheet.
- Prices come from position-based rules (`1000 / 1000 / 1000 / 500`), read from
  data rather than hardcoded in components.
- A club whose owner has not mapped it to a canonical stat simply does not feed
  the character, and the UI says so instead of inventing a stat.
