import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Lets search engines crawl everything except the editor: /robots.txt */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/admin" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
