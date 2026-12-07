# Google Sign-in with an Email Allowlist Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the whole randomizer site behind Google sign-in, so that only people whose verified Google email is in `ALLOWED_EMAILS` can open any page or image.

**Architecture:** A pure `isEmailAllowed` helper holds the allowlist rule and is unit-tested with `node --test`. Auth.js v5 (`src/auth.ts`) uses that rule in two places: in the `signIn` callback, when someone signs in, and in the `authorized` callback, on every request. Next 16's `src/proxy.ts` runs `auth` on every path except the auth API, `/signin`, `_next/static` and the favicon. A server-rendered `/signin` page has the Google button, and the home page gets a "Sign out" button.

**Tech Stack:** Next 16.1 (App Router, `proxy.ts`), React 19, Tailwind 4, `next-auth@5.0.0-beta.32` (Google provider, JWT sessions), `node:test`, Playwright (pre-installed) for the browser check.

**Spec:** `docs/superpowers/specs/2026-12-07-google-sign-in-allowlist-design.md`

## Global Constraints

- `next-auth` pinned exactly to `5.0.0-beta.32` (no caret: betas break between releases).
- Settings come from env only: `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `ALLOWED_EMAILS`. No real value is ever committed. `.env*.local` is already in `.gitignore`.
- `ALLOWED_EMAILS` is comma-separated. Entries are compared case-insensitively after trimming. An empty or missing list lets nobody in.
- Sign-in is refused unless the Google profile's `email_verified` is `true` and its email is on the list.
- Sessions are JWT only, with no database and no adapter.
- Signed-out requests are redirected to `/signin`.
- `/signin` never shows the allowed emails.
- The refused-account copy is exactly: `This account isn't on the list.`
- Node >= 22.18. The tests run with `npm test`, whose glob `src/**/*.test.ts` already picks up new test files. Test files import siblings with the `.ts` extension.
- The dev server runs on port 4000 (`npm run dev`).
- `npm run lint` is already broken (a circular FlatCompat config). Don't fix it here, and don't use it as a gate.
- All work goes on branch `claude/awesome-ramanujan-7ajyed`. The user has allowed pushing there.

## Review Focus

1. **Deep link before sign-in.** A friend opens a shared `/for-the-gods` link while signed out. They should land back on `/for-the-gods` after signing in, not on `/`. The redirect must carry `callbackUrl` (Task 2 check), and the sign-in form must pass it to `signIn` as `redirectTo` (Task 3).
2. **Friend removed from the list.** After `ALLOWED_EMAILS` changes and the site is redeployed, a removed friend with a still-valid 30-day session cookie must be redirected to `/signin` on their next request. `authorized` re-checks the list on every request (Task 2 check, using a minted cookie).
3. **Messy `ALLOWED_EMAILS`.** Spaces, mixed case, trailing commas and blank entries must not break matching. A blank entry must never let in a missing or empty email. One address must not match as a substring of another (Task 1 tests).
4. **Image optimizer side door.** `/_next/image?url=/for-the-gods/gods/zeus.png&w=128&q=75` must redirect when signed out, like the PNG itself. So the matcher must **not** exclude `_next/image` (Task 2 check).
5. **Auth errors other than AccessDenied, and missing config.** If the user cancels at Google or the setup is wrong, `/signin?error=<anything else>` shows a generic message and the button again. A deploy without `AUTH_SECRET` must fail closed: no page or image is served (Task 3 page, Task 2 check).

---

### Task 1: Allowlist rule

