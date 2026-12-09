import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const MAX_NAME = 100;
const MAX_EMAIL = 200;
const MAX_SUBJECT = 150;
const MAX_MESSAGE = 5000;
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 15 * 60 * 1000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function hashIp(ip: string): Promise<string> {
  const salt = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "fallback-salt";
  const data = new TextEncoder().encode(ip + salt);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Rate limit per hashed IP (durable across function instances).
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const ipHash = await hashIp(ip);
    const now = new Date();

    const { data: limit } = await supabase
      .from("contact_rate_limits")
      .select("window_start, count")
      .eq("ip_hash", ipHash)
      .maybeSingle();

    if (limit) {
      const windowStart = new Date(limit.window_start);
      const elapsed = now.getTime() - windowStart.getTime();
      if (elapsed < RATE_WINDOW_MS) {
        if (limit.count >= RATE_LIMIT) {
          return json(
            { error: "Too many messages sent. Please try again later." },
            429,
          );
        }
        await supabase
          .from("contact_rate_limits")
          .update({ count: limit.count + 1 })
          .eq("ip_hash", ipHash);
      } else {
        await supabase
          .from("contact_rate_limits")
          .update({ window_start: now.toISOString(), count: 1 })
          .eq("ip_hash", ipHash);
      }
    } else {
      await supabase
        .from("contact_rate_limits")
        .insert({ ip_hash: ipHash, window_start: now.toISOString(), count: 1 });
    }

    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    // Server-side validation; client-side checks are not trusted.
    if (!name || name.length > MAX_NAME) {
      return json({ error: "Please enter your name (max 100 characters)." }, 400);
    }
    if (!EMAIL_RE.test(email) || email.length > MAX_EMAIL) {
      return json({ error: "Please enter a valid email address." }, 400);
    }
    if (!subject || subject.length > MAX_SUBJECT) {
      return json({ error: "Please enter a subject (max 150 characters)." }, 400);
    }
    if (!message || message.length > MAX_MESSAGE) {
      return json(
        { error: "Please enter a message (max 5000 characters)." },
        400,
      );
    }

    const userAgent = req.headers.get("user-agent")?.slice(0, 300) ?? null;

    const { error: insertError } = await supabase
      .from("contact_messages")
      .insert({ name, email, subject, message, user_agent: userAgent });

    if (insertError) {
      console.error("Insert failed:", insertError.message);
      return json(
        { error: "Something went wrong. Please try again in a moment." },
        500,
      );
    }

    // Placeholder for an email provider (e.g. Resend) once a key is configured:
    // if (Deno.env.get("RESEND_API_KEY")) { ... send notification ... }

    return json({ ok: true, message: "Message sent successfully." }, 200);
  } catch (err) {
    console.error("Unexpected error:", err);
    return json(
      { error: "Something went wrong. Please try again in a moment." },
      500,
    );
  }
});
