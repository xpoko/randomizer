export function isEmailAllowed(
  email: string | null | undefined,
  emailVerified: boolean | null | undefined,
  rawList: string | undefined,
): boolean {
  if (emailVerified !== true) return false;

  const normalized = email?.trim().toLowerCase() ?? "";
  if (normalized === "") return false;

  const allowed = (rawList ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry !== "");

  return allowed.includes(normalized);
}
