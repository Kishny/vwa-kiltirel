// app/page.tsx
// =========================================================
// Accueil.
//
// Page serveur : le temps fort et les prochains rendez-vous sont lus
// en base via getPublicEvents(), avec repli sur data/events.ts si
// elle est injoignable. L'accueil suit donc désormais ce qui est
// saisi dans l'administration, comme /evenements, /actualites,
// /mediatheque et /partenaires-mecenes.
//
// Avant cette refonte, l'accueil lisait data/events.ts par
// getUpcomingEvents() et un tableau « temps forts » écrit à la main :
// modifier un événement dans l'administration ne changeait rien ici.
//
// L'identité de l'association (NGO) et le schéma WebSite sont
// déclarés une seule fois dans app/layout.tsx : ne pas les
// redéclarer ici.
// =========================================================

import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import { getPublicEvents, type PublicEvent } from "@/lib/events-repository";
import { getEventDate, isEventPast } from "@/data/events";
import { CATEGORIES_INTERNES } from "@/components/accueil/accueilData";
import AccueilPageClient from "@/components/accueil/AccueilPageClient";
import { SITE_URL, OG_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Association culturelle à Tours – Événements afro-caribéens",
  description:
    "Vwa Kiltirèl est une association culturelle à Tours qui propose des événements, ateliers et expériences autour des cultures afro-caribéennes, créoles et afro-descendantes.",

  keywords: [
    "association culturelle Tours",
    "événements culturels Tours",
    "culture afro caribéenne",
    "culture créole Tours",
    "ateliers culturels Tours",
    "association afro descendante France",
    "soirées culturelles Tours",
    "Vwa Kiltirèl",
    "association culturelle afro-caribéenne",
    "ateliers créatifs Tours",
  ],

  alternates: {
    canonical: SITE_URL,
  },

  openGraph: {
    title: "Vwa Kiltirèl – Association culturelle à Tours",
    description:
      "Découvrez Vwa Kiltirèl : événements, ateliers, transmission, partage et expériences culturelles afro-caribéennes à Tours.",
    url: SITE_URL,
    siteName: "Vwa Kiltirèl",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Vwa Kiltirèl – Association culturelle à Tours",
      },
    ],
    locale: "fr_FR",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Vwa Kiltirèl – Association culturelle à Tours",
    description:
      "Événements, ateliers et expériences culturelles afro-caribéennes à Tours.",
    images: [OG_IMAGE],
  },
};

/**
 * Titres de la page, comme sur les autres pages refondues. La police
 * est chargée ici et appliquée par la classe `.titre` : elle reste
 * cantonnée à cette page.
 */
const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-titre",
  weight: ["600", "700"],
});

/**
 * « À venir » dépend de l'heure courante : la page est régénérée
 * toutes les cinq minutes, comme /evenements, pour qu'un événement
 * terminé ne reste pas annoncé en temps fort.
 */
export const revalidate = 300;

/** Nombre de cartes de la grille, fixé par la maquette. */
const NOMBRE_RENDEZ_VOUS = 4;

export default async function Home() {
  const tous = await getPublicEvents();

  // Les événements sans date exploitable ne sont pas écartés par
  // isEventPast() : ils resteraient en tête du tri. L'accueil ne
  // garde donc que ceux qui ont une date lisible.
  const aVenir = tous
    .filter((event) => !isEventPast(event) && getEventDate(event) !== null)
    .sort((a, b) => {
      const dateA = getEventDate(a);
      const dateB = getEventDate(b);
      if (!dateA || !dateB) return 0;
      return dateA.getTime() - dateB.getTime();
    });

  const estPublic = (event: PublicEvent) =>
    !CATEGORIES_INTERNES.includes(event.category ?? "");

  const vitrine = aVenir.filter(estPublic);

  // Le temps fort est le prochain rendez-vous public. S'il n'y en a
  // aucun, on prend le prochain événement quel qu'il soit plutôt que
  // de laisser la section vide.
  const tempsFort: PublicEvent | null = vitrine[0] ?? aVenir[0] ?? null;

  // La grille montre les suivants : afficher le temps fort deux fois
  // de suite n'apporte rien.
  const rendezVous = vitrine
    .filter((event) => event.slug !== tempsFort?.slug)
    .slice(0, NOMBRE_RENDEZ_VOUS);

  return (
    <div
      className={`${playfair.variable} [&_.titre]:font-[family-name:var(--font-titre)]`}
    >
      <AccueilPageClient tempsFort={tempsFort} rendezVous={rendezVous} />
    </div>
  );
}
