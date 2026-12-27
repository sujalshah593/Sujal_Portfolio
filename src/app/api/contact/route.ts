import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { sendContactMessageEmail } from "@/lib/email/gmail";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const DEDUP_WINDOW_MS = 5 * 60 * 1000;

const recentRequests = new Map<string, number[]>();
const savedDrafts = new Map<string, number>();

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
}

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (recentRequests.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    recentRequests.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  recentRequests.set(ip, timestamps);
  return false;
}

function formatIstTimestamp(): string {
  return `${new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  })} IST`;
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || name.length > 100) {
    return NextResponse.json(
      { error: "Please provide a valid name (1-100 characters)." },
      { status: 400 }
    );
  }

  if (email && (email.length > 160 || !EMAIL_REGEX.test(email))) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 }
    );
  }

  if (!message || message.length > 2000) {
    return NextResponse.json(
      { error: "Please provide a message (1-2000 characters)." },
      { status: 400 }
    );
  }

  const now = Date.now();
  for (const [key, ts] of savedDrafts.entries()) {
    if (now - ts > DEDUP_WINDOW_MS) {
      savedDrafts.delete(key);
    }
  }

  const draftKey = `${ip}|${name}|${email}|${message}`;
  const alreadySaved = savedDrafts.has(draftKey);

  if (!alreadySaved) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { error } = await supabase.from("portfolio_messages").insert({
          name,
          email: email || null,
          message,
        });

        if (error) {
          console.warn("Could not persist portfolio_messages to Supabase:", error.message);
        } else {
          savedDrafts.set(draftKey, now);
        }
      }
    } catch (err) {
      console.warn("Supabase unavailable for contact message:", err);
    }
  }

  try {
    await sendContactMessageEmail({
      name,
      email: email || undefined,
      message,
      submittedAt: formatIstTimestamp(),
    });
  } catch (emailErr) {
    const detail = emailErr instanceof Error ? emailErr.message : String(emailErr);
    console.error("Failed to send contact Gmail notification:", detail);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? `Message saved, but email failed: ${detail}`
            : "Your message was saved, but the email notification could not be delivered. Please try again.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
