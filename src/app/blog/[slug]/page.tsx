import { apiFetch } from "@/src/utils/apiFetch";
import { toJsonLd } from "@/src/utils/sanitizeHtml";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import siteMetadata from "@/src/utils/sitemetadata";
import { metaDescription, plainText, seoTitle } from "@/src/utils/seoText";
import BlogPage from "./BlogPage";

export const revalidate = 600;

// Unlisted slugs are still rendered on first visit and then cached.
export const dynamicParams = true;

const PREBUILT_POSTS = 50;

// The newest posts are rendered during the build and shipped in the incremental
// cache, so their first visits after a deploy are cache hits instead of renders
// in the Worker (10 ms CPU on the Free plan -> error 1102). Must stay defined
// (even if empty): without it Next treats the route as fully dynamic and
// `revalidate` never applies. Never fails the build: on any API error it
// pre-builds nothing.
export async function generateStaticParams() {
  try {
    const res = await apiFetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || "https://api.naijup.ng/api/"}v1/blog/latest-posts/?page_size=${PREBUILT_POSTS}`,
      { next: { revalidate } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const posts: { slug?: string }[] = Array.isArray(data) ? data : data?.results ?? [];
    return posts
      .map((post) => post?.slug)
      // Test posts saved with raw titles as slugs contain spaces; skip them.
      .filter((slug): slug is string => !!slug && !/\s/.test(slug))
      .slice(0, PREBUILT_POSTS)
      .map((slug) => ({ slug }));
  } catch (error) {
    console.error("generateStaticParams (blog) failed:", error);
    return [];
  }
}

type BlogAuthor = {
  name?: string;
};

type AuthorProfile = {
  username?: string;
  first_name?: string;
  last_name?: string;
};

type BlogPost = {
  id?: string;
  title: string;
  category?: string;
  content?: any;
  image_links?: string;
  author?: BlogAuthor | string;
  publication_date?: string;
  updatedAt?: string;
  updated_at?: string;
  update_date?: string;
  slug: string;
  tags?: string[];
  is_premium?: boolean;
  // Not sent by the API today; used as soon as the backend adds one of them.
  meta_description?: string;
  seo_description?: string;
  excerpt?: string;
  summary?: string;
};

const baseUrl = siteMetadata.siteUrl;
const apiBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://api.naijup.ng/api/";

// Only a real 404 from the API means "no such post". Any other failure is thrown:
// answering 404 + noindex during an API hiccup tells Google to drop the article,
// while an error is retried and leaves the cached copy in place.
async function getBlog(slug: string): Promise<BlogPost | null> {
  const res = await apiFetch(`${apiBaseUrl}v1/blog/post/slug/${slug}/`, {
    next: { revalidate },
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to fetch blog: ${res.status}`);

  const blog = await res.json();
  return blog?.title ? blog : null;
}

