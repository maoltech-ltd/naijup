import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIFETIME = 10 * 60;
const noStore = { "Cache-Control": "no-store" };

// Gives our own pages a short-lived pass for the Django API, so the shared secret
// stays on the server. Django checks it in mjblogserver/client_guard.py.
export async function GET(req: NextRequest) {
  // Browsers set this header themselves; a page on another site cannot fake it.
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: noStore });
  }
  const secret = process.env.API_SHARED_SECRET;
  if (!secret) return NextResponse.json({ token: null, expires_in: LIFETIME }, { headers: noStore });

  const expiry = Math.floor(Date.now() / 1000) + LIFETIME;
  const signature = createHmac("sha256", secret).update(`naijup-api:${expiry}`).digest("hex");
  return NextResponse.json({ token: `${expiry}.${signature}`, expires_in: LIFETIME }, { headers: noStore });
}
