import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Forwards contact and newsletter forms to maol_service. The service URL and API
// key stay on the server: set them as Worker variables/secrets
//   wrangler secret put MAIL_API_KEY
//   wrangler secret put MAIL_SERVICE_URL   (or a plain "vars" entry)
// They used to be NEXT_PUBLIC_* values, which are compiled into the browser bundle.

const TYPES = new Set(["contact", "newsletter"]);
const LIMITS = { name: 80, email: 254, phone: 30, subject: 200, message: 10000 } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : undefined;

export async function POST(req: NextRequest) {
  const serviceUrl = process.env.MAIL_SERVICE_URL || "";
  const apiKey = process.env.MAIL_API_KEY || "";
  if (!serviceUrl || !apiKey) {
    console.error("public-mail: MAIL_SERVICE_URL or MAIL_API_KEY is not set");
    return NextResponse.json({ error: "Mail service is not configured" }, { status: 503 });
  }

  // Only accept form posts from our own pages.
  const origin = req.headers.get("origin");
  if (origin) {
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {}
    if (originHost !== req.nextUrl.host) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const body = await req.json().catch(() => null);
  const type = text(body?.type, 20);
  const email = text(body?.email, LIMITS.email);
  const message = text(body?.message, LIMITS.message);
  if (!type || !TYPES.has(type) || !email || !EMAIL_RE.test(email) || !message) {
    return NextResponse.json({ error: "Please check the form and try again." }, { status: 400 });
  }
  // Hidden "website" field: people leave it empty, simple bots fill it in.
  if (text(body?.website, 200)) return NextResponse.json({ ok: true });

  const page = text(body?.metadata?.page, 500);
  const payload = {
    type,
    email,
    message,
    name: text(body?.name, LIMITS.name),
    phone: text(body?.phone, LIMITS.phone),
    subject: text(body?.subject, LIMITS.subject),
    metadata: page ? { page } : undefined,
    // maol_service only accepts mail from allowed sites. A server-to-server call
    // sends no Origin header, so it reads the origin from the body instead.
    origin: req.nextUrl.origin,
  };

  const res = await fetch(`${serviceUrl.replace(/\/+$/, "")}/api/v1/naijup/public-mail`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": apiKey },
    body: JSON.stringify(payload),
  }).catch(() => null);

  if (!res?.ok) {
    return NextResponse.json(
      { error: "Unable to send your message, please try again later" },
      { status: 502 }
    );
  }
  return NextResponse.json({ ok: true });
}
