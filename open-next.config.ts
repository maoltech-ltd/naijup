import type { Queue } from "@opennextjs/aws/types/overrides.js";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { defineCloudflareConfig } from "@opennextjs/cloudflare/config";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";
import edgeCache from "./open-next-cache";

// OpenNext waits for the queue before answering, so on its own the memory queue
// would make the reader who hits a stale page wait for the whole re-render.
const backgroundQueue: Queue = {
  name: "background-memory-queue",
  async send(message) {
    getCloudflareContext().ctx.waitUntil(memoryQueue.send(message));
  },
};

// Makes the pages' `revalidate` values work on Cloudflare, as they did on Vercel:
// a cached page is served at once and refreshed in the background. The queue
// needs the WORKER_SELF_REFERENCE binding in wrangler.jsonc.
export default defineCloudflareConfig({
  incrementalCache: edgeCache,
  queue: backgroundQueue,
  enableCacheInterception: true,
});
