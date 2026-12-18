// Sends public form submissions (contact, newsletter, ...) to /api/public-mail,
// which forwards them to maol_service (delivered to admin@naijup.ng). The mail
// service key lives only on the server.

export interface PublicMailPayload {
  type: "contact" | "newsletter";
  message: string;
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  metadata?: Record<string, unknown>;
}

export async function sendPublicMail(payload: PublicMailPayload): Promise<void> {
  const res = await fetch("/api/public-mail", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error || "Unable to send your message, please try again later");
  }
}
