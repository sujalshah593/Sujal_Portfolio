import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const BOT_UA_REGEX =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|discordbot|slackbot|linkedinbot|twitterbot|applebot|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|headlesschrome|lighthouse|pingdom|uptimerobot|curl|wget|python-requests|go-http-client|scrapy/i;

const NO_STORE_HEADERS: HeadersInit = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

// Ephemeral in-memory rate limit buckets (keyed by one-way hash; no raw IPs stored)
const RATE_WINDOW_MS = 60_000;
const MAX_POST_PER_WINDOW = 10;
const MAX_GET_PER_WINDOW = 40;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function getRateLimitKey(request: NextRequest, scope: string): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  const ua = request.headers.get("user-agent") ?? "";
  const raw = `${scope}:${forwarded || realIp || "unknown"}:${ua.slice(0, 64)}`;
  return createHash("sha256").update(raw).digest("hex").slice(0, 24);
}

function isRateLimited(key: string, limit: number): boolean {
  const now = Date.now();

  if (rateBuckets.size > 2000) {
    for (const [entryKey, entry] of rateBuckets.entries()) {
      if (entry.resetAt <= now) {
        rateBuckets.delete(entryKey);
      }
    }
  }

  const existing = rateBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }

  if (existing.count >= limit) {
    return true;
  }

  existing.count += 1;
  return false;
}

function isLikelyBot(request: NextRequest): boolean {
  const ua = request.headers.get("user-agent")?.trim() ?? "";
  if (!ua || ua.length < 10) return true;
  return BOT_UA_REGEX.test(ua);
}

export async function GET(request: NextRequest) {
  const rateKey = getRateLimitKey(request, "get");
  if (isRateLimited(rateKey, MAX_GET_PER_WINDOW)) {
    return NextResponse.json(
      { count: null, error: "Too many requests" },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { count: null, error: "Database unavailable" },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { count, error } = await supabase
      .from("portfolio_visitors")
      .select("*", { count: "exact", head: true });

    if (error || typeof count !== "number") {
      return NextResponse.json(
        { count: null, error: "Failed to fetch visitor count" },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json({ count }, { status: 200, headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json(
      { count: null, error: "Database unavailable" },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: NextRequest) {
  if (isLikelyBot(request)) {
    return NextResponse.json(
      { count: null, error: "Automated requests are not counted" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const rateKey = getRateLimitKey(request, "post");
  if (isRateLimited(rateKey, MAX_POST_PER_WINDOW)) {
    return NextResponse.json(
      { count: null, error: "Too many requests" },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { count: null, error: "Invalid JSON body" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const visitorId =
    typeof body === "object" &&
    body !== null &&
    "visitorId" in body &&
    typeof (body as { visitorId: unknown }).visitorId === "string"
      ? (body as { visitorId: string }).visitorId.trim()
      : "";

  if (!UUID_REGEX.test(visitorId)) {
    return NextResponse.json(
      { count: null, error: "Invalid visitor ID" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { count: null, error: "Database unavailable" },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { data, error } = await supabase.rpc("register_portfolio_visitor", {
      p_visitor_id: visitorId,
    });

    if (error || data === null || data === undefined) {
      return NextResponse.json(
        { count: null, error: "Failed to register visitor" },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    const count = Number(data);
    if (!Number.isFinite(count) || count < 0) {
      return NextResponse.json(
        { count: null, error: "Invalid visitor count" },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json({ count }, { status: 200, headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json(
      { count: null, error: "Database unavailable" },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }
}
