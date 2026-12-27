import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
}

export async function POST(request: NextRequest) {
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
      }
    }
  } catch (err) {
    console.warn("Supabase unavailable for contact message:", err);
  }

  return NextResponse.json({ ok: true });
}
