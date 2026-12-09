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

type NotificationStatus = "sent" | "failed" | "not_configured";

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
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;",
      })[character] ?? character,
  );
}

async function sendNotification(
  name: string,
  email: string,
  subject: string,
  message: string,
): Promise<NotificationStatus> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("RESEND_FROM_EMAIL");
  const to = Deno.env.get("CONTACT_NOTIFICATION_EMAIL");

  if (!apiKey || !from || !to) {
    return "not_configured";
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: email,
      subject: `Portfolio contact: ${subject}`,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
      html: `<h2>New portfolio contact message</h2><p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Subject:</strong> ${safeSubject}</p><p>${safeMessage}</p>`,
    }),
  });

  if (!response.ok) {
    console.error("Resend notification failed with status", response.status);
    return "failed";
  }

  return "sent";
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
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const ipHash = await hashIp(ip);
    const now = new Date();

    const { data: limit, error: limitReadError } = await supabase
      .from("contact_rate_limits")
      .select("window_start, count")
      .eq("ip_hash", ipHash)
      .maybeSingle();

    if (limitReadError) {
      console.error("Rate limit lookup failed:", limitReadError.message);
      return json({ error: "Something went wrong. Please try again in a moment." }, 500);
    }

    if (limit) {
      const windowStart = new Date(limit.window_start);
      const elapsed = now.getTime() - windowStart.getTime();
      if (elapsed < RATE_WINDOW_MS) {
        if (limit.count >= RATE_LIMIT) {
          return json({ error: "Too many messages sent. Please try again later." }, 429);
        }
        const { error } = await supabase
          .from("contact_rate_limits")
          .update({ count: limit.count + 1 })
          .eq("ip_hash", ipHash);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("contact_rate_limits")
          .update({ window_start: now.toISOString(), count: 1 })
          .eq("ip_hash", ipHash);
        if (error) throw error;
      }
    } else {
      const { error } = await supabase
        .from("contact_rate_limits")
        .insert({ ip_hash: ipHash, window_start: now.toISOString(), count: 1 });
      if (error) throw error;
    }

    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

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
      return json({ error: "Please enter a message (max 5000 characters)." }, 400);
    }

    const userAgent = req.headers.get("user-agent")?.slice(0, 300) ?? null;
    const { error: insertError } = await supabase
      .from("contact_messages")
      .insert({ name, email, subject, message, user_agent: userAgent });

    if (insertError) {
      console.error("Contact message insert failed:", insertError.message);
      return json({ error: "Something went wrong. Please try again in a moment." }, 500);
    }

    const notification = await sendNotification(name, email, subject, message);
    return json({ ok: true, notification }, 200);
  } catch (error) {
    console.error("Unexpected contact function error:", error);
    return json({ error: "Something went wrong. Please try again in a moment." }, 500);
  }
});
