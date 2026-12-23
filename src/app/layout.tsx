import { toJsonLd } from "@/src/utils/sanitizeHtml";
import siteMetadata from "../utils/sitemetadata"
import type { Metadata, Viewport } from "next"
import "./globals.css"
import ClientWrapper from "./ClientWrapper"
import Script from "next/script"

const siteUrl = siteMetadata.siteUrl
const logoUrl = `${siteUrl}${siteMetadata.siteLogo}`
const socialBannerUrl = `${siteUrl}${siteMetadata.socialBanner}`

// JSON-LD Organization Schema
const jsonLdOrganization = {
  "@context": "https://schema.org",
  "@type": "NewsMediaOrganization",
  "@id": `${siteUrl}/#organization`,
  name: "NaijUp",
  alternateName: ["NaijUp Finance", "NaijUp Financial Magazine"],
  url: siteUrl,
  logo: logoUrl,
  description: siteMetadata.description,
  sameAs: [
    siteMetadata.twitter,
    siteMetadata.facebook,
    siteMetadata.linkedin,
  ],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "editorial",
    email: siteMetadata.email,
    url: `${siteUrl}/contact`,
  },
}

// JSON-LD WebSite Schema for search
const jsonLdWebSite = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "NaijUp",
  url: siteUrl,
  inLanguage: siteMetadata.locale,
  publisher: {
    "@id": `${siteUrl}/#organization`,
  },
  potentialAction: {
    "@type": "SearchAction",
    target: `${siteUrl}/categories/all?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
}

// JSON-LD finance entity


export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(siteMetadata.siteUrl),
  title: {
    // Short suffix: the full site title added 60+ characters to every headline.
    template: `%s | ${siteMetadata.siteName}`,
    default: siteMetadata.title,
  },
  icons: {
    icon: "/image/favicon.ico",
    shortcut: "/image/favicon.ico",
    apple: "/image/naijup-logo.png",
  },
  description: siteMetadata.description,
  keywords: siteMetadata.keywords,
  authors: [{ name: siteMetadata.author, url: `${siteUrl}/about` }],
  creator: "NaijUp",
  publisher: "NaijUp",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: siteMetadata.title,
    description: siteMetadata.description,
    url: siteUrl,
    siteName: siteMetadata.siteName,
    images: [
      {
        url: socialBannerUrl,
        width: 307,
        height: 307,
        alt: `${siteMetadata.title} - Nigerian Financial News`,
      },
    ],
    locale: siteMetadata.locale,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: siteMetadata.title,
    images: [socialBannerUrl],
    description: siteMetadata.description,
    creator: "@official_naijup",
    site: "@official_naijup",
  },
  alternates: {
    canonical: siteUrl,
    types: {
      "application/rss+xml": siteMetadata.feed,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  category: "finance",
  // Lets AdSense verify the site without the ad tag in the server HTML.
  other: { "google-adsense-account": "ca-pub-9335680421453806" },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="bg-light dark:bg-dark">
      <head>
        {/* Preconnect to external domains for faster loading.
            Images are served straight from Cloudinary (see utils/imageLoader). */}
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="preconnect" href="https://api.naijup.ng" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />

        {/* Pauses ads early for a reader already known to have a paid, ad-free
            subscription (flag saved by <AdSense /> on an earlier visit). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var u=JSON.parse(JSON.parse(localStorage.getItem("persist:root")||"{}").user||"{}");if(u.token&&localStorage.getItem("naijup:ad-free")==="1"){(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1;document.documentElement.classList.add("naijup-ad-free")}}catch(e){}`,
          }}
        />
        <link
          rel="alternate"
          type="application/rss+xml"
          title={`${siteMetadata.siteName} latest finance news`}
          href={siteMetadata.feed}
        />
        
        {/* JSON-LD Organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLdOrganization) }}
        />

        {/* JSON-LD WebSite */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLdWebSite) }}
        />
      </head>
      <body
        className="font-mr bg-light dark:bg-dark"
      >
        <ClientWrapper>{children}</ClientWrapper>

        {/* Google AdSense (Auto ads), on every page. Keep it lazyOnload: loaded any
            earlier it inserts ads before React hydrates, and React then rebuilds
            the page without them (errors 418/423). */}
        <Script
          id="google-adsense"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9335680421453806"
          strategy="lazyOnload"
          crossOrigin="anonymous"
        />

        {/* Google Ads tag: lazyOnload keeps ~150 KB of gtag.js off the critical
            path (it was competing with the hero image for bandwidth). */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-933643807"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-933643807');
          `}
        </Script>
      </body>
    </html>
  )
}
