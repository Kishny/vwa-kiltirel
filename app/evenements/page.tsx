// app/evenements/page.tsx
// =========================================================
// Programmation publique.
//
// Page serveur : les événements viennent de la base, avec repli sur
// data/events.ts si elle est injoignable. Le tri passé / à venir et
// tout le balisage Schema.org sont calculés ici ; l'interactivité —
// bascule de vue et filtre par catégorie — vit dans EventsListClient.
//
// Le balisage était auparavant produit dans le composant client à
// partir des listes filtrées. Le robot ne voyait de toute façon que
// le rendu initial, sans filtre actif : la sortie est identique, mais
// elle ne dépend plus d'un état d'interface.
//
// Les métadonnées restent définies dans app/evenements/layout.tsx.
// =========================================================

import {
  ORG_ADDRESS,
  absoluteUrl,
  canonicalUrl,
  organizationRef,
} from "@/lib/seo";
import { Playfair_Display } from "next/font/google";
import { getPublicEvents, type PublicEvent } from "@/lib/events-repository";
import EventsPageClient from "@/components/events/EventsPageClient";

/**
 * Titres de la page, comme sur /association. La police est chargée
 * ici et appliquée par la classe `.titre` : elle reste cantonnée à
 * cette page plutôt que d'alourdir toutes les autres.
 */
const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-titre",
  weight: ["600", "700"],
});

/**
 * Le classement passé / à venir dépend de l'heure courante : la page
 * est régénérée toutes les cinq minutes pour qu'un événement terminé
 * ne reste pas annoncé comme à venir.
 */
export const revalidate = 300;

// ==================== FONCTIONS DATE / TEMPS ====================
function parseFrenchEventDate(
  dateStr: string,
  timeStr?: string,
): { start: Date | null; end: Date | null } {
  const moisMap: Record<string, number> = {
    janvier: 0,
    février: 1,
    mars: 2,
    avril: 3,
    mai: 4,
    juin: 5,
    juillet: 6,
    août: 7,
    septembre: 8,
    octobre: 9,
    novembre: 10,
    décembre: 11,
  };

  const parts = dateStr.trim().toLowerCase().split(/\s+/);

  if (parts.length < 4) {
    return { start: null, end: null };
  }

  const dayNum = parseInt(parts[1], 10);
  const monthName = parts[2];
  const year = parseInt(parts[3], 10);
  const month = moisMap[monthName];

  if (Number.isNaN(dayNum) || month === undefined || Number.isNaN(year)) {
    return { start: null, end: null };
  }

  let startHour = 12;
  let startMinute = 0;
  let endHour = 23;
  let endMinute = 59;

  if (timeStr) {
    const normalized = timeStr.replace(/\s+/g, " ").trim();
    const [startRaw, endRaw] = normalized
      .split("–")
      .map((value) => value?.trim());

    const parseTime = (value?: string) => {
      if (!value) return null;

      const match = value.match(/(\d{1,2})\s*h?\s*(\d{0,2})/i);
      if (!match) return null;

      return {
        hour: Number(match[1]),
        minute: match[2] ? Number(match[2]) : 0,
      };
    };

    const parsedStart = parseTime(startRaw);
    const parsedEnd = parseTime(endRaw);

    if (parsedStart) {
      startHour = parsedStart.hour;
      startMinute = parsedStart.minute;
    }

    if (parsedEnd) {
      endHour = parsedEnd.hour;
      endMinute = parsedEnd.minute;
    } else if (parsedStart) {
      endHour = parsedStart.hour + 1;
      endMinute = parsedStart.minute;
    }
  }

  const start = new Date(year, month, dayNum, startHour, startMinute);
  const end = new Date(year, month, dayNum, endHour, endMinute);

  return { start, end };
}

function isPastEvent(dateStr: string, timeStr?: string): boolean {
  const { end, start } = parseFrenchEventDate(dateStr, timeStr);
  const referenceDate = end ?? start;

  if (!referenceDate) return false;

  return referenceDate.getTime() < Date.now();
}

