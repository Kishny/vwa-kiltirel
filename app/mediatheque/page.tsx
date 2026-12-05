import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import { SITE_URL } from "@/lib/seo";
import { getPublicEvents } from "@/lib/events-repository";
import { COLLECTION_PHOTOS } from "@/components/mediatheque/mediathequeData";
import MediathequePageClient from "@/components/mediatheque/MediathequePageClient";

/**
 * Titres de la page, comme sur /association et /evenements. La police
 * est chargée ici et appliquée par la classe `.titre`, donc cantonnée
 * à cette page.
 */
const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-titre",
  weight: ["600", "700"],
});

/**
 * Les collections à venir suivent la programmation : titres et liens
 * sont lus depuis la base, pas recopiés. Régénération toutes les cinq
 * minutes, comme la page des événements.
 */
export const revalidate = 300;


// ============================================
// MÉTADONNÉES SEO PREMIUM
// ============================================
export const metadata: Metadata = {
  title: "Médiathèque | L'âme de Vwa Kiltirèl en images",
  description:
    "Explorez l'essence de Vwa Kiltirèl à travers notre médiathèque : une collection précieuse de moments capturés lors de nos ateliers, rencontres et célébrations afro-descendantes à Tours.",
  keywords: [
    "médiathèque culturelle Tours",
    "photographie événementielle afro-caribéenne",
    "souvenirs visuels Vwa Kiltirèl",
    "galerie d'art culturel Tours",
    "moments associatifs en images",
    "mémoire collective afro-descendante",
    "patrimoine culturel Tours",
    "instantanés créoles",
  ],
  authors: [{ name: "Vwa Kiltirèl" }],
  creator: "Vwa Kiltirèl",
  publisher: "Vwa Kiltirèl",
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
  openGraph: {
    title: "Médiathèque Vwa Kiltirèl | L'âme de notre communauté",
    description:
      "Plongez dans l'univers visuel de Vwa Kiltirèl : une collection authentique de nos moments les plus précieux, célébrant la richesse des cultures afro-descendantes à Tours.",
    url: "https://vwakiltirel-asso.org/mediatheque",
    siteName: "Vwa Kiltirèl",
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/images/og/mediatheque-og.jpg",
        width: 1200,
        height: 630,
        alt: "Médiathèque Vwa Kiltirèl - Notre héritage visuel",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Médiathèque Vwa Kiltirèl | Galerie d'âme",
    description:
      "Découvrez notre collection de moments précieux : ateliers, célébrations et vie associative de Vwa Kiltirèl à Tours.",
    images: ["/images/og/mediatheque-og.jpg"],
    site: "@vwa_kiltirel",
    creator: "@vwa_kiltirel",
  },
  alternates: {
    canonical: "https://vwakiltirel-asso.org/mediatheque",
  },
  verification: {
    google: "votre-code-verification-google",
  },
  category: "médiathèque culturelle",
};

export default async function MediathequePage() {
  // Un slug absent de la base est simplement ignoré : la section
  // disparaît plutôt que d'afficher une collection qui n'existe pas.
  const tous = await getPublicEvents();
  const collections = Object.keys(COLLECTION_PHOTOS).flatMap((slug) => {
    const trouve = tous.find((event) => event.slug === slug);
    return trouve ? [trouve] : [];
  });

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Médiathèque",
        item: `${SITE_URL}/mediatheque`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div
        className={`${playfair.variable} [&_.titre]:font-[family-name:var(--font-titre)]`}
      >
        <MediathequePageClient collections={collections} />
      </div>
    </>
  );
}
