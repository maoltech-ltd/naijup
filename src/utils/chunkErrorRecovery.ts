// After a redeploy, a page loaded from the previous build asks for JS chunks
// that no longer exist and fails with a ChunkLoadError. Reloading fetches fresh
// HTML that references the current build, which fixes it. Vercel Skew
// Protection prevents this at the source; this is the fallback.

const RELOAD_KEY = "naijup:chunk-reload";
// If the reload happened this recently and the error is back, the chunk is
// genuinely broken: stop instead of looping.
const RELOAD_WINDOW_MS = 30_000;

export function isChunkLoadError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const { name, message } = error as { name?: string; message?: string };
  return (
    name === "ChunkLoadError" ||
    /Loading (CSS )?chunk [\w-]+ failed/i.test(message || "") ||
    /Failed to fetch dynamically imported module/i.test(message || "")
  );
}

// Reloads the page once for a chunk error. Returns true if a reload was started.
export function reloadOnceForChunkError(error: unknown): boolean {
  if (typeof window === "undefined" || !isChunkLoadError(error)) return false;

  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < RELOAD_WINDOW_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // Without storage we can't guard against a reload loop, so don't reload.
    return false;
  }

  window.location.reload();
  return true;
}
