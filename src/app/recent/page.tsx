import { Listing, listingMetadata } from "./listing"

export const revalidate = 300

export const metadata = listingMetadata()

// Page 1. /recent?page=N is rewritten to ./p/[page] (next.config.mjs).
export default function RecentPostsPage() {
  return <Listing page={1} />
}