// Nouvelle fonction qui prend un événement complet
function isEventPast(event: PublicEvent): boolean {
  return isPastEvent(event.date, event.time);
}
// ==================== BALISAGE ====================
function buildSchemas(upcoming: PublicEvent[], past: PublicEvent[]) {
  // ==================== HELPERS SEO / JSON-LD ====================
  // `event.date` est une formulation lisible ("Prévu en novembre 2027") que
  // le parseur français n'interprète pas : il renvoyait null, le champ
  // disparaissait du JSON-LD et Google signalait "startDate manquant".
  // Le champ `startDate` des données est la seule source fiable.
  function toIsoStartDate(event: { startDate?: string }): string | undefined {
    return event.startDate || undefined;
  }

  type PriceInfo =
    | { kind: "free" }
    | { kind: "paid"; amount: number }
    | { kind: "unknown" };

  /** Un événement gratuit mérite une offre à 0 € ; un tarif non communiqué,
      aucune offre. Aligné sur la page de détail. */
  function parsePrice(price?: string): PriceInfo {
    if (!price) return { kind: "unknown" };

    const normalized = price.replace(",", ".").trim().toLowerCase();

    if (
      normalized.includes("gratuit") ||
      normalized.includes("entrée libre") ||
      normalized.includes("prix libre") ||
      normalized === "libre"
    ) {
      return { kind: "free" };
    }

    const match = normalized.match(/\d+(?:\.\d+)?/);
    if (!match) return { kind: "unknown" };

    const amount = Number(match[0]);
    return Number.isNaN(amount) ? { kind: "unknown" } : { kind: "paid", amount };
  }

  // Données structurées JSON-LD pour le SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Événements culturels Vwa Kiltirèl | Programmation à Tours",
    description:
      "Découvrez tous les événements de l'association Vwa Kiltirèl à Tours : ateliers, rencontres, soirées culturelles et moments de partage autour des cultures afro-descendantes, créoles et caribéennes.",
    url: canonicalUrl("/evenements"),
    mainEntity: organizationRef,
    about: {
      "@type": "Thing",
      name: "Programmation culturelle Vwa Kiltirèl",
      description:
        "Ateliers, rencontres, soirées et moments festifs autour des cultures afro-descendantes, créoles et caribéennes à Tours.",
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Accueil",
        item: canonicalUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Événements",
        item: canonicalUrl("/evenements"),
      },
    ],
  };

  const upcomingEventsJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Prochains événements Vwa Kiltirèl",
    description: "Liste des prochains événements culturels à venir à Tours",
    numberOfItems: upcoming.length,
    itemListElement: upcoming.map((event, index) => {
      const price = parsePrice(event.price);
      const startDate = toIsoStartDate(event);
      const eventUrl = canonicalUrl(`/evenements/${event.slug}`);

      return {
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Event",
          "@id": `${eventUrl}#event`,
          name: event.title,
          description: event.shortDescription || event.description,
          ...(startDate ? { startDate } : {}),
          ...(event.endDate ? { endDate: event.endDate } : {}),
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          location: {
            "@type": "Place",
            name: event.location,
            address: ORG_ADDRESS,
          },
          organizer: organizationRef,
          performer: organizationRef,
          image: [absoluteUrl(event.image)],
          url: eventUrl,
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
        },
      };
    }),
  };

  const pastEventsJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Événements passés Vwa Kiltirèl",
    description:
      "Archives des événements culturels déjà organisés par Vwa Kiltirèl",
    numberOfItems: past.length,
    itemListElement: past.map((event, index) => {
      const startDate = toIsoStartDate(event);
      const eventUrl = canonicalUrl(`/evenements/${event.slug}`);

      return {
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Event",
          "@id": `${eventUrl}#event`,
          name: event.title,
          description: event.shortDescription || event.description,
          ...(startDate ? { startDate } : {}),
          ...(event.endDate ? { endDate: event.endDate } : {}),
          eventStatus: "https://schema.org/EventCompleted",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          location: {
            "@type": "Place",
            name: event.location,
            address: ORG_ADDRESS,
          },
          organizer: organizationRef,
          performer: organizationRef,
          image: [absoluteUrl(event.image)],
          url: eventUrl,
        },
      };
    }),
  };

  return { jsonLd, breadcrumbJsonLd, upcomingEventsJsonLd, pastEventsJsonLd };
}

export default async function EventsPage() {
  const allEvents = await getPublicEvents();

  // Les deux listes sont mutuellement exclusives : un événement
  // n'appartient qu'à l'une ou à l'autre.
  const upcomingEvents = allEvents
    .filter((event) => !isEventPast(event))
    .sort((a, b) => {
      const dateA = parseFrenchEventDate(a.date, a.time).start;
      const dateB = parseFrenchEventDate(b.date, b.time).start;
      if (!dateA || !dateB) return 0;
      return dateA.getTime() - dateB.getTime(); // le plus proche en premier
    });

  const pastEvents = allEvents
    .filter((event) => isEventPast(event))
    .sort((a, b) => {
      const dateA = parseFrenchEventDate(a.date, a.time).start;
      const dateB = parseFrenchEventDate(b.date, b.time).start;
      if (!dateA || !dateB) return 0;
      return dateB.getTime() - dateA.getTime(); // le plus récent en premier
    });

  // Les listes de choix des filtres sont dérivées des événements
  // affichés, dans le composant client : une option ne peut donc
  // jamais donner zéro résultat.

  const { jsonLd, breadcrumbJsonLd, upcomingEventsJsonLd, pastEventsJsonLd } =
    buildSchemas(upcomingEvents, pastEvents);

  return (
    <>
      {/* SEO - JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {upcomingEvents.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(upcomingEventsJsonLd),
          }}
        />
      )}
      {pastEvents.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(pastEventsJsonLd) }}
        />
      )}

      <div
        className={`${playfair.variable} [&_.titre]:font-[family-name:var(--font-titre)]`}
      >
        <EventsPageClient
          upcomingEvents={upcomingEvents}
          pastEvents={pastEvents}
        />
      </div>
    </>
  );
}
