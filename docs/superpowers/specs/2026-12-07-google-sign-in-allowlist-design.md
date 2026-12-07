# Google sign-in with an email allowlist (design)

## Intent

Keep the randomizer site low key: only a few friends, listed by email, can open it. This matters
most for the For the Gods! page, which now shows god symbols cropped from the publisher's rulebook.

## Decisions

- **Hosting:** Vercel (user).
- **Who gets in:** a few friends listed by email (user).
- **Method:** Sign in with Google, accepted only if the Google account's verified email is on the
  allowlist (user picked option 1).
- **Scope:** the whole site sits behind sign-in, including `public/` images (my call: simpler, and
  nothing is left exposed by accident).

## Approaches considered

1. **Google sign-in + allowlist** — chosen. Real identity check, free, no domain or mail service,
   no database (signed JWT session cookie). Requires friends to have a Google account for the listed
   address.
2. Emailed sign-in link — works with any address, but needs a mail service (e.g. Resend) with a
   verified domain, plus more code. Fallback if some friends don't use Google.
3. Email + shared passcode — no outside service, but the email isn't verified; really a shared
   password.

## Design

- **Library:** Auth.js (`next-auth@5` beta; its peer range includes Next 16) with the Google
  provider and JWT sessions. No database.
- **Allowlist:** Vercel environment variable `ALLOWED_EMAILS`, comma-separated, compared
  case-insensitively after trimming. Never committed to the repo. Sign-in is refused unless the
  Google profile's email is verified and on the list. An empty or missing list lets nobody in.
- **Gate:** Next 16 `proxy.ts` (Next 16's name for middleware) runs Auth.js on every request except
  `/api/auth/*`, `/signin`, Next's static build assets and the favicon. Signed-out requests are
  redirected to `/signin`.
- **Sign-in page (`/signin`):** styled like the rest of the site; one "Sign in with Google" button.
  If Google sign-in succeeds but the email isn't allowed, it shows "This account isn't on the
  list." No list of allowed emails is ever shown.
- **Sign out:** a small "Sign out" link on the home page.
- **Secrets / settings (set by the user in Vercel and in a local `.env.local`, never committed):**
  `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `ALLOWED_EMAILS`.
- **Docs:** a short `docs/auth-setup.md` with the user's one-time steps: create the Google OAuth
  client (redirect URIs `https://<your-domain>/api/auth/callback/google` and
  `http://localhost:4000/api/auth/callback/google`), generate `AUTH_SECRET`, set the four variables
  in Vercel, redeploy.

## Testing

- Unit test (node --test) for the allowlist check: case/whitespace handling, empty list, unverified
  email refused.
- Browser check with no session: `/`, `/for-the-gods` and `/for-the-gods/gods/zeus.png` all
  redirect to `/signin`; `/signin` renders without errors.
- The real Google round trip can't be tested from this environment (no Google client); the user
  confirms it after setting the Vercel variables.

## Not included

- Per-friend roles, an admin screen, or editing the list from the site (edit the Vercel variable
  and redeploy).
- Protecting Next's built JavaScript files, which contain the god power text (not the images).
  Low key enough for this purpose.
