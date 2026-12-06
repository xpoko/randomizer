# For the Gods! Setup Randomizer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a For the Gods! setup page that draws gods in order (with letters and gold-token values), picks a first-player faction with reroll, and shows a supply checklist.

**Architecture:** Pure data + logic in `src/app/for-the-gods/setup.ts` (unit-tested with Node's built-in test runner, no new dependencies), consumed by a client page `src/app/for-the-gods/page.tsx` styled after `src/app/railroad-tiles/page.tsx`. A third card on the home page links to it.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, lucide-react, `node --test` (Node 22 strips TS types natively — verified in this environment).

**Spec:** `docs/superpowers/specs/2026-12-06-for-the-gods-randomizer-design.md`

## Global Constraints

- No new npm dependencies.
- Follow existing page conventions: `"use client"`, Tailwind classes with `dark:` variants, `lucide-react` icons, "Back to Home" link, localStorage read in `useEffect` (never during render), Escape closes the modal.
- Gods: 12 — Aphrodite, Apollo, Ares, Artemis, Athena, Demeter, Hephaestus, Hera, Hermes, Hestia, Poseidon, Zeus.
- Gods drawn: 2p → 4, 3p → 5, 4p → 6. Letters in draw order: A, B, C, D, E, F.
- Gold tokens per letter: A 10 & 7 · B 8 & 6 · C 7 & 5 · D 6 & 4 · E 12 & 8 · F 10 & 5. The 15 token has no letter and never gets god stones.
- First game: 2p Poseidon, Artemis, Zeus, Hermes · 3p + Demeter · 4p + Demeter, Athena (in that order).
- Factions: Orpheans (orange/brown, lyre) · Hippocreneans (dark blue, winged horse) · Ichthyans (magenta/plum, two fish) · Kriosians (green, ram).
- Out of scope: assigning factions to players, placing gold tokens on regions.

**Deviation from spec (flagged to user):** the spec put data inline in the page; this plan moves data + logic to `setup.ts` so it can be unit-tested. The page is still self-contained per game.

**Decisions made in this plan (builder's calls, flagged to user):**
- Reroll excludes factions already rejected this round (still uniform among factions in play, fewer taps). Reroll is disabled once 3 are rejected.
- Changing the player count clears the current result (a 4-god result is wrong for 3 players).

## Review Focus

1. **Stale or corrupt localStorage** (old shape, unknown god/faction name, wrong god count for the stored player count) → page ignores it and shows the empty state; no crash. Test: `parseSaved` in Task 1.
2. **Reroll pressed repeatedly** → never returns a rejected faction or the current one; never throws while ≥1 faction remains. Test: `drawFaction` in Task 1.
3. **Player count changed after a draw** → result cleared, checklist not shown for mismatched count. Verified in Task 2 browser check.
4. **2-player specifics** → 3 god stones per god, no silver/bronze under gold, krakens on both small islands. Test: `buildChecklist` in Task 1.
5. **Hydration** → first render identical on server and client (empty state); saved result appears after mount without a React hydration warning in the console. Verified in Task 2 browser check.

---

### Task 1: Data and setup logic

**Files:**
- Create: `src/app/for-the-gods/setup.ts`
- Create: `src/app/for-the-gods/setup.test.ts`
- Modify: `package.json` (add `"test"` script)
- Modify: `tsconfig.json` (add `"allowImportingTsExtensions": true` to `compilerOptions` — needed because the test imports `./setup.ts` with its extension for Node; valid since `noEmit` is already true)

**Interfaces:**
- Produces (all exported from `setup.ts`):
  - `type PlayerCount = 2 | 3 | 4`
  - `type GodName = "Aphrodite" | "Apollo" | "Ares" | "Artemis" | "Athena" | "Demeter" | "Hephaestus" | "Hera" | "Hermes" | "Hestia" | "Poseidon" | "Zeus"`
  - `type Letter = "A" | "B" | "C" | "D" | "E" | "F"`
  - `type FactionName = "Orpheans" | "Hippocreneans" | "Ichthyans" | "Kriosians"`
  - `interface God { name: GodName; summary: string; power: string }`
  - `interface Faction { name: FactionName; colour: string; symbol: string }` — `colour` is a plain word ("orange", "blue", "magenta", "green") the page maps to Tailwind classes.
  - `interface PlacedGod { position: number; letter: Letter; tokens: [number, number]; god: God }` — `position` is 1-based.
  - `interface SavedState { playerCount: PlayerCount; gods: GodName[]; firstPlayer: FactionName; rejected: FactionName[]; mode: "random" | "first-game" }`
  - `const GODS: God[]` (12, alphabetical), `const FACTIONS: Faction[]` (4, order above), `const LETTER_TOKENS: Record<Letter, [number, number]>`, `const FIRST_GAME_GODS: Record<PlayerCount, GodName[]>`
  - `godCountFor(p: PlayerCount): number`
  - `drawGods(p: PlayerCount, rng?: () => number): GodName[]`
  - `placeGods(names: GodName[]): PlacedGod[]`
  - `drawFaction(exclude: FactionName[], rng?: () => number): FactionName`
  - `buildChecklist(p: PlayerCount, gods: GodName[]): string[]`
  - `parseSaved(raw: string | null): SavedState | null`
  - `rng` defaults to `Math.random`.

- [ ] **Step 1: Add the test script and tsconfig flag**

`package.json` scripts: `"test": "node --test \"src/**/*.test.ts\""`. Run `npm install` if `node_modules` is missing.

- [ ] **Step 2: Write the failing tests in `setup.test.ts`**

Use `node:test` + `node:assert/strict`; `import { ... } from "./setup.ts"`. Seeded RNG helper for determinism: a simple LCG `(seed) => () => number in [0,1)`.

```ts
test("GODS has the 12 gods, unique, each with summary and power", ...)
  // GODS.length === 12; new Set(names).size === 12; every summary/power non-empty;
  // every power starts with its summary

test("godCountFor", ...)  // 2→4, 3→5, 4→6

test("drawGods returns the right number of unique known gods", ...)
  // for p of [2,3,4], 200 seeded runs: length === godCountFor(p), no duplicates, all in GODS

test("drawGods can produce every god", ...)
  // union over 200 runs with p=4 has size 12

test("placeGods assigns letters and tokens in order", ...)
  // placeGods(["Poseidon","Artemis","Zeus","Hermes","Demeter","Athena"]) →
  // positions 1..6, letters A..F, tokens [10,7],[8,6],[7,5],[6,4],[12,8],[10,5];
  // result[0].god.name === "Poseidon"

test("FIRST_GAME_GODS matches the rulebook", ...)
  // 2: ["Poseidon","Artemis","Zeus","Hermes"]
  // 3: [...2p, "Demeter"]
  // 4: [...2p, "Demeter", "Athena"]

test("drawFaction never returns an excluded faction", ...)
  // exclude ["Orpheans","Ichthyans"], 200 seeded runs → always Hippocreneans or Kriosians, both seen
  // exclude 3 factions → always the remaining one

test("drawFaction throws when all factions are excluded", ...)

test("buildChecklist — 2 players", ...)
  // buildChecklist(2, ["Poseidon","Artemis","Zeus","Hermes"]) deepEquals the exact 2p list below

test("buildChecklist — 3 players, no conditional supplies", ...)
  // gods ["Apollo","Ares","Athena","Demeter","Hestia"] → base 3p lines only

test("buildChecklist — 4 players with Hephaestus, Hera, Aphrodite", ...)
  // foundation line names "Hephaestus, Hera" in draw order; silver spare line present; no bronze spare line

test("parseSaved rejects bad input", ...)
  // null, "not json", "{}", unknown god name, unknown faction, playerCount 5,
  // 3 gods for playerCount 2, duplicate gods, firstPlayer listed in rejected → all null

test("parseSaved accepts a valid state", ...)
  // JSON.stringify of a valid SavedState round-trips deepEqual
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — cannot find module `./setup.ts`.

- [ ] **Step 4: Implement `setup.ts`**

`drawGods`: Fisher–Yates over `GODS` names using `rng`, take `godCountFor(p)`. `drawFaction`: pick uniformly from `FACTIONS` minus `exclude` using `rng`; throw `Error("No factions left")` if none.

`GODS[].power` is the rulebook Lexicon text verbatim (spec "God data" section lists the opening sentence; full texts below). `summary` is the first sentence of `power`.

- Aphrodite: "After you dedicate a temple to Aphrodite, gain a silver glory token at the end of the game if your Aphrodite temple is the tallest temple in the region. If your Aphrodite temple is not the single tallest temple in the region at the end of the game, you gain nothing more. That silver glory token is not awarded to another player. Glory tokens on the region still follow normal scoring rules at the end of the game. If the Aphrodite stone is taken by the power of Ares, the temple is no longer dedicated to Aphrodite, and it cannot earn that silver glory token, even if it remains the tallest."
- Apollo: "When you dedicate a temple to Apollo, at the end of your turn draw 7 stones instead of 5. If you cannot draw the full 7 stones, you trigger the game end."
- Ares: "When you dedicate a temple to Ares, remove the god stone from the top of another player's temple in the same region and immediately place it in your bag. The owner of that temple may re-dedicate it on a later turn. Removing a god stone from another player's temple never causes that player to remove or lose their player stones and foundation stones that they played, or glory tokens that they gained, when they established, elevated, or dedicated that temple."
- Artemis: "When you dedicate a temple to Artemis, gain a bronze glory token from the supply if at least one other ship is in the same harbour. If there is more than one other ship in that harbour, you still gain only one bronze glory token."
- Athena: "When you dedicate a temple to Athena, you may swap the location of the Athena temple with one of your other temples on the same island. You must exchange the entire temple stack containing the Athena god stone with another complete temple stack on that island. You cannot swap the Athena temple into a region in which you do not already have a temple."
- Demeter: "When you dedicate a temple to Demeter, you may use any stones left in your hand (except god stones) to elevate one of your other temples anywhere on the board. You may only elevate the other temple using stones remaining in your hand, following all the usual Elevate rules. You cannot establish a temple, and you cannot dedicate a temple."
- Hephaestus: "When you dedicate a temple to Hephaestus, take a foundation stone from the supply and add it to the base of that temple."
- Hera: "When you dedicate a temple to Hera, take a foundation stone from the supply and put it in your bag. If you draw this foundation stone on a later turn, you may add it to the base of any temple you establish or elevate that turn."
- Hermes: "When you dedicate a temple to Hermes, do not return any leftover stones to your bag. Instead, immediately draw 2 additional stones from your bag and complete another Move and Build phase following the normal rules. Then complete the Draw phase as normal. If you cannot draw the full 2 additional stones, you trigger the game end, but you may finish this turn."
- Hestia: "When you dedicate a temple to Hestia, you may build the temple using player stones of 2 different ranks. If you dedicate a temple to Hestia when establishing a new temple, you may combine player stones of 2 different ranks. You may place player stones in any order. If you dedicate a temple to Hestia when elevating an existing temple, you may use player stones of the rank already in the temple and of one other rank. You must place the new stones on top of the existing stones (but under the god stone). If you elevate the temple again on a later turn, you may use player stones of either rank already in the temple, but not add stones of a third, different rank. The entire temple becomes the rank of the top-most player stone. Replace the cornice accordingly."
- Poseidon: "Before you dedicate a temple to Poseidon, you may move your ship to any harbour for free, then dedicate your temple in that region to Poseidon. If you have the Poseidon stone in your hand, you may choose to use the power of Poseidon this turn, move to any harbour for free (instead of your Move action), and then perform your Build action. You must dedicate that temple to Poseidon this turn. If you do not or cannot dedicate your temple to Poseidon, you cannot use the power."
- Zeus: "When you dedicate a temple to Zeus, add a foundation stone to each of your other temples on the same island. Take foundation stones from the supply and add one to the base of each of your other already established temples on the same island as the Zeus temple (but not the Zeus temple itself)."

`buildChecklist` exact copy, in this order (conditional lines only when they apply; `{gods}` = triggering gods in draw order, joined with ", "):

| Line | 2 players | 3 players | 4 players |
|---|---|---|---|
| 1 | `Gold glory tokens: 15 + A–D (9 tokens)` | `Gold glory tokens: 15 + A–E (11 tokens)` | `Gold glory tokens: all 13 (15 + A–F)` |
| 2 | `Krakens: block the harbours on both small islands (4 harbours)` | `Krakens: block the small island with the city space labelled "4" (2 harbours)` | *(omit)* |
| 3 | `No silver or bronze tokens under the gold tokens` | `Silver 6 / bronze 3 tokens beneath each gold token showing that icon` | same as 3p |
| 4 | `God stones: 3 per god — 2 on the higher-value token's region, 1 on the lower` | `God stones: 4 per god — 2 on each region with that god's letter` | same as 3p |
| 5 (if Hephaestus/Hera/Zeus) | `Foundation stones supply beside the board ({gods})` | ← | ← |
| 6 (if Aphrodite) | `Spare silver glory tokens supply beside the board (Aphrodite)` | ← | ← |
| 7 (if Artemis) | `Spare bronze glory tokens supply beside the board (Artemis)` | ← | ← |

`parseSaved`: `JSON.parse` in try/catch; return `null` unless every field is valid per the Review Focus #1 list.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test` → all pass. Run: `npx tsc --noEmit` → no errors.

- [ ] **Step 6: Commit**

```bash
git add src/app/for-the-gods/setup.ts src/app/for-the-gods/setup.test.ts package.json tsconfig.json
git commit -m "feat(for-the-gods): add setup data and randomizer logic"
```

---

### Task 2: Page and home card

**Files:**
- Create: `src/app/for-the-gods/page.tsx`
- Modify: `src/app/page.tsx` (add a third card after Aqua Garden: title "For the Gods!", text "Randomize setup for a new For the Gods! game.", `href="/for-the-gods"`, same card markup as the others)

**Interfaces:**
- Consumes: everything listed under Task 1 → Produces.
- localStorage key: `"for-the-gods-state"` holding `JSON.stringify(SavedState)`; separate key `"for-the-gods-players"` holding the selected player count when no result exists.

- [ ] **Step 1: Build the page**

Structure (top to bottom), mirroring `railroad-tiles/page.tsx`:
1. Back to Home link; title "For the Gods!"; subtitle "Setup Randomizer".
2. Controls: player-count segmented buttons 2 / 3 / 4 (default 3); **Randomize** (`drawGods` + `drawFaction([])`, mode "random"); **First game** (`FIRST_GAME_GODS[p]` + `drawFaction([])`, mode "first-game"). Changing player count clears the result and removes `for-the-gods-state`.
3. Results (only when a valid state exists):
   - "First player" card: faction name, colour swatch, symbol word. **Reroll** button: adds current faction to `rejected`, calls `drawFaction([...rejected, current])`; disabled when `rejected.length === 3`. Show helper text "Not in play? Reroll."
   - "Gods" grid: one card per `placeGods(gods)` item: `#position`, large letter badge, `tokens[0] & tokens[1]`, god name, `summary`; clicking opens the modal. When mode is "first-game", show a "Recommended first game" badge above the grid.
   - "Setup checklist": `buildChecklist(p, gods)` as a list.
4. Empty state when no result (dashed box, "Click **Randomize** to set up your game!").
5. "All Gods (12)" reference grid; each is a button opening the modal.
6. Modal: god name + full `power`; closes on backdrop click, X button, Escape.

Load state with `parseSaved(localStorage.getItem(...))` inside `useEffect`; on `null`, remove the key.

- [ ] **Step 2: Lint, test and build**

Run: `npm run lint` → no errors. Run: `npm test` → pass. Run: `npm run build` → succeeds, route `/for-the-gods` listed.

- [ ] **Step 3: Browser check**

Start `npm run dev`; with Playwright (preinstalled; `require('playwright')`, `chromium.launch()`), at `http://localhost:4000/for-the-gods`:
- Home page shows 3 cards; the new one navigates to `/for-the-gods`.
- Select 2 → Randomize → 4 god cards lettered A–D; checklist contains `God stones: 3 per god`.
- Select 4 → result cleared; Randomize → 6 cards A–F.
- Reroll 3 times → button disabled; shown faction never repeats in that round.
- First game at 3 players → Poseidon, Artemis, Zeus, Hermes, Demeter; checklist contains the foundation line naming Zeus and the bronze spare line.
- Reload → same result shown; no hydration warning in console.
- Set `localStorage["for-the-gods-state"] = "{bad"` and reload → empty state, no errors.
- Click a god in "All Gods" → modal with full power; Escape closes it.

- [ ] **Step 4: Commit**

```bash
git add src/app/for-the-gods/page.tsx src/app/page.tsx
git commit -m "feat(for-the-gods): add setup randomizer page and home card"
```
