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

// Page/fetch cache: Cloudflare Cache API plus the pre-built pages shipped as
// static assets (see open-next-cache.ts). Nothing to create in the dashboard.
// No tag cache: the site only uses time-based `revalidate`.
export default defineCloudflareConfig({
  incrementalCache: edgeCache,
  queue: backgroundQueue,
  enableCacheInterception: true,
});
