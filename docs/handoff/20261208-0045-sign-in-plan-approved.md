# Handoff: Google sign-in plan approved, not built yet

## 1. Goal

Put the whole randomizer site, every page and every `public/` image, behind Google sign-in limited
to a few friends' emails. The reason is that the For the Gods! page shows god symbols cropped from
the publisher's rulebook. The For the Gods! randomizer itself is already done. See the earlier
handoff, `docs/handoff/20261207-1216-for-the-gods-and-sign-in.md`.

## 2. Where we are

- The design (`docs/superpowers/specs/2026-12-07-google-sign-in-allowlist-design.md`) is approved.
- The implementation plan (`docs/superpowers/plans/2026-12-07-google-sign-in-allowlist.md`) is
  written, pushed and **approved by the user**, additions included (see section 6).
- **No code has been written yet.** Next is executing the plan.
- No pull request is open.
- On resume, HEAD will be one commit ahead of the `head` in the pasty below. That extra commit is this
  handoff file, and that is expected.

## 3. Done this session

- `f8a7dda`: implementation plan for the Google sign-in allowlist

## 4. In progress

Nothing half-done. There is no WIP commit.

## 5. Next steps

1. Execute the plan with **superpowers:subagent-driven-development**, a method the user already
   chose. A Sonnet subagent (or Haiku for trivial pieces) implements each task. Opus reviews each
   task before the next starts, then reviews the whole branch at the end. Do not ask the user to
   choose the execution method again.
   - Task 1: `isEmailAllowed` in `src/lib/allowlist.ts`, with 7 tests
   - Task 2: next-auth install, `src/auth.ts`, auth route, `src/proxy.ts`, and the gate check script
     run against the dev server
   - Task 3: `/signin` page, sign-out button on the home page, and the Playwright check
   - Task 4: `docs/auth-setup.md`, final `npm test` and build, then push
2. Report to the user, then ask whether to open a pull request for `claude/awesome-ramanujan-7ajyed`.
3. The user does the one-time setup: Google OAuth client, the four Vercel env vars, redeploy. The
   user then confirms that real Google sign-in works. It can't be tested from a cloud container.
4. Optional: fix `npm run lint`, which was already broken before this work (see section 9).

## 6. Decisions and why

- **Branch:** the user explicitly allowed committing and pushing to `claude/awesome-ramanujan-7ajyed`,
  even though this cloud session's assigned branch was `claude/intelligent-hawking-3j9hid`. That
  branch is an ancestor of the current HEAD and was left untouched. A new session may be assigned
  yet another branch. Keep using `claude/awesome-ramanujan-7ajyed` only if the user confirms again
  in that session, since the permission was given in this one.
- **Friends' accounts:** the user confirmed that all friends have Google accounts for their
  allowlisted addresses. The emailed-link fallback is not needed.
- **Additions to the spec, approved with the plan:**
  - `authorized` re-checks `ALLOWED_EMAILS` on every request, so a removed friend loses access
    after a redeploy, not when their 30-day session ends.
  - The proxy matcher does **not** exclude `_next/image`, so the image optimizer can't serve god
    symbols to signed-out visitors.
  - `next-auth` is pinned exactly to `5.0.0-beta.32`, because betas break between releases.
  - The generic error copy is "Sign-in didn't work. Please try again." for errors other than
    AccessDenied. The `/signin` heading is "Randomizer setup".
  - `callbackUrl` is passed through without extra validation. The default `redirect` callback of
    Auth.js (`@auth/core/lib/init.js`) already allows only the site's own origin. I verified this
    in the package source.
- **Verified in the next-auth beta.32 source:**
  - When `authorized` returns false, the user is redirected to `pages.signIn` with `callbackUrl`
    set to the full original href.
  - A refused sign-in lands on `pages.error` with `?error=AccessDenied`.
  - The Google profile has `email_verified: boolean`.
- **Not verified:** that `export { auth as proxy } from "@/auth"` works with Next 16's `proxy.ts`.
  The gate check in Task 2 will show it.
- **Testing signed-in states without Google:** the plan mints session cookies with `encode` from
  `next-auth/jwt` (salt `authjs.session-token`, cookie `authjs.session-token` on http localhost),
  using the same `AUTH_SECRET` as the dev server.

## 7. Ideas and proposals not yet acted on

- A signed-in user who visits `/signin` still sees the button rather than being sent home. This is
  harmless, so it was left out (YAGNI).
- Items carried over from the earlier handoff:
  - Next's built JS still contains the god power text and stays reachable without sign-in. This
    was accepted.
  - Minor `setup.ts` points were left as they are.

## 8. Open questions for the user

- Open a pull request for `claude/awesome-ramanujan-7ajyed` once sign-in is built?

## 9. Environment and gotchas

- `node_modules` is not installed in a fresh container. Task 2 Step 1 runs `npm ci`. Run
  `npm ci` before `npm test` if needed earlier.
- `npm run dev` serves on port 4000. `npm test` currently runs 14 tests and will run 21 after
  Task 1.
- `npm run lint` crashes with a circular FlatCompat config error. It was already broken at
  `cefec18`. Don't use it as a gate.
- Env vars, by name only: `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`,
  `ALLOWED_EMAILS`. The plan uses dummy values for local checks.
- Running a production build locally with `next start` needs `AUTH_TRUST_HOST=true`. Vercel
  doesn't.
- The plan's scratch scripts live in the session scratchpad. A new session gets a different
  scratchpad path, so adjust the paths in the plan's Task 2 and Task 3 steps.

## 10. Files

- `docs/superpowers/specs/2026-12-07-google-sign-in-allowlist-design.md`: the spec
- `docs/superpowers/plans/2026-12-07-google-sign-in-allowlist.md`: the plan
- Files the plan will create:
  - `src/lib/allowlist.ts`, `src/lib/allowlist.test.ts`
  - `src/auth.ts`, `src/proxy.ts`, `src/app/api/auth/[...nextauth]/route.ts`
  - `src/app/signin/page.tsx`
  - `docs/auth-setup.md`
- File the plan will modify: `src/app/page.tsx`

## 11. Not committed (local only)

- A throwaway next-auth install used to read its source. It is in the session scratchpad
  (`.../scratchpad/na`), and nothing in it is needed.
- `.superpowers/` (excluded via the local-only `.git/info/exclude`) may still exist from an earlier
  session. Nothing in it is needed.
- No stashes. No uncommitted changes.

## 12. Continue

```
SESSION RESUME
repo: https://github.com/xpoko/randomizer   (local path last seen: /home/user/randomizer)
branch: claude/awesome-ramanujan-7ajyed   head: f8a7dda   pushed: yes
handoff: docs/handoff/20261208-0045-sign-in-plan-approved.md
next: Execute docs/superpowers/plans/2026-12-07-google-sign-in-allowlist.md with subagent-driven development (Sonnet/Haiku implement, Opus reviews), starting at Task 1.
Instructions: git fetch origin; check out claude/awesome-ramanujan-7ajyed; git pull --ff-only; read the handoff file fully; confirm the next step with the user, then continue.
```
