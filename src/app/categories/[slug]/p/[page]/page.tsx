import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryListing, categoryMetadata } from "../../categoryPage";

export const revalidate = 300;
export const dynamicParams = true;

// Rendered on first visit, then cached. Must stay defined: without it Next
// treats the route as fully dynamic (`no-store`) and `revalidate` never applies.
export function generateStaticParams() {
  return [];
}

type Params = { params: { slug: string; page: string } };

// Internal route: readers and crawlers use /categories/x?page=N, which
// next.config.mjs rewrites here, so pages are cached like any ISR page instead of
// being rendered on every request. The canonical is the ?page=N URL.
function pageNumber(value: string) {
  const page = Number(value);
  return /^\d+$/.test(value) && page >= 1 && page <= 1000 ? page : null;
}

export function generateMetadata({ params }: Params): Metadata {
  const page = pageNumber(params.page);
  if (!page) return { title: "Page Not Found", robots: { index: false, follow: false } };
  return categoryMetadata(params.slug, page);
}

export default function CategoryPageN({ params }: Params) {
  const page = pageNumber(params.page);
  if (!page) notFound();
  return <CategoryListing slug={params.slug} page={page} />;
}
