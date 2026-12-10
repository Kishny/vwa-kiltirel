// app/don/page.tsx
// =========================================================
// Faire un don.
//
// Page serveur : les trois projets présentés sont lus en base via
// getPublicEvents(), avec repli sur data/events.ts si elle est
// injoignable, comme l'accueil et /evenements. Renommer un
// événement dans l'administration met donc cette page à jour.
//
// Les montants affichés sont ceux réellement configurés sur la
// campagne HelloAsso ; ils vivent dans components/don/donData.ts.
//
// Aucune promesse de réduction d'impôt n'est faite ici : voir
// MENTION_FISCALE dans ce même fichier.
// =========================================================

import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import { getPublicEvents, type PublicEvent } from "@/lib/events-repository";
import { getEventDate, isEventPast } from "@/data/events";
import { CATEGORIES_INTERNES } from "@/components/accueil/accueilData";
import DonPageClient from "@/components/don/DonPageClient";
import { canonicalUrl, OG_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Faire un don | Vwa Kiltirèl",
  description:
    "Soutenez Vwa Kiltirèl par un don ponctuel ou mensuel et contribuez au rayonnement des cultures afro-descendantes, créoles et caribéennes à Tours.",
  alternates: {
    canonical: canonicalUrl("/don"),
  },
  openGraph: {
    title: "Faire un don – Vwa Kiltirèl",
    description:
      "Un don aujourd'hui, un héritage pour demain : soutenez les événements, les ateliers de transmission et les projets culturels de l'association.",
    url: canonicalUrl("/don"),
    siteName: "Vwa Kiltirèl",
    images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
    locale: "fr_FR",
    type: "website",
  },
};

/** Titres de la page, comme sur les autres pages refondues. */
const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-titre",
  weight: ["600", "700"],
});

/** « À venir » dépend de l'heure courante, comme sur l'accueil. */
export const revalidate = 300;

/** Nombre de cartes de projets, fixé par la maquette. */
const NOMBRE_PROJETS = 3;

export default async function DonPage() {
  const tous = await getPublicEvents();

  const projets = tous
    .filter((event) => !isEventPast(event) && getEventDate(event) !== null)
    // Les réunions de bureau et les bilans ne sont pas des projets
    // que l'on met en avant pour solliciter un don.
    .filter(
      (event: PublicEvent) =>
        !CATEGORIES_INTERNES.includes(event.category ?? ""),
    )
    .sort((a, b) => {
      const dateA = getEventDate(a);
      const dateB = getEventDate(b);
      if (!dateA || !dateB) return 0;
      return dateA.getTime() - dateB.getTime();
    })
    .slice(0, NOMBRE_PROJETS);

  return (
    <div
      className={`${playfair.variable} [&_.titre]:font-[family-name:var(--font-titre)]`}
    >
      <DonPageClient projets={projets} />
    </div>
  );
}
