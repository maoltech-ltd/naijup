import type {
  CacheEntryType,
  CacheValue,
  IncrementalCache,
  WithLastModified,
} from "@opennextjs/aws/types/overrides.js";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Page/fetch cache that needs nothing to be created in Cloudflare (no R2, no KV,
// no card on file) and stays inside the Workers Free plan:
//
// 1. Cloudflare's built-in Cache API (per data centre, free, no quota). Pages
//    rendered or refreshed by the Worker are stored here.
// 2. Workers static assets (read-only). `opennextjs-cloudflare deploy` copies the
//    pages pre-built at build time (generateStaticParams) into the assets under
//    cdn-cgi/_next_cache, because this cache reports the same name as OpenNext's
//    static-assets cache. A data centre that has not cached a page yet serves the
//    pre-built copy instead of rendering it (10 ms CPU on Workers Free -> 1102).
//
// Revalidation still works: a pre-built copy carries the build time as
// lastModified, so once a page's `revalidate` has passed it is served stale and
// refreshed in the background, and the fresh copy goes into the Cache API.
const NAME = "cf-static-assets-incremental-cache";
const ASSETS_DIR = "cdn-cgi/_next_cache";
const HOUR = 60 * 60;

// How long a copy may stay in the Cache API. Freshness is still decided by each
// page's `revalidate`; this only bounds how long a stale copy can be served
// instantly while it is refreshed.
const retention = (key: string) => (/^\/?blog\//.test(key) ? 24 * HOUR : HOUR);

const buildId = () => process.env.NEXT_BUILD_ID ?? "no-build-id";

const cacheUrl = (key: string, type: CacheEntryType = "cache") =>
  `https://cache.local/${buildId()}/${type}/${encodeURIComponent(key)}`;

const assetUrl = (key: string, type: CacheEntryType = "cache") => {
  const path =
    type === "fetch" ? `${ASSETS_DIR}/__fetch/${buildId()}/${key}` : `${ASSETS_DIR}/${buildId()}/${key}.cache`;
  return `http://assets.local/${path.replace(/\/+/g, "/")}`;
};

const openCache = () => caches.open("next-incremental-cache");

declare global {
  // Set by OpenNext at build time.
  // eslint-disable-next-line no-var
  var __BUILD_TIMESTAMP_MS__: number | undefined;
}

async function readPrebuilt<T extends CacheEntryType>(key: string, type?: T) {
  if (type === "composable") return null;
  const assets = getCloudflareContext().env.ASSETS;
  if (!assets) return null;
  const response = await assets.fetch(assetUrl(key, type));
  if (!response.ok) {
    await response.body?.cancel();
    return null;
  }
  return {
    value: (await response.json()) as CacheValue<T>,
    lastModified: globalThis.__BUILD_TIMESTAMP_MS__ ?? 0,
  } as WithLastModified<CacheValue<T>>;
}

const edgeCache: IncrementalCache = {
  name: NAME,

  async get<T extends CacheEntryType = "cache">(key: string, type?: T) {
    try {
      const hit = await (await openCache()).match(cacheUrl(key, type));
      if (hit) return (await hit.json()) as WithLastModified<CacheValue<T>>;
    } catch (error) {
      console.error("Edge cache read failed:", error);
    }
    try {
      return await readPrebuilt(key, type);
    } catch (error) {
      console.error("Pre-built cache read failed:", error);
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
