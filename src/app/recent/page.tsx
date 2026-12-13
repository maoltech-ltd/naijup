import type { Metadata } from "next"
import { notFound } from "next/navigation"
import PaginatedPosts, { canonicalFor, fetchPostPage, parsePage } from "@/src/components/Blog/PaginatedPosts"

const BASE_PATH = "/recent"
const DESCRIPTION = "The latest Nigerian finance, markets, economy, business and startup stories from NaijUp, newest first."

type PageProps = { searchParams: { page?: string | string[] } }

export function generateMetadata({ searchParams }: PageProps): Metadata {
  const page = parsePage(searchParams.page)
  const title = page > 1 ? `Recent Posts – Page ${page}` : "Recent Posts"
  return {
    title,
    description: DESCRIPTION,
    alternates: { canonical: canonicalFor(BASE_PATH, page) },
    openGraph: { title, description: DESCRIPTION, url: canonicalFor(BASE_PATH, page), type: "website" },
  }
}

export default async function RecentPostsPage({ searchParams }: PageProps) {
  const page = parsePage(searchParams.page)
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