**Files:**
- Create: `src/lib/allowlist.ts`
- Test: `src/lib/allowlist.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `isEmailAllowed(email: string | null | undefined, emailVerified: boolean | null | undefined, rawList: string | undefined): boolean`. It is pure, with no imports and no `process.env` reads (the caller passes `rawList`).

- [ ] **Step 1: Write the failing tests** in `src/lib/allowlist.test.ts` (`import test from "node:test"`, `import assert from "node:assert/strict"`, `import { isEmailAllowed } from "./allowlist.ts"`):

```ts
test("allows a verified email on the list", () => {
  assert.equal(isEmailAllowed("friend@example.com", true, "friend@example.com"), true);
});
test("ignores case and whitespace in list and email", () => {
  assert.equal(isEmailAllowed(" Friend@Example.com ", true, " a@x.com ,  FRIEND@example.COM "), true);
});
test("refuses an unverified or unknown-verification email", () => {
  assert.equal(isEmailAllowed("friend@example.com", false, "friend@example.com"), false);
  assert.equal(isEmailAllowed("friend@example.com", undefined, "friend@example.com"), false);
  assert.equal(isEmailAllowed("friend@example.com", null, "friend@example.com"), false);
});
test("empty, blank or missing list lets nobody in", () => {
  for (const raw of [undefined, "", "   ", " , ,, "]) {
    assert.equal(isEmailAllowed("friend@example.com", true, raw), false);
  }
});
test("missing or empty email never matches, even with blank entries", () => {
  for (const email of [null, undefined, "", "   "]) {
    assert.equal(isEmailAllowed(email, true, "friend@example.com, ,"), false);
  }
});
test("an email not on the list is refused", () => {
  assert.equal(isEmailAllowed("other@example.com", true, "friend@example.com,a@x.com"), false);
});
test("no substring or prefix matching", () => {
  assert.equal(isEmailAllowed("end@example.com", true, "friend@example.com"), false);
  assert.equal(isEmailAllowed("friend@example.co", true, "friend@example.com"), false);
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm test`
Expected: the new file fails because `./allowlist.ts` can't be found. The existing 14 tests still pass.

- [ ] **Step 3: Implement `isEmailAllowed` in `src/lib/allowlist.ts`**

Split `rawList` on `,`, trim and lowercase each entry, and drop empty entries. Then return `emailVerified === true` and the trimmed, lowercased email is non-empty and is an exact member of the list.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm test`
Expected: all tests pass (14 old + 7 new = 21).

- [ ] **Step 5: Commit**

```bash
git add src/lib/allowlist.ts src/lib/allowlist.test.ts
git commit -m "Add email allowlist rule for sign-in"
```

---

### Task 2: Auth.js config, auth route and proxy gate

**Files:**
- Modify: `package.json`, `package-lock.json` (add `"next-auth": "5.0.0-beta.32"` to `dependencies`)
- Create: `src/auth.ts`
- Create: `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/proxy.ts`
- Scratch (not committed): `/tmp/claude-0/s/084316551361/scratchpad/check-gate.mjs`

**Interfaces:**
- Consumes: `isEmailAllowed` from Task 1 (import as `@/lib/allowlist`).
- Produces: from `src/auth.ts`, `export const { handlers, auth, signIn, signOut } = NextAuth({...})`. Task 3 uses `signIn("google", { redirectTo })` and `signOut({ redirectTo: "/signin" })`.

- [ ] **Step 1: Install dependencies**

Run: `npm ci && npm install --save-exact next-auth@5.0.0-beta.32`
Expected: `package.json` has `"next-auth": "5.0.0-beta.32"`, and npm reports no peer-dependency error.

- [ ] **Step 2: Write `src/auth.ts`**

Call `NextAuth` with:
- `providers: [Google]`, imported from `next-auth/providers/google`. It reads `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` itself.
- `session: { strategy: "jwt" }`
- `pages: { signIn: "/signin", error: "/signin" }`. With this, a refused sign-in lands on `/signin?error=AccessDenied`.
- `callbacks.signIn({ account, profile })`: return `account?.provider === "google" && isEmailAllowed(profile?.email, profile?.email_verified, process.env.ALLOWED_EMAILS)`.
- `callbacks.authorized({ auth })`: return `isEmailAllowed(auth?.user?.email, true, process.env.ALLOWED_EMAILS)`. Passing `true` is safe because verification was already checked at sign-in. The re-check on every request is what removes a friend after a redeploy (Review Focus 2).

- [ ] **Step 3: Write the route and the proxy**

`src/app/api/auth/[...nextauth]/route.ts`:
`import { handlers } from "@/auth"; export const { GET, POST } = handlers;`

`src/proxy.ts`:
```ts
export { auth as proxy } from "@/auth";
export const config = {
  matcher: ["/((?!api/auth|signin|_next/static|favicon.ico).*)"],
};
```
Do **not** add `_next/image` to the exclusions (Review Focus 4).

- [ ] **Step 4: Write the gate check script**

Write `/tmp/claude-0/s/084316551361/scratchpad/check-gate.mjs`. It uses Playwright's `request.newContext({ baseURL: "http://localhost:4000" })`, and every call uses `maxRedirects: 0`. To mint session cookies, it imports `encode` from `/home/user/randomizer/node_modules/next-auth/jwt.js` (absolute path, because the script lives outside the project) and calls `encode({ token: { email, name: "Test" }, secret: process.env.AUTH_SECRET, salt: "authjs.session-token" })`. Each cookie is sent as header `Cookie: authjs.session-token=<jwt>`. The script asserts:
- Signed out, each of `/`, `/for-the-gods`, `/for-the-gods/gods/zeus.png` and `/_next/image?url=%2Ffor-the-gods%2Fgods%2Fzeus.png&w=128&q=75`: status 307, the `Location` pathname is `/signin`, and `Location` has `callbackUrl` set.
- Signed out, `/for-the-gods`: the `callbackUrl` param's pathname is `/for-the-gods` (Review Focus 1).
- Cookie for `friend@example.com` (on the list): `/` and `/for-the-gods/gods/zeus.png` return 200.
- Cookie for `gone@example.com` (not on the list): `/` returns 307 to `/signin` (Review Focus 2).
- `/api/auth/providers` returns 200 JSON with a `google` key (the route is reachable while signed out).

The script prints `GATE OK` and exits 0 when every check passes. Otherwise it prints the failing check and exits 1.

- [ ] **Step 5: Run the gate check against the dev server**

Run, in the background:
```bash
AUTH_SECRET=test-secret-0123456789abcdef0123456789abcdef AUTH_GOOGLE_ID=dummy AUTH_GOOGLE_SECRET=dummy ALLOWED_EMAILS="friend@example.com" npm run dev
```
Once it serves on port 4000, run:
```bash
AUTH_SECRET=test-secret-0123456789abcdef0123456789abcdef node /tmp/claude-0/s/084316551361/scratchpad/check-gate.mjs
```
Expected: `GATE OK`. (`/signin` itself returns 404 until Task 3. That is expected and not checked here.)

- [ ] **Step 6: Check that a missing secret fails closed**

Restart the dev server without `AUTH_SECRET`, keeping the other three variables, and run `curl -s -o /dev/null -w "%{http_code}" http://localhost:4000/for-the-gods/gods/zeus.png`.
Expected: anything except `200` (Review Focus 5). Stop the server afterwards.

- [ ] **Step 7: Run unit tests and the build**

Run: `npm test && AUTH_SECRET=x npm run build`
Expected: all 21 tests pass and the build succeeds.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json src/auth.ts src/proxy.ts "src/app/api/auth/[...nextauth]/route.ts"
git commit -m "Gate the whole site behind Google sign-in with Auth.js"
```

---

### Task 3: Sign-in page and sign-out button

**Files:**
- Create: `src/app/signin/page.tsx`
- Modify: `src/app/page.tsx` (add sign-out above the card grid)
- Scratch (not committed): `/tmp/claude-0/s/084316551361/scratchpad/check-signin.mjs`

**Interfaces:**
- Consumes: `signIn` and `signOut` from `@/auth` (Task 2).
- Produces: the `/signin` route.

- [ ] **Step 1: Write `src/app/signin/page.tsx`**

It is a server component (no `"use client"`): `export default async function SignIn({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> })`.
- Read `error` and `callbackUrl`. If a value arrives as an array, take its first element. Use `"/"` when there is no `callbackUrl`. Don't validate it further: Auth.js's default `redirect` callback already limits it to the site's own origin.
- Layout: match the home page (`font-sans flex items-center justify-center min-h-screen p-8 bg-gray-50 dark:bg-gray-900`, a centred white/gray-800 `rounded-2xl` card with border, like the home cards). Heading: `Randomizer setup`.
- When `error === "AccessDenied"`, show `This account isn't on the list.` For any other non-empty `error`, show `Sign-in didn't work. Please try again.` Show either message in red text above the button.
- One `<form action={...}>` with an inline server action: `async () => { "use server"; await signIn("google", { redirectTo: callbackUrl }); }`. It has one submit button labelled `Sign in with Google`, styled blue like the home page's accents. Don't wrap `signIn` in try/catch: it signals a redirect by throwing.
- The page must not read `ALLOWED_EMAILS`.

- [ ] **Step 2: Add sign-out to `src/app/page.tsx`**

Above the grid, inside `<main>`, add a right-aligned `<form action={async () => { "use server"; await signOut({ redirectTo: "/signin" }); }}>`. It holds a `<button type="submit">` with the text `Sign out`, styled as a small link (`text-sm text-gray-500 dark:text-gray-400 hover:underline`). The page stays a server component.

- [ ] **Step 3: Write the sign-in check script**

Write `/tmp/claude-0/s/084316551361/scratchpad/check-signin.mjs`. It uses Playwright `chromium.launch()`, collects `console` messages of type `error` and `pageerror` events, and asserts:
- `/signin` loads with status 200. A button with the text `Sign in with Google` is visible, no `isn't on the list` text is shown, and the page doesn't contain `example.com` (the allowlist is never shown).
- `/signin?error=AccessDenied` shows `This account isn't on the list.`
- `/signin?error=Configuration` shows `Sign-in didn't work. Please try again.` and the button.
- With an allowed minted cookie (same `encode` approach as `check-gate.mjs`, added with `context.addCookies` for domain `localhost`), `/` shows a `Sign out` button. Clicking it ends on a URL whose pathname is `/signin`, and a fresh request to `/` then redirects to `/signin`.
- No console errors or page errors on any of the above.
- It saves `/tmp/claude-0/s/084316551361/scratchpad/signin.png` (deviceScaleFactor 1) for the reviewer to look at, then prints `SIGNIN OK`.

- [ ] **Step 4: Run both checks**

Start the dev server as in Task 2 Step 5. Then run `check-signin.mjs` and `check-gate.mjs`, each with the same `AUTH_SECRET`.
Expected: `SIGNIN OK` and `GATE OK`. Stop the server.

- [ ] **Step 5: Commit**

```bash
git add src/app/signin/page.tsx src/app/page.tsx
git commit -m "Add sign-in page and sign-out button"
```

---

### Task 4: Setup docs and final verification

**Files:**
- Create: `docs/auth-setup.md`

**Interfaces:**
- Consumes: the env variable names and routes from Tasks 2 and 3.
- Produces: nothing for code.

- [ ] **Step 1: Write `docs/auth-setup.md`**

A short numbered list of the user's one-time steps:
1. In Google Cloud Console, create an OAuth client of type "Web application". Its authorised redirect URIs are `https://<your-domain>/api/auth/callback/google` and `http://localhost:4000/api/auth/callback/google`. Set the consent screen to External, which works for personal Gmail accounts.
2. Generate `AUTH_SECRET` with `npx auth secret` or `openssl rand -base64 33`.
3. In Vercel → Project → Settings → Environment Variables, set `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and `ALLOWED_EMAILS` (comma-separated). Then redeploy.
4. For local dev, put the same four variables in `.env.local`, which is git-ignored.
5. To add or remove a friend, edit `ALLOWED_EMAILS` and redeploy. A removed friend is signed out on their next page load.

Also add one line saying that running a production build locally with `next start` needs `AUTH_TRUST_HOST=true`, while Vercel doesn't.

- [ ] **Step 2: Final verification**

Run: `npm test && AUTH_SECRET=x npm run build`
Expected: 21 tests pass and the build succeeds. `git status` shows no stray files (no `.env.local`, no scratch scripts).

- [ ] **Step 3: Commit and push**

```bash
git add docs/auth-setup.md
git commit -m "Add sign-in setup guide"
git push -u origin claude/awesome-ramanujan-7ajyed
```
