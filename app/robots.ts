import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Espaces techniques ou transactionnels : aucun intérêt en résultat
        // de recherche, et ils consommeraient du budget de crawl.
        //
        // /signatures/ contient les bannières des signatures e-mail. Elles
        // doivent rester accessibles — Gmail va les chercher pour les
        // afficher — mais elles n'ont rien à faire dans Google Images.
        disallow: ["/admin/", "/api/", "/unsubscribe", "/signatures/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
