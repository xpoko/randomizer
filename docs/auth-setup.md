# Sign-in setup

The site is behind Google sign-in. Only email addresses on the allowlist can get in. These are the one-time steps.

1. In Google Cloud Console, create an OAuth client of type "Web application". Add these authorised redirect URIs:
   - `https://<your-domain>/api/auth/callback/google`
   - `http://localhost:4000/api/auth/callback/google`

   Set the OAuth consent screen to External. This works for personal Gmail accounts.
2. Generate `AUTH_SECRET` with `npx auth secret` or `openssl rand -base64 33`.
3. In Vercel, go to Project → Settings → Environment Variables. Set `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and `ALLOWED_EMAILS` (comma-separated email addresses). Then redeploy.
4. For local development, put the same four variables in `.env.local`. That file is git-ignored.
5. To add or remove a friend, edit `ALLOWED_EMAILS` and redeploy. A removed friend is signed out on their next page load.

Running a production build locally with `next start` needs `AUTH_TRUST_HOST=true`. Vercel and `next dev` don't need it. On any other host, sign-in fails without this setting, and everyone is locked out.
