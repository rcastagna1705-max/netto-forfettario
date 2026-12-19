import type { MetadataRoute } from "next";
import { SITO } from "@/config/sito";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITO.url}/sitemap.xml`,
  };
}
