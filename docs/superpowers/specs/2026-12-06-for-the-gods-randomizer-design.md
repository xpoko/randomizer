# For the Gods! — Setup Randomizer (design)

Source: *For the Gods! Limited Edition Rulebook*, Mighty Boards, 2026, Version 1 (8 pages),
https://gamers-hq.de/media/pdf/4d/d4/c4/forthegods_rulebook.pdf

## Intent

Add a third game to the randomizer app, alongside Railroad Tiles and Aqua Garden, that does the
parts of For the Gods! setup that need a random choice or a lookup, so the table can set up straight
from the screen.

## Scope

In:
- God tiles: draw 4 / 5 / 6 of the 12 at random for 2 / 3 / 4 players, **in order** (order maps to
  gold-token letters A, B, C, D, E, F).
- First player, called out as a **faction**, with a reroll button for factions not in play.
- Supply checklist derived from the player count and the gods drawn.
- Reference list of all 12 gods with their powers.

Out (decided):
- Assigning factions to players (cosmetic; factions have no asymmetric abilities).
- Placing gold glory tokens on map regions (the rulebook doesn't name regions; the face-down
  shuffle at the table is already random).
- Variants / solo / expansions (none in this rulebook).

## Approaches

1. **New self-contained page modelled on `railroad-tiles/page.tsx`** — chosen. Matches how every
   existing game is built (data inline, `"use client"`, Fisher–Yates shuffle, localStorage, detail
   modal), touches nothing that already works.
2. Extract shared randomizer components first, then build on them — rejected: changes working
   pages, not asked for.
3. Separate data module (`for-the-gods/data.ts`) — rejected: the repo keeps game data inline in
   the page; no reason to diverge for one page.

## Design

**Location:** `src/app/for-the-gods/page.tsx`, plus a third card on `src/app/page.tsx`.

**Controls**
- Player count selector: 2 / 3 / 4.
- **Randomize** — draws gods and first player.
- **First game** — uses the rulebook's recommended gods instead of a random draw (still randomizes
  first player):
  - 2p: Poseidon, Artemis, Zeus, Hermes
  - 3p: + Demeter
  - 4p: + Demeter & Athena
  (Rulebook says "in any order"; show them in the order listed.)

**God results** — one card per drawn god, in draw order, showing:
position · letter · that letter's gold token values · god name · power (Lexicon text).

| Letter | Gold tokens | Used for |
|---|---|---|
| A | 10, 7 | all games |
| B | 8, 6 | all games |
| C | 7, 5 | all games |
| D | 6, 4 | all games |
| E | 12, 8 | 3 & 4 players |
| F | 10, 5 | 4 players |
| (none) | 15 | all games — never gets god stones |

**First player** — pick one of the 4 factions at random and display it with its name and colour.
A **Reroll** button re-draws if that faction isn't in play (fewer than 4 players). Rejection
re-drawing keeps the choice uniform among the factions actually in play.

Factions (names from rulebook text; colours and symbols read from the component illustration on
p.2, not stated in text):

| Faction | Colour | Symbol |
|---|---|---|
| Orpheans | orange/brown | lyre |
| Hippocreneans | dark blue | winged horse |
| Ichthyans | magenta/plum | two fish |
| Kriosians | green | ram |

**Supply checklist** (derived, shown under the results):
- Gold glory tokens for the player count: 2p — the 15 token + A–D (9 tokens); 3p — + E (11);
  4p — + F (all 13).
- Krakens: 2p — block the harbours on both small islands (4 harbours); 3p — block the small island
  with the city space labelled "4" (2 harbours); 4p — none.
- Silver/bronze tokens beneath gold tokens with the matching icon — **not** in a 2-player game.
- God stones: 4 per drawn god, 2 on each region of its letter. 2-player game: 3 per god, 2 on the
  higher-value token's region, 1 on the lower.
- Foundation stones supply — only if Hephaestus, Hera or Zeus is drawn.
- Spare silver glory tokens supply — only if Aphrodite is drawn.
- Spare bronze glory tokens supply — only if Artemis is drawn.

**Reference list** — all 12 gods; clicking one opens a modal with its full power (same pattern
as Railroad Tiles' "All Items").

**Persistence** — last result and player count in localStorage, like the other pages.

## God data (Lexicon, rulebook pp.7–8)

- **Aphrodite** — After you dedicate a temple to Aphrodite, gain a silver glory token at the end of
  the game if your Aphrodite temple is the tallest temple in the region.
- **Apollo** — When you dedicate a temple to Apollo, at the end of your turn draw 7 stones instead
  of 5. If you cannot draw the full 7, you trigger the game end.
- **Ares** — When you dedicate a temple to Ares, remove the god stone from the top of another
  player's temple in the same region and immediately place it in your bag.
- **Artemis** — When you dedicate a temple to Artemis, gain a bronze glory token from the supply if
  at least one other ship is in the same harbour.
- **Athena** — When you dedicate a temple to Athena, you may swap the location of the Athena temple
  with one of your other temples on the same island.
- **Demeter** — When you dedicate a temple to Demeter, you may use any stones left in your hand
  (except god stones) to elevate one of your other temples anywhere on the board.
- **Hephaestus** — When you dedicate a temple to Hephaestus, take a foundation stone from the supply
  and add it to the base of that temple.
- **Hera** — When you dedicate a temple to Hera, take a foundation stone from the supply and put it
  in your bag.
- **Hermes** — When you dedicate a temple to Hermes, do not return leftover stones; draw 2
  additional stones and complete another Move and Build phase, then Draw as normal.
- **Hestia** — When you dedicate a temple to Hestia, you may build the temple using player stones
  of 2 different ranks.
- **Poseidon** — Before you dedicate a temple to Poseidon, you may move your ship to any harbour
  for free, then dedicate your temple in that region to Poseidon.
- **Zeus** — When you dedicate a temple to Zeus, add a foundation stone to each of your other
  temples on the same island.

The builder should take the exact wording from the Lexicon (short line on the card, full Lexicon
text in the modal).

## Left to the builder

- Visual styling (follow the existing pages' Tailwind patterns; a Greek/Aegean colour accent).
- Icons from `lucide-react`.
