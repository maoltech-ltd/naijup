import type { Metadata } from "next"
import { notFound } from "next/navigation"
import PaginatedPosts, { canonicalFor, fetchPostPage } from "@/src/components/Blog/PaginatedPosts"

// Shared by /most-read (page 1) and /most-read/p/[page]. Readers and crawlers use
// /most-read?page=N; next.config.mjs rewrites that to the /p/N route so every page is
// a cached ISR page. Reading searchParams here would make the route dynamic, and
// dynamic renders hit error 1102 on the Workers Free plan.
const BASE_PATH = "/most-read"
const DESCRIPTION = "The NaijUp stories readers opened most over the last 90 days, ranked by reads."

export function listingMetadata(page = 1): Metadata {
  const title = page > 1 ? `Most Read – Page ${page}` : "Most Read"
  return {
    title,
    description: DESCRIPTION,
    alternates: { canonical: canonicalFor(BASE_PATH, page) },
    openGraph: { title, description: DESCRIPTION, url: canonicalFor(BASE_PATH, page), type: "website" },
  }
}

export async function Listing({ page }: { page: number }) {
  const data = await fetchPostPage("v1/blog/most-read/?days=90", page)
  if (!data) notFound()

  return (
    <PaginatedPosts
      eyebrow="Last 90 days"
      title="Most Read"
      description={DESCRIPTION}
      basePath={BASE_PATH}
      page={page}
      count={data.count}
      posts={data.results}
      showReads
    />
  )
}
