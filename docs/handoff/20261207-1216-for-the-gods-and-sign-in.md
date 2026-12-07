# Handoff — For the Gods! randomizer done; Google sign-in designed, not built

## 1. Goal

Add a setup randomizer for the board game **For the Gods!** (Mighty Boards, 2026) to this Next.js
randomizer app, alongside Railroad Tiles and Aqua Garden. Then put the whole site behind a
low-key **Google sign-in limited to a few friends' emails**, because the page now shows god
symbols cropped from the publisher's rulebook.

## 2. Where we are

- The For the Gods! page is **built, reviewed and pushed** on branch `claude/awesome-ramanujan-7ajyed`.
- The god symbol icons are **built and pushed**.
- Google sign-in is **designed and approved by the user, not built**. The user chose to wrap up
  before building it.
- **No pull request** has been opened (the user hasn't asked for one).
- On resume, HEAD will be one commit ahead of the `head` in the pasty below. That extra commit is
  this handoff file, and that is expected.

## 3. Done this session

- `05cfbc1` — design note for the For the Gods randomizer
- `33d3409` — implementation plan
- `14643d9` — `setup.ts` with the game data and logic, plus `node --test` unit tests
- `db4d74a` — faction symbol wording and a test-script warning fix
- `b2cddce` — `/for-the-gods` page and a home-page card
- `201da71` — fix: a pending draw is cancelled when the player count changes
- `5e8c555` — final-review fixes:
  - test script works on both Node 22 and 24
  - Hermes and Hera summaries
  - darker faction swatches
  - "Gold" label on token values
  - home grid has 3 columns on large screens
  - modal id renamed
  - `engines` set to Node >=22.18
- `19416df` — 12 god symbol PNGs in `public/for-the-gods/gods/`, shown on the cards, in the modal and in the All Gods list
- `61dfb74` — design for Google sign-in with an email allowlist (approved)

## 4. In progress

Nothing half-done. There is no WIP commit.

## 5. Next steps

1. Write the implementation plan for `docs/superpowers/specs/2026-12-07-google-sign-in-allowlist-design.md`.
   It should go in `docs/superpowers/plans/`. The user's preferences: Sonnet or Haiku subagents
   write the code, and Opus reviews it.
2. Build it. Key points:
   - Use `next-auth@5` beta (5.0.0-beta.32 at the time of writing; its peer range includes Next 16) with the Google provider and JWT sessions.
   - Gate requests in `proxy.ts` (Next 16's name for middleware).
   - Add a `/signin` page and a "Sign out" link on the home page.
   - Unit-test the allowlist check.
   - Run a browser check that signed-out requests to `/`, `/for-the-gods` and `/for-the-gods/gods/zeus.png` are redirected to `/signin`.
   - Write `docs/auth-setup.md`.
3. The user does the one-time setup: create a Google OAuth client, then set `AUTH_SECRET`,
   `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` and `ALLOWED_EMAILS` in Vercel, and redeploy. Then the user
   confirms that the real Google sign-in works. It can't be tested from a cloud container.
4. Ask the user whether to open a pull request for the branch.
5. Optionally fix `npm run lint` (see section 9).

## 6. Decisions and why

**Scope (user's decisions):**
- The tool covers gods, first player and a supply checklist.
- Assigning factions to players is out of scope, because factions are cosmetic.
- Placing gold tokens on map regions is out of scope. The rulebook doesn't name the regions, and the face-down draw at the table is already random.

**First player (user's decision):**
- First player is called out as a faction, with a Reroll button for factions not in play.
- My call: a reroll skips factions already rejected that round, which keeps the draw uniform among factions in play. Reroll is disabled after 3 rejections.

**Player count (my call):** changing the player count clears the current result, because a draw for one count is wrong for another.

**Code structure (deviation, approved with the plan):**
- Data and logic live in `src/app/for-the-gods/setup.ts`, separate from the page, so they can be unit-tested.
- `tsconfig` has `allowImportingTsExtensions` set so the tests can import `./setup.ts`.

**Tests:**
- Tests use the test runner built into Node with native type stripping: `node --test --no-warnings=MODULE_TYPELESS_PACKAGE_JSON "src/**/*.test.ts"`.
- This needs Node >=22.18, which is now in `engines`.
- `--experimental-default-type` was tried and dropped, because it is a bad option on Node 24.

**God summaries:**
- The summary is the first sentence of the rulebook's Lexicon text.
- Hermes and Hera use the first two sentences, because the first sentence alone hides the benefit.

**Icons (user chose symbols over portraits):**
- Cropped at 600 dpi from rulebook pp.7–8, as 128×128 white circles with a transparent outside.
- The user was told this is Mighty Boards' art and that the rulebook forbids reproduction without authorisation. That is the reason for adding sign-in.

**Sign-in (user's decisions):**
- Google sign-in with an allowlist; the user chose option 1 of 3.
- Hosting is Vercel.
- My call: the whole site goes behind sign-in, including `public/` images.
- The allowlist lives in a Vercel env var, not in the repo.

## 7. Ideas and proposals not yet acted on

- **Fallback if friends lack Google accounts:** emailed sign-in links via a mail service such as Resend. This needs a verified domain.
- **Minor code points left as-is,** none of which a user would notice:
  - mutable exported arrays in `setup.ts`
  - no input guard in `placeGods`
  - `parseSaved` doesn't check that "first-game" mode holds the first-game gods
  - no test of how evenly the random draws are distributed
- **Built JavaScript stays reachable without sign-in.** Next's JS files would still contain the god power text. Accepted as low key enough.

## 8. Open questions for the user

- Open a pull request for `claude/awesome-ramanujan-7ajyed`?
- Do all the friends have Google accounts for their listed addresses? If not, switch the sign-in design to emailed links.

## 9. Environment and gotchas

- **Dev server:** `npm run dev` serves on port 4000. Also available: `npm test` (14 tests), `npm run build`.
- **`npm run lint` crashes.** The ESLint FlatCompat config hits a circular-config error. It was already broken at `cefec18`, before this session.
- **Rulebook PDF:** https://gamers-hq.de/media/pdf/4d/d4/c4/forthegods_rulebook.pdf. Cloud sessions can't reach that host by default. This session created a personal cloud environment called **"randomizer"** that allows gamers-hq.de; use it if the PDF is needed again.
- **Future sign-in env vars (names only):** `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `ALLOWED_EMAILS`.

## 10. Files

- `src/app/for-the-gods/setup.ts`, `src/app/for-the-gods/setup.test.ts`, `src/app/for-the-gods/page.tsx`
- `public/for-the-gods/gods/*.png` (12 files)
- `src/app/page.tsx` (home card, 3-column grid)
- `package.json` (test script, engines), `tsconfig.json` (allowImportingTsExtensions)
- `docs/superpowers/specs/2026-12-06-for-the-gods-randomizer-design.md`
- `docs/superpowers/plans/2026-12-06-for-the-gods-randomizer.md`
- `docs/superpowers/specs/2026-12-07-google-sign-in-allowlist-design.md`

## 11. Not committed (local only)

- `.superpowers/` is a scratch folder holding an icons report and a screenshot. It's excluded through `.git/info/exclude`, which itself is local only. Nothing in it is needed.
- No stashes. No uncommitted changes.

## 12. Continue

```
SESSION RESUME
repo: https://github.com/xpoko/randomizer   (local path last seen: /home/user/randomizer)
branch: claude/awesome-ramanujan-7ajyed   head: 61dfb74   pushed: yes
handoff: docs/handoff/20261207-1216-for-the-gods-and-sign-in.md
next: Write the implementation plan for docs/superpowers/specs/2026-12-07-google-sign-in-allowlist-design.md, then build it (Sonnet/Haiku implement, Opus reviews).
Instructions: git fetch origin; check out claude/awesome-ramanujan-7ajyed; git pull --ff-only; read the handoff file fully; confirm the next step with the user, then continue.
```
