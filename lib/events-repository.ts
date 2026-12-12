// lib/events-repository.ts
// =========================================================
// Source des événements pour le site public.
//
// Lit la base, et retombe sur data/events.ts si elle est
// injoignable. Ce repli n'est pas du confort : sans lui, une
// base indisponible au moment du build supprimerait les 11
// fiches du site et du sitemap, et l'indexation gagnée en
// septembre serait perdue le temps d'un incident.
// =========================================================

import { connectToDatabase } from "@/lib/mongodb";
import SiteEvent from "@/models/SiteEvent";
import { formatWallClock } from "@/lib/events-datetime";
import {
  events as staticEvents,
  type Event as StaticEvent,
  type ProgramSlot,
  type Speaker,
} from "@/data/events";

/** Forme consommée par les pages, identique à l'ancienne structure statique. */
export type PublicEvent = StaticEvent;

type EventDoc = {
  slug: string;
  title: string;
  category?: string;
  tag?: string;
  startDate?: Date | null;
  endDate?: Date | null;
  dateLabel: string;
  timeLabel?: string;
  location: string;
  price?: string;
  shortDescription?: string;
  aboutHeadline?: string;
  description: string;
  image: string;
  paymentUrl?: string;
  paymentNote?: string;
  reservationNote?: string;
  ticketNote?: string;
  maxPlaces?: number | null;
  highlights?: string[];
  audiencePoints?: string[];
  isPreview?: boolean;
  program?: ProgramSlot[];
  speakers?: Speaker[];
  isDateConfirmed?: boolean;
};

/**
 * Convertit un document en la forme attendue par les pages.
 *
 * Les dates repartent en heure de pendule (voir lib/events-datetime.ts)
 * pour rester identiques à ce que contenait data/events.ts : le balisage
 * Schema.org produit doit être inchangé après la bascule.
 */
function toPublicEvent(doc: EventDoc): PublicEvent {
  return {
    slug: doc.slug,
    title: doc.title,
    category: doc.category || undefined,
    tag: doc.tag || undefined,
    date: doc.dateLabel,
    time: doc.timeLabel || "À confirmer",
    location: doc.location,
    price: doc.price || "À confirmer",
    shortDescription: doc.shortDescription || undefined,
    aboutHeadline: doc.aboutHeadline || undefined,
    description: doc.description,
    image: doc.image,
    paymentUrl: doc.paymentUrl || undefined,
    paymentNote: doc.paymentNote || undefined,
    reservationNote: doc.reservationNote || undefined,
    ticketNote: doc.ticketNote || undefined,
    startDate: formatWallClock(doc.startDate),
    endDate: formatWallClock(doc.endDate),
    maxPlaces: doc.maxPlaces ?? undefined,
    highlights: doc.highlights?.length ? doc.highlights : undefined,
    audiencePoints: doc.audiencePoints?.length ? doc.audiencePoints : undefined,
    isPreview: doc.isPreview || undefined,
    // Les listes vides repartent en undefined : la fiche teste leur
    // présence pour décider d'afficher ou non la section.
    program: doc.program?.length ? doc.program : undefined,
    speakers: doc.speakers?.length ? doc.speakers : undefined,
    isDateConfirmed: doc.isDateConfirmed || undefined,
  };
}

/**
 * Événements publiés, triés par date puis par ordre manuel.
 *
 * Trois cas de repli sur le fichier statique :
 *  - la base est injoignable ;
 *  - la collection est vide (migration pas encore jouée) ;
 *  - une erreur survient à la lecture.
 */
export async function getPublicEvents(): Promise<PublicEvent[]> {
  try {
    await connectToDatabase();

    const docs = await SiteEvent.find({ isPublished: true })
      .sort({ startDate: 1, displayOrder: 1, title: 1 })
      .lean<EventDoc[]>();

    if (!docs || docs.length === 0) {
      console.warn(
        "events-repository : aucun événement publié en base, repli sur data/events.ts"
      );
      return staticEvents;
    }

    return docs.map(toPublicEvent);
  } catch (error) {
    console.error(
      "events-repository : base injoignable, repli sur data/events.ts",
      error
    );
    return staticEvents;
  }
}

export async function getPublicEventBySlug(
  slug: string
): Promise<PublicEvent | null> {
  const all = await getPublicEvents();
  return all.find((event) => event.slug === slug) ?? null;
}

/** Slugs destinés à generateStaticParams et au sitemap. */
export async function getPublicEventSlugs(): Promise<string[]> {
  const all = await getPublicEvents();
  return all.map((event) => event.slug);
}
