import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { isEmailAllowed } from "@/lib/allowlist";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google({ authorization: { params: { prompt: "select_account" } } })],
  session: { strategy: "jwt" },
  pages: { signIn: "/signin", error: "/signin" },
  callbacks: {
    signIn({ account, profile }) {
      return (
        account?.provider === "google" &&
        isEmailAllowed(
          profile?.email,
          profile?.email_verified,
          process.env.ALLOWED_EMAILS,
        )
      );
    },
    authorized({ auth }) {
      // Verification was already checked at sign-in; re-check the list on
      // every request so removing an address takes effect after a redeploy.
      return isEmailAllowed(auth?.user?.email, true, process.env.ALLOWED_EMAILS);
    },
  },
});
