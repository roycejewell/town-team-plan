import "server-only";
import { cookies } from "next/headers";
import { EXPERIMENTS, UID_COOKIE, assign, overrideCookie, type ExperimentName } from "./experiments";

/** Server-side assignment: no flicker, the variant is in the first HTML. */
export async function getExperiment<N extends ExperimentName>(name: N) {
  const jar = await cookies();
  const uid = jar.get(UID_COOKIE)?.value ?? "anon";
  const variant = assign(name, uid, jar.get(overrideCookie(name))?.value);
  const params = (EXPERIMENTS[name].variants as Record<string, Record<string, string | boolean>>)[variant];
  return {
    name,
    variant,
    get<T extends string | boolean>(key: string, fallback: T): T {
      return (params?.[key] as T | undefined) ?? fallback;
    },
  };
}

export async function getAllAssignments() {
  const jar = await cookies();
  const uid = jar.get(UID_COOKIE)?.value ?? "anon";
  return Object.fromEntries(
    (Object.keys(EXPERIMENTS) as ExperimentName[]).map((n) => [n, assign(n, uid, jar.get(overrideCookie(n))?.value)]),
  ) as unknown as Record<ExperimentName, string>;
}
