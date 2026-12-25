import { apiFetch } from "@/src/utils/apiFetch";
import Link from "next/link"
import { Eye } from "lucide-react"
import BlogLayoutThree from "./BlogLayoutThree"
import { formatReads } from "@/src/utils"
import { apiBaseUrl } from "@/src/app/homeData"
import siteMetadata from "@/src/utils/sitemetadata"

export const POSTS_PER_PAGE = 12

export function parsePage(value?: string | string[]) {
  const page = Number(Array.isArray(value) ? value[0] : value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

/**
 * Normalises either a DRF page ({count, next, previous, results}) or a plain
 * list (sliced here) into one page. Returns null for a page past the end.
 */
export function toPage(data: any, page: number): { results: any[]; count: number } | null {
  if (Array.isArray(data)) {
    const results = data.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE)
    if (page > 1 && !results.length) return null
    return { results, count: data.length }
  }
  const results: any[] = Array.isArray(data?.results) ? data.results : []
  return { results, count: Number(data?.count) || results.length }
}

/**
 * Fetch one page of a paginated post list. Returns null for a page past the end.
 * Other failures throw: these pages are cached (ISR), and an error keeps the
 * previous copy instead of caching an empty listing.
 */
export async function fetchPostPage(path: string, page: number) {
  const sep = path.includes("?") ? "&" : "?"
  const res = await apiFetch(`${apiBaseUrl}${path}${sep}page=${page}&page_size=${POSTS_PER_PAGE}`, {
    next: { revalidate: 300 },
  })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Post list fetch failed for ${path}: ${res.status}`)
  return toPage(await res.json(), page)
}

export function pageUrl(basePath: string, page: number) {
  return page > 1 ? `${basePath}?page=${page}` : basePath
}

export function canonicalFor(basePath: string, page: number) {
  return `${siteMetadata.siteUrl}${pageUrl(basePath, page)}`
}

type Props = {
  eyebrow: string
  title: string
  description: string
  basePath: string
  page: number
  count: number
  posts: any[]
  showReads?: boolean
}

/** Server-rendered page links (?page=N), crawlable as plain <a href>. */
export function PaginationNav({ basePath, page, count }: { basePath: string; page: number; count: number }) {
  const totalPages = Math.max(1, Math.ceil(count / POSTS_PER_PAGE))
  if (totalPages <= 1) return null
  const first = Math.max(1, Math.min(page - 2, totalPages - 4))
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => first + i)
  const linkClass =
    "inline-flex min-w-9 items-center justify-center rounded-full border border-dark/15 px-3 py-1.5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent dark:border-light/20 dark:hover:border-accentDark dark:hover:text-accentDark"

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-2 px-5 pt-14 sm:px-10 md:px-24 sxl:px-32"
    >
      {page > 1 && (
        <Link href={pageUrl(basePath, page - 1)} rel="prev" className={linkClass}>
          Previous
        </Link>
      )}
      {pages.map((n) =>
        n === page ? (
          <span
            key={n}
            aria-current="page"
            className="inline-flex min-w-9 items-center justify-center rounded-full bg-dark px-3 py-1.5 text-sm font-semibold text-light dark:bg-light dark:text-dark"
          >
            {n}
          </span>
        ) : (
          <Link key={n} href={pageUrl(basePath, n)} className={linkClass}>
            {n}
          </Link>
        )
      )}
      {page < totalPages && (
        <Link href={pageUrl(basePath, page + 1)} rel="next" className={linkClass}>
          Next
        </Link>
      )}
    </nav>
  )
}

export default function PaginatedPosts({ eyebrow, title, description, basePath, page, count, posts, showReads }: Props) {
  return (
    <main className="mt-12 flex flex-col text-dark dark:text-light">
      <div className="px-5 sm:px-10 md:px-24 sxl:px-32">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent dark:text-accentDark">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-bold md:text-5xl">
          {title}
          {page > 1 && <span className="ml-3 text-lg font-semibold text-gray dark:text-light/50">Page {page}</span>}
        </h1>
        <p className="mt-3 max-w-2xl text-gray dark:text-light/60">{description}</p>
      </div>

      {posts.length ? (
        <ol className="grid grid-cols-1 gap-x-8 gap-y-12 px-5 pt-10 sm:grid-cols-2 sm:px-10 md:px-24 lg:grid-cols-3 sxl:px-32">
          {posts.map((blog: any) => (
            <li key={blog.id || blog.slug} className="relative">
              <BlogLayoutThree blog={blog} />
              {showReads && (
                <p className="mt-2 inline-flex items-center gap-1 text-xs text-gray dark:text-light/50">
                  <Eye size={14} aria-hidden />
                  {formatReads(blog.views_count)} reads
                </p>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <div className="px-5 py-16 text-gray dark:text-light/60 sm:px-10 md:px-24 sxl:px-32">No posts found.</div>
      )}

      <PaginationNav basePath={basePath} page={page} count={count} />
    </main>
  )
}
