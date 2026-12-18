import type { Metadata } from "next"
import { notFound } from "next/navigation"
import PaginatedPosts, { canonicalFor, fetchPostPage } from "@/src/components/Blog/PaginatedPosts"

// Shared by /recent (page 1) and /recent/p/[page]. Readers and crawlers use
// /recent?page=N; next.config.mjs rewrites that to the /p/N route so every page is
// a cached ISR page. Reading searchParams here would make the route dynamic, and
// dynamic renders hit error 1102 on the Workers Free plan.
const BASE_PATH = "/recent"
const DESCRIPTION = "The latest Nigerian finance, markets, economy, business and startup stories from NaijUp, newest first."

export function listingMetadata(page = 1): Metadata {
  const title = page > 1 ? `Recent Posts – Page ${page}` : "Recent Posts"
  return {
    title,
    description: DESCRIPTION,
    alternates: { canonical: canonicalFor(BASE_PATH, page) },
    openGraph: { title, description: DESCRIPTION, url: canonicalFor(BASE_PATH, page), type: "website" },
  }
}

export async function Listing({ page }: { page: number }) {
  const data = await fetchPostPage("v1/blog/latest-posts/", page)
  if (!data) notFound()

  return (
    <PaginatedPosts
      eyebrow="Latest"
      title="Recent Posts"
      description={DESCRIPTION}
      basePath={BASE_PATH}
      page={page}
      count={data.count}
      posts={data.results}
    />
  )
}
