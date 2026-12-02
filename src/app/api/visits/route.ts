import { type NextRequest, NextResponse } from "next/server";

/**
 * Visitor counter, stored in Upstash Redis via its REST API (Vercel Marketplace →
 * Upstash for Redis sets KV_REST_API_URL / KV_REST_API_TOKEN). Without those env
 * vars the counter answers 204 and the site hides it.
 *
 * POST counts the caller once per COOKIE_MAX_AGE (a cookie marks them as counted),
 * so refreshing or coming back to the homepage doesn't inflate the number.
 */
// The Vercel integration prefixes these with whatever was chosen when connecting (here STORAGE_).
const REDIS_URL =
  process.env.STORAGE_KV_REST_API_URL ?? process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN =
  process.env.STORAGE_KV_REST_API_TOKEN ?? process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = "rutopia:visitors";
const COOKIE = "rutopia_visited";
const COOKIE_MAX_AGE = 60 * 60 * 24; // one day

async function redis(command: "incr" | "get"): Promise<number> {
  const res = await fetch(`${REDIS_URL}/${command}/${KEY}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis ${command} failed: ${res.status}`);
  const { result } = (await res.json()) as { result: number | string | null };
  return Number(result ?? 0);
}

export async function POST(req: NextRequest) {
  if (!REDIS_URL || !REDIS_TOKEN) return new NextResponse(null, { status: 204 });

  const counted = req.cookies.has(COOKIE);
  try {
    const count = await redis(counted ? "get" : "incr");
    const res = NextResponse.json({ count }, { headers: { "Cache-Control": "no-store" } });
    if (!counted) {
      res.cookies.set(COOKIE, "1", { maxAge: COOKIE_MAX_AGE, httpOnly: true, sameSite: "lax", path: "/" });
    }
    return res;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Counter unavailable" }, { status: 502 });
  }
}