function listResults(data: any): any[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

// Up to 6 other posts from the same category, rendered as plain links in the
// server HTML so older posts get internal links. Falls back to the category's
// latest posts when the related endpoint is empty or fails.
async function getRelatedPosts(slug: string, category?: string) {
  let posts: any[] = [];
  try {
    const res = await apiFetch(`${apiBaseUrl}v1/blog/post/slug/${slug}/related/`, {
      next: { revalidate: 300 },
    });
    if (res.ok) posts = listResults(await res.json());
  } catch (error) {
    console.error("Error fetching related posts:", error);
  }

  if (posts.length < 4 && category) {
    try {
      const res = await apiFetch(
        `${apiBaseUrl}v1/blog/latest-posts/category/${encodeURIComponent(category)}/?page_size=8`,
        { next: { revalidate: 300 } }
      );
      if (res.ok) posts = [...posts, ...listResults(await res.json())];
    } catch (error) {
      console.error("Error fetching category posts:", error);
    }
  }

  const seen = new Set([slug]);
  return posts
    .filter((post) => post?.slug && !seen.has(post.slug) && seen.add(post.slug))
    .slice(0, 6);
}

async function getAuthorProfile(authorId?: string): Promise<AuthorProfile | null> {
  if (!authorId) return null;

  try {
    const res = await apiFetch(`${apiBaseUrl}v1/user/id/${authorId}/`, {
      next: { revalidate: 300 },
    });

    if (!res.ok) return null;

    return await res.json();
  } catch (error) {
    console.error("Error fetching author profile:", error);
    return null;
  }
}

function contentBlocks(content: any): any[] {
  if (Array.isArray(content)) return content;
  if (Array.isArray(content?.blocks)) return content.blocks;
  return [];
}

// Opening text for the meta description: starts at the first real paragraph
// (editors often leave an empty "<br>" block or a short label on top) and takes
// enough following paragraphs to fill a full-length description.
function openingText(content: any) {
  const paragraphs = contentBlocks(content)
    .filter((block: any) => block.type === "paragraph")
    .map((block: any) => plainText(block.data?.text))
    .filter(Boolean);

  const start = Math.max(0, paragraphs.findIndex((text) => text.length >= 60));
  let text = "";
  for (const paragraph of paragraphs.slice(start)) {
    text = text ? `${text} ${paragraph}` : paragraph;
    if (text.length > 160) break;
  }
  return text;
}

function absoluteUrl(path?: string) {
  if (!path) return `${baseUrl}${siteMetadata.socialBanner}`;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

// The post API returns the author as a user id ("2"), so the display name
// comes from the author's profile; never publish the raw id as a name.
function authorName(author?: BlogAuthor | string, profile?: AuthorProfile | null) {
  const fromProfile =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") || profile?.username;
  if (fromProfile) return fromProfile;
  if (author && typeof author === "object" && author.name) return author.name;
  if (typeof author === "string" && author && !/^\d+$/.test(author)) return author;
  return siteMetadata.author;
}

function authorUrl(profile?: AuthorProfile | null) {
  return profile?.username ? `${baseUrl}/user/${profile.username}` : `${baseUrl}/about`;
}

function modifiedDate(blog: BlogPost) {
  return blog.update_date || blog.updatedAt || blog.updated_at || blog.publication_date;
}

// Google picks the best fit for each surface (Top Stories, Discover, search)
// from 16:9, 4:3 and 1:1 versions of the lead image.
function articleImages(src?: string) {
  const image = absoluteUrl(src);
  const match = image.match(/^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//);
  if (!match) return [image];
  const base = match[0].replace(/^http:/, "https:");
  const rest = image.slice(match[0].length);
  return [
    `${base}c_fill,g_auto,ar_16:9,w_1200,f_auto,q_auto/${rest}`,
    `${base}c_fill,g_auto,ar_4:3,w_1200,f_auto,q_auto/${rest}`,
    `${base}c_fill,g_auto,ar_1:1,w_1200,f_auto,q_auto/${rest}`,
  ];
}

// A hand-written summary wins if the API ever sends one; otherwise the opening
// paragraphs, ended on a full sentence where possible (see metaDescription).
function blogDescription(blog: BlogPost) {
  const written = [blog.meta_description, blog.seo_description, blog.excerpt, blog.summary]
    .map((value) => plainText(value))
    .find((value) => value.length >= 50);
  return metaDescription(
    written ||
      openingText(blog.content) ||
      `Read ${plainText(blog.title)} on NaijUp for Nigerian finance, markets, business, and economy insights.`
  );
}

function blogKeywords(blog: BlogPost) {
  const tags = (blog.tags || []).map((tag) => tag.replace(/^#/, "").trim()).filter(Boolean);
  if (tags.length) return tags;
  return [blog.category, ...siteMetadata.keywords].filter(Boolean) as string[];
}

function plainContent(content: any) {
  return contentBlocks(content)
    .map((block: any) => block.data?.text || "")
    .join(" ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const blog = await getBlog(params.slug);

  if (!blog) {
    return {
      title: "Blog Post Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const blogUrl = `${baseUrl}/blog/${params.slug}`;
  // A real 1200x675 crop, so the width/height declared below are true.
  const image = articleImages(blog.image_links)[0];
  const isCropped = image !== absoluteUrl(blog.image_links);
  const description = blogDescription(blog);
  // Same request as the page body's, so Next serves it from the fetch cache.
  const profile = await getAuthorProfile(blog.author as unknown as string);
  const author = authorName(blog.author, profile);

  return {
    // <title> only: kept near 60 characters. og/twitter titles and the H1 keep
    // the full headline.
    title: seoTitle(blog.title),
    description,
    keywords: blogKeywords(blog),
    authors: [{ name: author, url: authorUrl(profile) }],
    alternates: {
      canonical: blogUrl,
    },
    openGraph: {
      title: blog.title,
      description,
      url: blogUrl,
      siteName: siteMetadata.siteName,
      images: [
        {
          url: image,
          ...(isCropped ? { width: 1200, height: 675 } : {}),
          alt: blog.title,
        },
      ],
      type: "article",
      publishedTime: blog.publication_date,
      modifiedTime: modifiedDate(blog),
      authors: [authorUrl(profile)],
      section: blog.category,
      tags: blogKeywords(blog),
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description,
      images: [image],
      creator: "@official_naijup",
      site: "@official_naijup",
    },
  };
}

function BlogStructuredData({
  blog,
  slug,
  profile,
}: {
  blog: BlogPost;
  slug: string;
  profile: AuthorProfile | null;
}) {
  const url = `${baseUrl}/blog/${slug}`;
  const author = authorName(blog.author, profile);
  const description = blogDescription(blog);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        "@id": `${url}#article`,
        headline: blog.title,
        image: articleImages(blog.image_links),
        author: {
          "@type": "Person",
          name: author,
          url: authorUrl(profile),
        },
        publisher: {
          "@type": "NewsMediaOrganization",
          "@id": `${baseUrl}/#organization`,
          name: siteMetadata.siteName,
          logo: {
            "@type": "ImageObject",
            url: absoluteUrl(siteMetadata.siteLogo),
          },
        },
        datePublished: blog.publication_date,
        dateModified: modifiedDate(blog),
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": url,
        },
        articleSection: blog.category,
        keywords: blogKeywords(blog).join(", "),
        description,
        isAccessibleForFree: !blog.is_premium,
        ...(blog.is_premium
          ? {
              hasPart: {
                "@type": "WebPageElement",
                isAccessibleForFree: false,
                cssSelector: ".premium-paywall",
              },
            }
          : {}),
        wordCount: plainContent(blog.content).split(" ").filter(Boolean).length || undefined,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: baseUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: blog.category || "Blog",
            item: `${baseUrl}/categories/${blog.category}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: blog.title,
            item: url,
          },
        ],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }}
    />
  );
}

export default async function BlogSEOPage({ params }: { params: { slug: string } }) {
  const blog = await getBlog(params.slug);

  if (!blog) {
    notFound();
  }

  const [relatedPosts, author] = await Promise.all([
    getRelatedPosts(params.slug, blog.category),
    getAuthorProfile(blog.author as unknown as string),
  ]);

  return (
    <>
      <BlogStructuredData blog={blog} slug={params.slug} profile={author} />
      <BlogPage blog={blog as any} relatedPosts={relatedPosts} author={author} />
    </>
  );
}
