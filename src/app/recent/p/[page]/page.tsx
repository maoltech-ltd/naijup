import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Listing, listingMetadata } from "../../listing"

export const revalidate = 300
export const dynamicParams = true

// Rendered on first visit, then cached. Must stay defined: without it Next
// treats the route as fully dynamic and `revalidate` never applies.
export function generateStaticParams() {
  return []
}

type Params = { params: { page: string } }

// Internal route behind /recent?page=N (see next.config.mjs). Canonical is the ?page=N URL.
function pageNumber(value: string) {
  const page = Number(value)
  return /^\d+$/.test(value) && page >= 1 && page <= 1000 ? page : null
}

export function generateMetadata({ params }: Params): Metadata {
  const page = pageNumber(params.page)
  if (!page) return { title: "Page Not Found", robots: { index: false, follow: false } }
  return listingMetadata(page)
}

export default function RecentPostsPageN({ params }: Params) {
  const page = pageNumber(params.page)
  if (!page) notFound()
  return <Listing page={page} />
}
