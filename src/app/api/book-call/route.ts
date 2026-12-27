import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { sendCallBookingEmail } from "@/lib/email/gmail";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+[1-9]\d{6,14}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const SLOT_MINUTES: Record<string, number> = {
  "10:00 AM": 10 * 60,
  "12:30 PM": 12 * 60 + 30,
  "4:00 PM": 16 * 60,
  "6:30 PM": 18 * 60 + 30,
  "8:30 PM": 20 * 60 + 30,
};

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const recentSubmissions = new Map<string, number[]>();

function getIstNow(): { dateStr: string; minutes: number; formatted: string } {
  const istMs = Date.now() + 330 * 60 * 1000;
  const ist = new Date(istMs);
  const year = ist.getUTCFullYear();
  const month = String(ist.getUTCMonth() + 1).padStart(2, "0");
  const day = String(ist.getUTCDate()).padStart(2, "0");
  const dateStr = `${year}-${month}-${day}`;
  const minutes = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  const formatted = `${new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  })} IST`;
  return { dateStr, minutes, formatted };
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
  const timestamps = (recentSubmissions.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    recentSubmissions.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  recentSubmissions.set(ip, timestamps);
  return false;
}

interface BookCallPayload {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  discussion?: unknown;
  booking_date?: unknown;
  booking_time?: unknown;
}

export async function GET() {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ reservedSlots: [] });
  }

  const { dateStr: todayIst } = getIstNow();

  const { data, error } = await supabase
    .from("call_bookings")
    .select("booking_date, booking_time")
    .neq("status", "cancelled")
    .gte("booking_date", todayIst);

  if (error) {
    console.warn("Could not fetch reserved call slots:", error.message);
    return NextResponse.json({ reservedSlots: [] });
  }

  const reservedSlots = (data ?? []).map((row) => ({
    date: String(row.booking_date),
    time: String(row.booking_time),
  }));

  return NextResponse.json({ reservedSlots });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many booking requests. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let body: BookCallPayload;
  try {
    body = (await request.json()) as BookCallPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
  const normalizedPhone = rawPhone.replace(/[\s()-]/g, "");
  const discussion = typeof body.discussion === "string" ? body.discussion.trim() : "";
  const bookingDate = typeof body.booking_date === "string" ? body.booking_date.trim() : "";
  const bookingTime = typeof body.booking_time === "string" ? body.booking_time.trim() : "";

  if (!name || name.length > 100) {
    return NextResponse.json(
      { error: "Please enter your full name (1–100 characters)." },
      { status: 400 }
    );
  }

  if (!email || email.length > 160 || !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (!PHONE_REGEX.test(normalizedPhone)) {
    return NextResponse.json(
      { error: "Please enter a valid phone number with country code." },
      { status: 400 }
    );
  }

  if (discussion.length > 2000) {
    return NextResponse.json(
      { error: "Discussion topic must be 2000 characters or fewer." },
      { status: 400 }
    );
  }

  if (!DATE_REGEX.test(bookingDate)) {
    return NextResponse.json(
      { error: "Please select a valid date." },
      { status: 400 }
    );
  }

  const slotMinutes = SLOT_MINUTES[bookingTime];
  if (slotMinutes === undefined) {
    return NextResponse.json(
      { error: "Please select a valid time slot." },
      { status: 400 }
    );
  }

  const { dateStr: todayIst, minutes: nowIstMinutes, formatted: submittedAt } = getIstNow();
  if (bookingDate < todayIst) {
    return NextResponse.json(
      { error: "Past dates cannot be booked." },
      { status: 400 }
    );
  }

  if (bookingDate === todayIst && slotMinutes <= nowIstMinutes) {
    return NextResponse.json(
      { error: "This time slot has already passed. Please choose an upcoming slot." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Booking service is not configured yet." },
      { status: 500 }
    );
  }

  const { data: inserted, error: insertError } = await supabase
    .from("call_bookings")
    .insert({
      name,
      email,
      phone: normalizedPhone,
      discussion: discussion || null,
      booking_date: bookingDate,
      booking_time: bookingTime,
      status: "pending",
    })
    .select("id")
    .single();

  if (insertError) {
    if (insertError.code === "23505") {
      return NextResponse.json(
        { error: "This time slot is already reserved. Please pick another slot." },
        { status: 409 }
      );
    }
    console.error("Supabase call_bookings insert error:", insertError.message);
    return NextResponse.json(
      { error: "Could not save your booking. Please try again." },
      { status: 500 }
    );
  }

  try {
    await sendCallBookingEmail({
      name,
      email,
      phone: rawPhone,
      bookingDate,
      bookingTime,
      discussion,
      submittedAt,
    });
  } catch (emailErr) {
    const detail = emailErr instanceof Error ? emailErr.message : String(emailErr);
    console.error("Failed to send call booking Gmail notification:", detail);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? `Slot saved, but email failed: ${detail}`
            : "Your slot was saved, but the email notification could not be delivered. Please try again or email sujalshah593@gmail.com.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, bookingId: inserted?.id ?? null }, { status: 201 });
}
