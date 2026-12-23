"use client"

// Global next/image loader. Cloudinary images are resized and format-converted
// by Cloudinary itself (f_auto picks avif/webp per browser) instead of the platform
// /_next/image optimizer, so no image optimizer is needed on Cloudflare Workers
// and none of Vercel's image optimization quota is used.
const CLOUDINARY_UPLOAD = /^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//

type LoaderParams = { src: string; width: number; quality?: number }

export default function imageLoader({ src, width, quality }: LoaderParams): string {
  const match = src.match(CLOUDINARY_UPLOAD)
  if (match) {
    const base = match[0].replace(/^http:/, "https:")
    const rest = src.slice(match[0].length)
    // Renditions up to 640px (thumbnails, cards, small phones) use Cloudinary's
    // "eco" auto-quality: about 18% fewer bytes. Larger ones keep "auto" because
    // many covers are infographics with small text.
    const q = quality ?? (width <= 640 ? "auto:eco" : "auto")
    return `${base}f_auto,q_${q},w_${width},c_limit/${rest}`
  }
  // Local /public assets and other hosts are served as-is.
  return src
}
