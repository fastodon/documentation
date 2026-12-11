import { docsUrl } from "@/lib/config"
import type { MetadataRoute } from "next"
import { source } from "@/lib/source"

// Written to sitemap.xml at build time, one entry per page.
export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  return source.getPages().map((page) => ({ url: `${docsUrl}${page.url}`, lastModified: new Date() }))
}
