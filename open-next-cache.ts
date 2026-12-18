import type {
  CacheEntryType,
  CacheValue,
  IncrementalCache,
  WithLastModified,
} from "@opennextjs/aws/types/overrides.js";

// Page/fetch cache stored in Cloudflare's built-in Cache API: no KV/R2 to create,
// no quota and no cost. It is per data centre, so a miss simply renders the page
// as before. How old an entry may be before it is refreshed is still decided by
// each page's `revalidate`; the retention below only limits how long a stale copy
// may be kept to answer instantly while the refresh runs in the background.
const HOUR = 60 * 60;

const retention = (key: string) => (/^\/?blog\//.test(key) ? 24 * HOUR : HOUR);

const cacheUrl = (key: string, type: CacheEntryType = "cache") =>
  `https://cache.local/${process.env.NEXT_BUILD_ID ?? "no-build-id"}/${type}/${encodeURIComponent(key)}`;

const openCache = () => caches.open("next-incremental-cache");

const edgeCache: IncrementalCache = {
  name: "cf-cache-api-incremental-cache",

  async get<T extends CacheEntryType = "cache">(key: string, type?: T) {
    try {
      const hit = await (await openCache()).match(cacheUrl(key, type));
      return hit ? ((await hit.json()) as WithLastModified<CacheValue<T>>) : null;
    } catch (error) {
      console.error("Edge cache read failed:", error);
      return null;
    }
  },

  async set<T extends CacheEntryType = "cache">(key: string, value: CacheValue<T>, type?: T) {
    try {
      await (await openCache()).put(
        cacheUrl(key, type),
        new Response(JSON.stringify({ value, lastModified: Date.now() }), {
          headers: { "cache-control": `max-age=${retention(key)}` },
        })
      );
    } catch (error) {
      console.error("Edge cache write failed:", error);
    }
  },

  async delete(key: string) {
    try {
      await (await openCache()).delete(cacheUrl(key));
    } catch (error) {
      console.error("Edge cache delete failed:", error);
    }
  },
};

export default edgeCache;
