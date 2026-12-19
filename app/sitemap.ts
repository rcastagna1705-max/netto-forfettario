import type { MetadataRoute } from "next";
import { SITO } from "@/config/sito";
import { GUIDE } from "@/lib/guide";
import { parametriAnno } from "@/config/fiscale";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const agg = parametriAnno().verificatoIl;
  const pagine = ["/", "/come-calcoliamo/", "/guide/", "/privacy/", "/disclaimer/"].map((p) => ({
    url: `${SITO.url}${p}`,
    lastModified: agg,
    changeFrequency: "monthly" as const,
    priority: p === "/" ? 1 : 0.5,
  }));
  const guide = GUIDE.map((g) => ({
    url: `${SITO.url}/guide/${g.slug}/`,
    lastModified: g.aggiornata,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));
  return [...pagine, ...guide];
}
