import type { Metadata } from "next";
import { categories } from "@/src/utils/props";
import { CategoryListing, categoryMetadata } from "./categoryPage";

export const revalidate = 300;
export const dynamicParams = true;

// The fixed category list is cheap to pre-build, so first visits after a deploy
// are cache hits. Must stay defined: without it Next treats the route as fully
// dynamic (`no-store`) and `revalidate` never applies.
export function generateStaticParams() {
  return ["all", ...categories.map((category) => category.name)].map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  return categoryMetadata(params.slug);
}

// Page 1. /categories/x?page=N is rewritten to ./p/[page] (next.config.mjs).
export default function CategoryPage({ params }: { params: { slug: string } }) {
  return <CategoryListing slug={params.slug} page={1} />;
}
