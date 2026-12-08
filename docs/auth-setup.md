# Sign-in setup

The site is behind Google sign-in. Only email addresses on the allowlist can get in. These are the one-time steps.

1. In Google Cloud Console, create an OAuth client of type "Web application". Add these authorised redirect URIs:
   - `https://<your-domain>/api/auth/callback/google`
   - `http://localhost:4000/api/auth/callback/google`

   Every hostname you will share needs its own redirect URI: the `*.vercel.app` production URL, `www` versus the apex domain, and any custom domain.

   Set the OAuth consent screen to External. This works for personal Gmail accounts. The Branding page asks for an app name, a user support email and a developer contact email.

   A new External app starts in "Testing" status, and only listed test users can sign in. Everyone else sees Google's "Access blocked" page. In Google Auth Platform → Audience, either click **Publish app**, or stay in Testing and add every allowed address (including your own) under **Test users**. Testing allows at most 100 users. Publishing needs no Google review here, because the app only asks for the basic scopes (openid, email, profile). Don't upload an app logo, since that triggers brand verification.
2. Generate `AUTH_SECRET` with `npx auth secret` or `openssl rand -base64 33`.
3. In Vercel, go to Project → Settings → Environment Variables. Set `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and `ALLOWED_EMAILS` (comma-separated email addresses). Set all four for the Production environment. Preview deployments won't sign in unless their URL is also registered as a redirect URI, so Preview is optional. Then redeploy.

   Each `ALLOWED_EMAILS` entry must be the exact address of the friend's Google account. Aliases and `googlemail.com` variants are not treated as the same address. The case doesn't matter.
4. For local development, put the same four variables in `.env.local`. That file is git-ignored.
5. To add or remove a friend, edit `ALLOWED_EMAILS` and redeploy. A removed friend is signed out on their next page load.

Running a production build locally with `next start -p 4000` (the registered local redirect URI uses port 4000) needs `AUTH_TRUST_HOST=true`. Setting `AUTH_URL` to the site's URL is an alternative. Vercel and `next dev` don't need it. On any other host, sign-in fails without this setting, and everyone is locked out.
