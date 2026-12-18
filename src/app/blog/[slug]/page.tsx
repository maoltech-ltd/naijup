import { toJsonLd } from "@/src/utils/sanitizeHtml";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import siteMetadata from "@/src/utils/sitemetadata";
import BlogPage from "./BlogPage";

export const revalidate = 600;

// Nothing is built ahead of time, but without this Next treats the route as fully
// dynamic (`no-store`) and `revalidate` never applies.
export function generateStaticParams() {
  return [];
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
};

const baseUrl = siteMetadata.siteUrl;
const apiBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://api.naijup.ng/api/";

// Only a real 404 from the API means "no such post". Any other failure is thrown:
// answering 404 + noindex during an API hiccup tells Google to drop the article,
// while an error is retried and leaves the cached copy in place.
async function getBlog(slug: string): Promise<BlogPost | null> {
  const res = await fetch(`${apiBaseUrl}v1/blog/post/slug/${slug}/`, {
    next: { revalidate },
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to fetch blog: ${res.status}`);

  const blog = await res.json();
  return blog?.title ? blog : null;
}

async function getRelatedPosts(slug: string) {
  try {
    const res = await fetch(`${apiBaseUrl}v1/blog/post/slug/${slug}/related/`, {
      next: { revalidate: 300 },
    });

    if (!res.ok) return [];

    return await res.json();
  } catch (error) {
    console.error("Error fetching related posts:", error);
    return [];
  }
}

async function getAuthorProfile(authorId?: string): Promise<AuthorProfile | null> {
  if (!authorId) return null;

  try {
    const res = await fetch(`${apiBaseUrl}v1/user/id/${authorId}/`, {
      next: { revalidate: 300 },
    });

    if (!res.ok) return null;

    return await res.json();
  } catch (error) {
    console.error("Error fetching author profile:", error);
    return null;
  }
}

function stripHtml(value = "") {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function contentBlocks(content: any): any[] {
  if (Array.isArray(content)) return content;
  if (Array.isArray(content?.blocks)) return content.blocks;
  return [];
}

function firstParagraph(content: any) {
  // Editors often leave an empty "<br>" block or a short label on top; those made
  // the meta description fall back to filler text.
  const paragraphs = contentBlocks(content)
    .filter((block: any) => block.type === "paragraph")
    .map((block: any) => stripHtml(block.data?.text))
    .filter(Boolean);

  return paragraphs.find((text) => text.length >= 60) || paragraphs[0] || "";
}

function truncateDescription(value: string) {
  if (value.length <= 160) return value;
  return `${value.slice(0, 157).trim()}...`;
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

function blogDescription(blog: BlogPost) {
  return truncateDescription(
    firstParagraph(blog.content) ||
      `Read ${blog.title} on NaijUp for Nigerian finance, markets, business, and economy insights.`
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
    title: blog.title,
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
    getRelatedPosts(params.slug),
    getAuthorProfile(blog.author as unknown as string),
  ]);

  return (
    <>
      <BlogStructuredData blog={blog} slug={params.slug} profile={author} />
      <BlogPage blog={blog as any} relatedPosts={relatedPosts} author={author} />
    </>
  );
}
