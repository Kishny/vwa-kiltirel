import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isEventPast } from "@/data/events";
import {
  getPublicEvents,
  getPublicEventBySlug,
  getPublicEventSlugs,
  type PublicEvent,
} from "@/lib/events-repository";
import { Playfair_Display } from "next/font/google";
import { getEventDate } from "@/data/events";
import { estInterne } from "@/components/events/constants/fichePresentation";
import FicheEvenementClient from "@/components/events/fiche/FicheEvenementClient";
import {
  SITE_URL,
  ORG_ADDRESS,
  absoluteUrl,
  canonicalUrl,
  organizationRef,
} from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
};

/**
 * Les fiches sont pré-rendues au build, puis régénérées toutes les
 * cinq minutes : sans cela, une correction faite en administration
 * n'apparaîtrait qu'au déploiement suivant. Un slug créé après le
 * build est rendu à la première visite.
 */
export const revalidate = 300;

/** Titres de la fiche, comme sur les autres pages refondues. */
const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-titre",
  weight: ["600", "700"],
});

/** Nombre de suggestions en bas de fiche, fixé par la maquette. */
const NOMBRE_SUGGESTIONS = 3;

export async function generateStaticParams() {
  const slugs = await getPublicEventSlugs();
  return slugs.map((slug) => ({ slug }));
}

type PriceInfo =
  | { kind: "free" }
  | { kind: "paid"; amount: number }
  | { kind: "unknown" };

/**
 * Interprète le champ `price` libre ("Gratuit", "12 €", "À confirmer"…).
 * On distingue explicitement la gratuité de l'absence d'information :
 * un événement gratuit mérite une offre à 0 € (éligible aux résultats
 * enrichis), un tarif non communiqué ne doit produire aucune offre.
 */
function parsePrice(price: string): PriceInfo {
  const normalized = price.replace(",", ".").trim().toLowerCase();

  if (
    normalized.includes("gratuit") ||
    normalized.includes("entrée libre") ||
    normalized.includes("prix libre") ||
    normalized === "libre"
  ) {
    return { kind: "free" };
  }

  const matches = normalized.match(/\d+(\.\d+)?/g);
  if (!matches || matches.length === 0) return { kind: "unknown" };

  const amount = Number(matches[0]);
  return Number.isNaN(amount) ? { kind: "unknown" } : { kind: "paid", amount };
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublicEventBySlug(slug);

  if (!event) {
    return {
      title: "Événement introuvable | Vwa Kiltirèl",
      description:
        "L’événement recherché est introuvable sur le site de Vwa Kiltirèl.",
    };
  }

  const pageUrl = canonicalUrl(`/evenements/${slug}`);
  const description =
    event.shortDescription ||
    `Découvrez ${event.title} organisé par Vwa Kiltirèl à ${event.location}.`;

  return {
    title: `${event.title} | Vwa Kiltirèl`,
    description,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: event.title,
      description,
      url: pageUrl,
      type: "article",
      images: [
        {
          url: absoluteUrl(event.image),
          width: 1200,
          height: 630,
          alt: event.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: event.title,
      description,
      images: [absoluteUrl(event.image)],
    },
  };
}

function generateEventSchema(event: PublicEvent) {
  const price = parsePrice(event.price);
  const eventUrl = canonicalUrl(`/evenements/${event.slug}`);

  // `startDate` est la seule source fiable : le champ `date` est une
  // formulation lisible ("Prévu en février 2027") que Schema.org rejette.
  const startDate = event.startDate;

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    "@id": `${eventUrl}#event`,
    name: event.title,
    description: event.shortDescription || event.description,
    url: eventUrl,
    inLanguage: "fr-FR",
    ...(startDate ? { startDate } : {}),
    ...(event.endDate ? { endDate: event.endDate } : {}),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: isEventPast(event)
      ? "https://schema.org/EventCompleted"
      : "https://schema.org/EventScheduled",
    // Schema.org exige des URLs absolues pour les images.
    image: [absoluteUrl(event.image)],
    location: {
      "@type": "Place",
      name: event.location,
      address: ORG_ADDRESS,
    },
    organizer: organizationRef,
    performer: organizationRef,
    ...(event.maxPlaces ? { maximumAttendeeCapacity: event.maxPlaces } : {}),
    ...(price.kind === "free"
      ? {
          isAccessibleForFree: true,
          offers: {
            "@type": "Offer",
            price: 0,
            priceCurrency: "EUR",
            availability: "https://schema.org/InStock",
            url: event.paymentUrl || eventUrl,
            ...(startDate ? { validFrom: startDate } : {}),
          },
        }
      : {}),
    ...(price.kind === "paid"
      ? {
          isAccessibleForFree: false,
          offers: {
            "@type": "Offer",
            price: price.amount,
            priceCurrency: "EUR",
            availability: "https://schema.org/InStock",
            url: event.paymentUrl || eventUrl,
            ...(startDate ? { validFrom: startDate } : {}),
          },
        }
      : {}),
  };
}

function generateBreadcrumbSchema(slug: string, title: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Accueil",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Événements",
        item: canonicalUrl("/evenements"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: canonicalUrl(`/evenements/${slug}`),
      },
    ],
  };
}

export default async function EventDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [event, allEvents] = await Promise.all([
    getPublicEventBySlug(slug),
    getPublicEvents(),
  ]);

  if (!event) {
    notFound();
  }

  // Suggestions : les prochains rendez-vous publics, hors fiche
  // courante. Les réunions internes en sont exclues, dans un sens
  // comme dans l'autre.
  const suggestions = allEvents
    .filter(
      (autre) =>
        autre.slug !== event.slug &&
        !isEventPast(autre) &&
        getEventDate(autre) !== null &&
        !estInterne(autre.category),
    )
    .sort((a, b) => {
      const dateA = getEventDate(a);
      const dateB = getEventDate(b);
      if (!dateA || !dateB) return 0;
      return dateA.getTime() - dateB.getTime();
    })
    .slice(0, NOMBRE_SUGGESTIONS);

  const eventSchema = generateEventSchema(event);
  const breadcrumbSchema = generateBreadcrumbSchema(slug, event.title);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div
        className={`${playfair.variable} [&_.titre]:font-[family-name:var(--font-titre)]`}
      >
        <FicheEvenementClient event={event} suggestions={suggestions} />
      </div>
    </>
  );
}