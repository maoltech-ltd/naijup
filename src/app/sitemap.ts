import { apiFetch } from "@/src/utils/apiFetch";
import type { MetadataRoute } from "next";
import siteMetadata from "@/src/utils/sitemetadata";
import { categories as defaultCategories } from "@/src/utils/props";

export const revalidate = 3600;

type BlogPost = {
  slug?: string;
  updated_at?: string;
  updatedAt?: string;
  publication_date?: string;
};

const baseUrl = siteMetadata.siteUrl;
const apiBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://api.naijup.ng/api/";

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await apiFetch(`${apiBaseUrl}${path}`, {
      next: { revalidate },
    });

    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error(`Sitemap fetch error for ${path}:`, error);
    return null;
  }
}

function slugify(value?: string) {
  return value
    ?.toString()
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function route(
  url: string,
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
  priority: number,
  lastModified = new Date()
): MetadataRoute.Sitemap[number] {
  return {
    url,
    lastModified,
    changeFrequency,
    priority,
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Walk every page: a single page_size=100 request left most of the
  // archive (317 posts and growing) out of the sitemap.
  const posts: BlogPost[] = [];
  for (let page = 1; page <= 50; page++) {
    const res = await fetchJson<{ results?: BlogPost[]; next?: string | null }>(
      `v1/blog/latest-posts/?page_size=100&page=${page}`
    );
    posts.push(...(res?.results || []));
    if (!res?.next) break;
  }

  const calculatorSlugs = [
    "savings",
    "pension",
    "stock-return",
    "dividend",
    "investment-comparison",
    "treasury-bill",
    "mutual-fund-return",
  ];

  const staticRoutes: MetadataRoute.Sitemap = [
    route(baseUrl, "daily", 1),
    route(`${baseUrl}/market`, "hourly", 0.9),
    route(`${baseUrl}/recent`, "hourly", 0.8),
    route(`${baseUrl}/most-read`, "daily", 0.7),
    route(`${baseUrl}/calculators`, "weekly", 0.8),
    ...calculatorSlugs.map((slug) => route(`${baseUrl}/calculators/${slug}`, "weekly", 0.7)),
    route(`${baseUrl}/about`, "monthly", 0.5),
    route(`${baseUrl}/contact`, "monthly", 0.5),
    route(`${baseUrl}/privacy-policy`, "yearly", 0.3),
    route(`${baseUrl}/disclaimer`, "yearly", 0.3),
    route(`${baseUrl}/editorial-policy`, "yearly", 0.3),
  ];

  const blogRoutes: MetadataRoute.Sitemap = posts
    // Leave out test/help posts saved with raw titles as slugs ("Test Post",
    // "Create Account"): a real slug never contains spaces.
    .filter((blog) => blog.slug && !/\s/.test(blog.slug))
    .map((blog) =>
      route(
        `${baseUrl}/blog/${blog.slug}`,
        "weekly",
        0.8,
        new Date(blog.updated_at || blog.updatedAt || blog.publication_date || Date.now())
      )
    );

  const categorySlugs = new Set<string>();

  defaultCategories.forEach((category) => {
    const slug = slugify(category.name);
    if (slug) categorySlugs.add(slug);
  });

  posts.forEach((post: any) => {
    const slug = slugify(post.category);
    if (slug) categorySlugs.add(slug);
  });

  const categoryRoutes: MetadataRoute.Sitemap = Array.from(categorySlugs).map((slug) =>
    route(`${baseUrl}/categories/${slug}`, "daily", 0.7)
  );

  return [...staticRoutes, ...blogRoutes, ...categoryRoutes];
}
