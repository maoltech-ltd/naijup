import { apiFetch } from "@/src/utils/apiFetch";
import siteMetadata from "@/src/utils/sitemetadata";

// Google News sitemap: only articles from the last 48 hours, per Google's
// rules, so new stories are found within minutes instead of on the next crawl.
// https://developers.google.com/search/docs/crawling-indexing/sitemaps/news-sitemap
export const revalidate = 600;

type NewsPost = {
  title?: string;
  slug?: string;
  category?: string;
  publication_date?: string;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://api.naijup.ng/api/";
const TWO_DAYS_MS = 48 * 60 * 60 * 1000;
const EXCLUDED_CATEGORIES = new Set(["job", "travel", "travels"]);

function escapeXml(value?: string | null) {
  return (value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function getRecentPosts(): Promise<NewsPost[]> {
  try {
    const res = await apiFetch(`${apiBaseUrl}v1/blog/latest-posts/?page_size=100`, {
      next: { revalidate },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const cutoff = Date.now() - TWO_DAYS_MS;
    return (Array.isArray(data?.results) ? (data.results as NewsPost[]) : []).filter((post) => {
      const published = post.publication_date ? Date.parse(post.publication_date) : NaN;
      return (
        post.slug &&
        post.title &&
        published >= cutoff &&
        !EXCLUDED_CATEGORIES.has((post.category || "").trim().toLowerCase())
      );
    });
  } catch (error) {
    console.error("News sitemap fetch error:", error);
    return [];
  }
}

export async function GET() {
  const posts = await getRecentPosts();

  const urls = posts
    .map(
      (post) => `  <url>
    <loc>${escapeXml(`${siteMetadata.siteUrl}/blog/${post.slug}`)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(siteMetadata.siteName)}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(post.publication_date)}</news:publication_date>
      <news:title>${escapeXml(post.title)}</news:title>
    </news:news>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=600, s-maxage=600",
    },
  });
}
