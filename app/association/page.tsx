import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import AssociationPageClient, {
  type ProjetCard,
} from "@/components/association/AssociationPageClient";
import { CONTACTS } from "@/lib/contacts";
import { SOCIAL_PROFILES } from "@/lib/seo";
import { getPublicEvents } from "@/lib/events-repository";

/**
 * Les six projets mis en avant renvoient à des événements réels. Le
 * visuel vient du dossier d'assets, le titre et le descriptif de la
 * base : modifier une fiche dans l'administration met la page à jour
 * sans toucher au code.
 */
const PROJETS_EN_AVANT: { slug: string; image: string }[] = [
  { slug: "racines-vibrations", image: "/images/association/projets/racines-vibrations.webp" },
  { slug: "lang-tambour", image: "/images/association/projets/lang-tambour.webp" },
  { slug: "saveurs-savoirs", image: "/images/association/projets/saveurs-savoirs.webp" },
  { slug: "kreol-night-1", image: "/images/association/projets/kreyol-night.webp" },
  { slug: "souvenirs-iles", image: "/images/association/projets/souvenirs-iles.webp" },
  { slug: "memoires-vivantes", image: "/images/association/projets/memoires-vivantes.webp" },
];

/**
 * Les titres de la maquette sont en serif à fort contraste. Le reste du
 * site n'embarque aucune police personnalisée : celle-ci est donc
 * chargée ici seulement, exposée en variable CSS et appliquée sur le
 * conteneur de la page. Aucune autre page n'en paie le coût.
 */
const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-titre",
  weight: ["600", "700"],
});

/** Régénérée avec la programmation, comme les pages d'événements. */
export const revalidate = 300;

async function loadProjets(): Promise<ProjetCard[]> {
  try {
    const events = await getPublicEvents();
    const bySlug = new Map(events.map((event) => [event.slug, event]));

    // Un projet dont la fiche a été dépubliée disparaît simplement de
    // la grille : pas de carte qui mène à une page absente.
    return PROJETS_EN_AVANT.flatMap(({ slug, image }) => {
      const event = bySlug.get(slug);
      if (!event) return [];

      return [{
        slug,
        image,
        title: event.title,
        description: event.shortDescription || event.category || "",
      }];
    });
  } catch (error) {
    console.error("/association : projets indisponibles", error);
    return [];
  }
}

// ============================================
// MÉTADONNÉES SEO COMPLÈTES
// ============================================
export const metadata: Metadata = {
  title: "Association Vwa Kiltirèl | Culture afro-caribéenne à Tours",
  description:
    "Vwa Kiltirèl est une association culturelle à Tours qui valorise les cultures afro-descendantes, créoles et caribéennes à travers des événements, ateliers et moments de transmission.",
  keywords: [
    "association culturelle Tours",
    "culture afro-caribéenne",
    "Vwa Kiltirèl",
    "événements culturels Tours",
    "transmission culturelle",
    "association afro-descendante",
    "créole",
    "caribéen",
    "musique Tours",
    "ateliers culturels",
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
    title: "Vwa Kiltirèl | Association culturelle à Tours",
    description:
      "Découvrez l'association Vwa Kiltirèl, sa mission, ses valeurs et ses projets pour valoriser les cultures afro-descendantes, créoles et caribéennes à Tours.",
    url: "https://vwakiltirel-asso.org/association",
    siteName: "Vwa Kiltirèl",
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/images/og/association-og.jpg",
        width: 1200,
        height: 630,
        alt: "Vwa Kiltirèl - Association culturelle à Tours",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vwa Kiltirèl | Association culturelle à Tours",
    description:
      "Découvrez l'association Vwa Kiltirèl, sa mission, ses valeurs et ses projets pour valoriser les cultures afro-descendantes.",
    images: ["/images/og/association-og.jpg"],
    site: "@vwa_kiltirel",
    creator: "@vwa_kiltirel",
  },
  alternates: {
    canonical: "https://vwakiltirel-asso.org/association",
  },
  verification: {
    google: "votre-code-verification-google",
  },
  category: "association culturelle",
};

// ============================================
// DONNÉES STRUCTURÉES JSON-LD
// ============================================
function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Vwa Kiltirèl",
    alternateName: "Vwa Kiltirèl Association",
    url: "https://vwakiltirel-asso.org",
    logo: "https://vwakiltirel-asso.org/logo.png",
    image: "https://vwakiltirel-asso.org/images/og/association-og.jpg",
    description:
      "Association culturelle basée à Tours valorisant les cultures afro-descendantes, créoles et caribéennes à travers des événements, ateliers et moments de transmission.",
    foundingDate: "2025",
    foundingLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Tours",
        addressRegion: "Centre-Val de Loire",
        addressCountry: "FR",
      },
    },
    location: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Tours",
        addressRegion: "Centre-Val de Loire",
        addressCountry: "FR",
      },
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Tours",
      addressRegion: "Centre-Val de Loire",
      addressCountry: "FR",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "contact",
      email: CONTACTS.contact,
      availableLanguage: ["French"],
    },
    // Les profils viennent de lib/seo.ts. Cette page en déclarait
    // trois autres, écrits à la main : un Facebook et un Instagram
    // aux pseudonymes différents des vrais comptes, et un LinkedIn
    // qui n'existe pas. Annoncer à Google deux jeux de profils
    // contradictoires pour la même association dessert exactement ce
    // que sameAs sert à construire.
    sameAs: SOCIAL_PROFILES,
    founder: [
      {
        "@type": "Person",
        name: "Maud ARON",
      },
      {
        "@type": "Person",
        name: "Jean VOLCY",
      },
    ],
  };
}

function generateWebPageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "À propos de Vwa Kiltirèl",
    description:
      "Découvrez l'association Vwa Kiltirèl, sa mission, ses valeurs, son équipe et sa vision culturelle à Tours.",
    url: "https://vwakiltirel-asso.org/association",
    mainEntity: {
      "@type": "Organization",
      name: "Vwa Kiltirèl",
      description:
        "Association culturelle à Tours valorisant les cultures afro-descendantes, créoles et caribéennes.",
    },
  };
}

function generateBreadcrumbSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Accueil",
        item: "https://vwakiltirel-asso.org",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Association",
        item: "https://vwakiltirel-asso.org/association",
      },
    ],
  };
}

export default async function AssociationPage() {
  const projets = await loadProjets();
  const organizationSchema = generateOrganizationSchema();
  const webpageSchema = generateWebPageSchema();
  const breadcrumbSchema = generateBreadcrumbSchema();

  return (
    <>
      {/* JSON-LD Schema.org pour le SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webpageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Client Component avec animations */}
      <AssociationPageClient projets={projets} fontClass={playfair.variable} />
    </>
  );
}
