export { auth as proxy } from "@/auth";

export const config = {
  matcher: ["/((?!api/auth(?:/|$)|signin(?:/|$)|_next/static/|favicon\\.ico$).*)"],
};
