/** @type {import('next').NextConfig} */
const nextConfig = {
  // One codebase, two hosts: Vercel sets VERCEL=1 at build time, anything else is
  // the Cloudflare (OpenNext) build. Used by the admin hosting panel.
  env: {
    NEXT_PUBLIC_HOSTING: process.env.VERCEL ? 'vercel' : 'cloudflare',
  },
  compress: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  images: {
    // Cloudinary does the resizing/format conversion; see src/utils/imageLoader.ts
    loader: 'custom',
    loaderFile: './src/utils/imageLoader.ts',
    // Capped at 1600: no layout on the site renders an image wider than ~1440 CSS
    // px, and dropping the 1920/2048 rungs avoids multi-hundred-KB downloads on
    // large/retina screens. 480 gives small phones and half-width cards a closer fit.
    deviceSizes: [480, 640, 750, 828, 1080, 1280, 1600],
    // Nothing is rendered below 64px wide at 1x, and every extra rung is repeated
    // in the srcset of every image, so the tiny ones only added HTML weight.
    imageSizes: [64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'img.icons8.com',
        port: '',
        pathname: '/**',
      },
    ],
  },

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },

  experimental: {
    optimizePackageImports: [
      'lucide-react',
      '@reduxjs/toolkit',
      'react-redux',
      'swiper',
      '@nextui-org/react',
    ],
  },

  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|ico)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/fonts/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          // Browsers only ever use HTTPS for the site and its subdomains for a
          // year. Add "; preload" and submit to hstspreload.org only once every
          // subdomain is confirmed to serve HTTPS (preload is hard to undo).
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
          },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
          // Report-only first: AdSense loads from many Google hosts, so check the
          // browser console for violations before switching the key to
          // 'Content-Security-Policy' to enforce it.
          {
            key: 'Content-Security-Policy-Report-Only',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://www.googletagmanager.com https://*.google.com https://*.adtrafficquality.google https://s3.tradingview.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://res.cloudinary.com https://img.icons8.com https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.google.com.ng https://www.googletagmanager.com",
              "font-src 'self' data:",
              "connect-src 'self' https://api.naijup.ng https://*.google.com https://*.googlesyndication.com https://*.doubleclick.net https://*.adtrafficquality.google https://www.googletagmanager.com",
              "frame-src https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://www.youtube.com https://*.tradingview.com https://*.tradingview-widget.com",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "object-src 'none'",
            ].join('; '),
          },
        ],
      },
    ]
  },

  // Paginated listings keep public URLs like /recent?page=2, but are served by
  // internal /p/[page] routes. Reading searchParams would make the pages dynamic
  // (rendered on every request, error 1102 on Workers Free); as path routes they
  // are cached ISR pages. beforeFiles, because OpenNext skips afterFiles rewrites
  // for static routes such as /recent.
  async rewrites() {
    const page = [{ type: 'query', key: 'page', value: '^(?<page>[1-9]\\d{0,3})$' }]
    return {
      beforeFiles: [
        { source: '/categories/:slug', has: page, destination: '/categories/:slug/p/:page' },
        { source: '/recent', has: page, destination: '/recent/p/:page' },
        { source: '/most-read', has: page, destination: '/most-read/p/:page' },
      ],
      afterFiles: [],
      fallback: [],
    }
  },

  async redirects() {
    return [
      // www -> apex (previously in vercel.json). The explicit "/" rule is needed
      // because OpenNext leaves an empty :path* unsubstituted in the Location.
      {
        source: '/',
        has: [{ type: 'host', value: 'www.naijup.ng' }],
        destination: 'https://naijup.ng/',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.naijup.ng' }],
        destination: 'https://naijup.ng/:path*',
        permanent: true,
      },
      {
        source: '/home',
        destination: '/',
        permanent: true,
      },
    ]
  },
}

export default nextConfig

// Exposes Cloudflare bindings (R2, env vars) to `next dev`.
if (process.env.NODE_ENV === 'development') {
  const { initOpenNextCloudflareForDev } = await import('@opennextjs/cloudflare')
  initOpenNextCloudflareForDev()
}
