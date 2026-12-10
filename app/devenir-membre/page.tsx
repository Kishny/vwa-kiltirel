// app/devenir-membre/page.tsx
// =========================================================
// Devenir membre.
//
// Page statique : rien ici ne dépend de la base. Les deux formules
// et leurs tarifs viennent de la campagne d'adhésion HelloAsso et
// vivent dans components/membre/membreData.ts.
//
// Le bloc bénévolat porte l'ancre #benevolat, vers laquelle pointent
// l'accueil et la page don. Ne pas la retirer sans corriger ces deux
// liens.
// =========================================================

import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import MembrePageClient from "@/components/membre/MembrePageClient";
import { canonicalUrl, OG_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Devenir membre | Vwa Kiltirèl",
  description:
    "Rejoignez Vwa Kiltirèl : adhésion trimestrielle à 30 € ou annuelle à 140 €, avantages membres et participation à la vie culturelle afro-caribéenne à Tours.",
  alternates: {
    canonical: canonicalUrl("/devenir-membre"),
  },
  openGraph: {
    title: "Devenir membre – Vwa Kiltirèl",
    description:
      "Plus qu'une association, une culture qui nous rassemble : découvrez les formules d'adhésion et les avantages membres.",
    url: canonicalUrl("/devenir-membre"),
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

export default function DevenirMembrePage() {
  return (
    <div
      className={`${playfair.variable} [&_.titre]:font-[family-name:var(--font-titre)]`}
    >
      <MembrePageClient />
    </div>
  );
}
