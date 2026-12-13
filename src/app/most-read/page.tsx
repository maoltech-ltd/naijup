import type { Metadata } from "next"
import { notFound } from "next/navigation"
import PaginatedPosts, { canonicalFor, fetchPostPage, parsePage } from "@/src/components/Blog/PaginatedPosts"

const BASE_PATH = "/most-read"
const DESCRIPTION = "The NaijUp stories readers opened most over the last 90 days, ranked by reads."

type PageProps = { searchParams: { page?: string | string[] } }

export function generateMetadata({ searchParams }: PageProps): Metadata {
  const page = parsePage(searchParams.page)
  const title = page > 1 ? `Most Read – Page ${page}` : "Most Read"
  return {
    title,
    description: DESCRIPTION,
    alternates: { canonical: canonicalFor(BASE_PATH, page) },
    openGraph: { title, description: DESCRIPTION, url: canonicalFor(BASE_PATH, page), type: "website" },
  }
}

export default async function MostReadPage({ searchParams }: PageProps) {
  const page = parsePage(searchParams.page)
  // Same 90-day window as the home page's Most Read section.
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
