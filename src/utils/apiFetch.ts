// Server only: adds the secret the Django API uses to recognise NaijUp. Never
// import this from a "use client" file, and never rename the variable to
// NEXT_PUBLIC_*, which would compile the secret into the browser bundle.
// The header is constant on purpose: Next includes headers in its fetch cache key.
export function apiFetch(url: string, init: RequestInit = {}) {
  const secret = process.env.API_SHARED_SECRET;
  if (!secret) return fetch(url, init);
  const headers = new Headers(init.headers);
  headers.set("X-NaijUp-Key", secret);
  return fetch(url, { ...init, headers });
}
