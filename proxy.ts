import { NextResponse, type NextRequest } from "next/server";
import { EXPERIMENTS, UID_COOKIE, overrideCookie } from "./lib/experiments";

/**
 * 1. Give every visitor a stable id for bucketing (set on the request too,
 *    so the very first render is already assigned).
 * 2. `?exp_<name>=<variant>` pins a variant for QA / sharing a specific arm.
 */
export function proxy(request: NextRequest) {
  const set: [string, string][] = [];
  if (!request.cookies.get(UID_COOKIE)) set.push([UID_COOKIE, crypto.randomUUID()]);
  for (const name of Object.keys(EXPERIMENTS)) {
    const v = request.nextUrl.searchParams.get(`exp_${name}`);
    if (v) set.push([overrideCookie(name), v]);
  }
  if (!set.length) return NextResponse.next();

  for (const [k, v] of set) request.cookies.set(k, v);
  const res = NextResponse.next({ request: { headers: request.headers } });
  for (const [k, v] of set) res.cookies.set(k, v, { path: "/", maxAge: 60 * 60 * 24 * 90, sameSite: "lax" });
  return res;
}

export const config = {
  matcher: ["/((?!_next|town/|api/og|icon.png|.*\\..*).*)"],
};
