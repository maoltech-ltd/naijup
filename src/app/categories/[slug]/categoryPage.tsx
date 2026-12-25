import { apiFetch } from "@/src/utils/apiFetch";
import { toJsonLd } from "@/src/utils/sanitizeHtml";
import type { Metadata } from "next";
import siteMetadata from "@/src/utils/sitemetadata";
import { notFound } from "next/navigation";
import { sortBlogs } from "@/src/utils";
import { categories as defaultCategories } from "@/src/utils/props";
import Categories from "@/src/components/Blog/Categories";
import BlogLayoutThree from "@/src/components/Blog/BlogLayoutThree";
import {
  POSTS_PER_PAGE,
  PaginationNav,
  canonicalFor,
  toPage,
} from "@/src/components/Blog/PaginatedPosts";

export const CATEGORY_REVALIDATE = 300;

// Shared by /categories/[slug] (page 1) and /categories/[slug]/p/[page]. Readers
// and crawlers use /categories/x?page=N; next.config.mjs rewrites that to the
// /p/N route so every page is a cacheable ISR page instead of a dynamic render
// (reading searchParams would make the route dynamic: error 1102 on Workers Free).

const apiBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://api.naijup.ng/api/";

const categoryDescriptions: Record<string, string> = {
  general: "Read the latest Nigerian finance and business updates from NaijUp.",
  startup: "Follow Nigerian startup news, African fintech coverage, funding updates, and founder stories.",
  investment: "Explore Nigerian investment news, market insights, personal finance, and wealth-building ideas.",
  crypto: "Track cryptocurrency news in Nigeria, Bitcoin updates, crypto market trends, and digital asset coverage.",
  job: "Find job postings, career openings, hiring updates, and work opportunities relevant to Nigerian readers.",
  travels: "Follow travel updates, destination news, visa information, airline changes, and movement guidance for Nigerian readers.",
  opportunity: "Discover grants, funding opportunities, business openings, and financial opportunities in Nigeria.",
  business: "Read Nigerian business news, company updates, entrepreneurship coverage, and market analysis.",
  economy: "Follow Nigerian economy news, CBN updates, inflation, GDP, fiscal policy, and macroeconomic analysis.",
  finance: "Read Nigerian finance news, banking updates, Naira exchange rates, markets, and money insights.",
  others: "Explore more NaijUp stories across finance, business, technology, economy, and opportunity coverage.",
};

function titleCase(value: string) {
  return value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export async function fetchCategoryPosts(slug: string, page: number) {
  const path =
    slug === "all" ? "v1/blog/latest-posts/" : `v1/blog/latest-posts/category/${encodeURIComponent(slug)}/`;

  const res = await apiFetch(`${apiBaseUrl}${path}?page=${page}&page_size=${POSTS_PER_PAGE}`, {
    next: { revalidate: CATEGORY_REVALIDATE },
  });

  // 404 = unknown category (page 1: empty listing) or a page past the end.
  // Other failures throw, so an empty category page is never cached or indexed.
  if (res.status === 404) return page > 1 ? null : { results: [], count: 0 };
  if (!res.ok) throw new Error(`Failed to fetch category ${slug}: ${res.status}`);

  return toPage(await res.json(), page);
}

export function categoryMetadata(slug: string, page = 1): Metadata {
  const params = { slug };
  const categoryName = titleCase(params.slug);
  // Each page is its own canonical; page 1 has no ?page.
  const url = canonicalFor(`/categories/${params.slug}`, page);
  const description =
    categoryDescriptions[params.slug.toLowerCase()] ||
    `Read the latest ${categoryName} news and analysis from NaijUp, covering Nigerian finance, markets, economy, startups, and business.`;

  return {
    title: page > 1 ? `${categoryName} News – Page ${page}` : `${categoryName} News`,
    description,
    keywords: [
      `${categoryName} news Nigeria`,
      `Nigerian ${params.slug} news`,
      ...siteMetadata.keywords,
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${categoryName} News | ${siteMetadata.siteName}`,
      description,
      url,
      siteName: siteMetadata.siteName,
      locale: siteMetadata.locale,
      type: "website",
      images: [
        {
          url: `${siteMetadata.siteUrl}${siteMetadata.socialBanner}`,
          width: 1200,
          height: 630,
          alt: `${categoryName} news on NaijUp`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${categoryName} News | ${siteMetadata.siteName}`,
      description,
      images: [`${siteMetadata.siteUrl}${siteMetadata.socialBanner}`],
      site: "@official_naijup",
    },
  };
}

function CategoryStructuredData({
  slug,
  page,
  posts,
}: {
  slug: string;
  page: number;
  posts: any[];
}) {
  const url = canonicalFor(`/categories/${slug}`, page);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${titleCase(slug)} News`,
    url,
    isPartOf: {
      "@type": "WebSite",
      name: siteMetadata.siteName,
      url: siteMetadata.siteUrl,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.slice(0, 20).map((post, index) => ({
        "@type": "ListItem",
        position: (page - 1) * POSTS_PER_PAGE + index + 1,
        url: `${siteMetadata.siteUrl}/blog/${post.slug}`,
        name: post.title,
      })),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }}
    />
  );
}

export async function CategoryListing({ slug, page }: { slug: string; page: number }) {
  const data = await fetchCategoryPosts(slug, page);
  if (!data) notFound();
  const sortedBlogs = sortBlogs({ blogs: data.results });

  // Every category, not just the ones on this page: links the whole archive.
  const allCategories = ["all", ...defaultCategories.map((category) => category.name)];

  return (
    <>
      <CategoryStructuredData slug={slug} page={page} posts={sortedBlogs} />
      <main className="mt-12 flex flex-col text-dark dark:text-light">
        <div className="px-5 sm:px-10 md:px-24 sxl:px-32">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent dark:text-accentDark">
            Archive
          </p>
          <h1 className="mt-3 text-3xl font-bold capitalize md:text-5xl">
            {slug === "all" ? "All Stories" : `${titleCase(slug)} News`}
            {page > 1 && (
              <span className="ml-3 text-lg font-semibold normal-case text-gray dark:text-light/50">
                Page {page}
              </span>
            )}
          </h1>
          <p className="mt-3 max-w-2xl text-gray dark:text-light/60">
            Discover Nigerian finance, business, economy, market, startup, and opportunity coverage.
          </p>
        </div>

        <Categories categories={allCategories} currentSlug={slug} />

        {sortedBlogs.length ? (
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 px-5 pt-10 sm:grid-cols-2 sm:px-10 md:px-24 lg:grid-cols-3 sxl:px-32">
            {sortedBlogs.map((blog: any) => (
              <article key={blog.id || blog.slug} className="relative">
                <BlogLayoutThree blog={blog} />
              </article>
            ))}
          </div>
        ) : (
          <div className="px-5 py-16 text-gray dark:text-light/60 sm:px-10 md:px-24 sxl:px-32">
            No posts found.
          </div>
        )}

        <PaginationNav basePath={`/categories/${slug}`} page={page} count={data.count} />
      </main>
    </>
  );
}
