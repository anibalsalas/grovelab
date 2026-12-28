import type { MetadataRoute } from "next";

import { urlSitio } from "@/lib/url-sitio.ts";

export default function robots(): MetadataRoute.Robots {
  const base = urlSitio();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/", "/pedido"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
