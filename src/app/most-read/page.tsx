import { Listing, listingMetadata } from "./listing"

export const revalidate = 300

export const metadata = listingMetadata()

// Page 1. /most-read?page=N is rewritten to ./p/[page] (next.config.mjs).
export default function MostReadPage() {
  return <Listing page={1} />
}
