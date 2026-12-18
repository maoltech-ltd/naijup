import type { Queue } from "@opennextjs/aws/types/overrides.js";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { defineCloudflareConfig } from "@opennextjs/cloudflare/config";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

// OpenNext waits for the queue before answering, so on its own the memory queue
// would make the reader who hits a stale page wait for the whole re-render.
const backgroundQueue: Queue = {
  name: "background-memory-queue",
  async send(message) {
    getCloudflareContext().ctx.waitUntil(memoryQueue.send(message));
  },
};

// Page/fetch cache:
// - R2 (binding NEXT_INC_CACHE_R2_BUCKET in wrangler.jsonc) is the shared store.
//   Every data centre sees the same pages, and pages pre-built at build time
//   (generateStaticParams) are uploaded to it by `opennextjs-cloudflare deploy`,
//   so they are cache hits from the first visit instead of renders in the Worker
//   (10 ms CPU on Workers Free -> error 1102).
// - The Cache API in front of it (regional cache) answers repeat hits in a data
//   centre without an R2 read. Lazy refresh on hits is off: it would add an R2
//   read and a JSON parse (CPU) to every hit; entries still refresh when a page's
//   `revalidate` time passes.
// No tag cache: the site only uses time-based `revalidate` (no revalidateTag /
// revalidatePath), which needs none.
// The R2 bucket must exist before deploying (see wrangler.jsonc).
export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(r2IncrementalCache, {
    mode: "long-lived",
    shouldLazilyUpdateOnCacheHit: false,
  }),
  queue: backgroundQueue,
  enableCacheInterception: true,
});
