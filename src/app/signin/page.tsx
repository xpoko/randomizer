import { signIn } from "@/auth";

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const params = await searchParams;
  const error = first(params.error);
  const callbackUrl = first(params.callbackUrl) || "/";

  return (
    <div className="font-sans flex items-center justify-center min-h-screen p-8 bg-gray-50 dark:bg-gray-900">
      <main className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col gap-6">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Randomizer setup
          </h1>
          {error && (
            <p className="text-red-600 dark:text-red-400">
              {error === "AccessDenied"
                ? "This account isn't on the list."
                : "Sign-in didn't work. Please try again."}
            </p>
          )}
          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: callbackUrl });
            }}
          >
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-3 transition-colors"
            >
              Sign in with Google
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
