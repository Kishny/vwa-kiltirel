// app/(admin)/admin/partenariats/niveaux/page.tsx
// =========================================================
// Niveaux de partenariat — écran d'administration.
//
// Le contrôle de permission est refait ici, et non délégué à la
// barre latérale : masquer une entrée de menu n'interdit pas d'ouvrir
// l'URL à la main.
// =========================================================

import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { getAdminSession } from "@/lib/admin-guard";
import { sessionHasPermission } from "@/lib/permissions";
import { getPartnershipSettings } from "@/lib/partnerships/settings";
import TiersManager from "@/components/admin/partenariats/TiersManager";

export const dynamic = "force-dynamic";

/**
 * Proposition de départ, reprise de la maquette. Les quatre niveaux
 * sont créés masqués : ils n'apparaîtront sur le site qu'une fois
 * relus et rendus visibles par le bureau.
 */
const PROPOSITION = [
  {
    key: "essentiel",
    name: "Partenaire Essentiel",
    audience: "Commerces, artisans et petites entreprises.",
    benefits: [
      "Présence sur la page partenaires",
      "Association à un projet",
      "Reconnaissance du soutien",
    ],
    isVisible: false,
  },
  {
    key: "heritage",
    name: "Partenaire Héritage",
    audience: "Structures engagées dans la transmission.",
    benefits: [
      "Visibilité sur les supports convenus",
      "Présentation du partenariat",
      "Suivi du projet accompagné",
    ],
    isVisible: false,
  },
  {
    key: "rayonnement",
    name: "Partenaire Rayonnement",
    audience: "Entreprises soutenant plusieurs actions.",
    benefits: [
      "Communication dédiée",
      "Collaboration événementielle",
      "Bilan des actions soutenues",
    ],
    isVisible: false,
  },
  {
    key: "signature",
    name: "Partenaire Signature",
    audience: "Collaborations stratégiques et durables.",
    benefits: [
      "Convention personnalisée",
      "Programme annuel de collaboration",
      "Suivi institutionnel dédié",
    ],
    isVisible: false,
  },
];

export default async function NiveauxPage() {
  const session = await getAdminSession();

  // Le contrôle est refait ici : masquer une entrée de menu
  // n'interdit pas d'ouvrir l'URL à la main.
  if (!sessionHasPermission(session, "partners:read")) {
    return (
      <div className="rounded-[1.5rem] border border-vwa-terracotta/25 bg-vwa-terracotta/5 p-6">
        <h1 className="text-lg font-extrabold text-vwa-dark">Accès restreint</h1>
        <p className="mt-2 text-sm text-vwa-dark/70">
          Votre rôle ne permet pas de gérer les niveaux de partenariat.
        </p>
      </div>
    );
  }

  const settings = await getPartnershipSettings();
  const initial = settings.tiers.length > 0 ? settings.tiers : PROPOSITION;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        href="/admin/partenariats"
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Partenariats
      </Link>

      <h1 className="mt-4 text-2xl font-bold text-slate-900">
        Niveaux de partenariat
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Ces niveaux s&apos;affichent sur la page publique Partenaires &amp;
        Mécènes. Tant qu&apos;aucun n&apos;est rendu visible, la section
        n&apos;apparaît pas sur le site.
      </p>

      <div className="mt-6">
        <TiersManager initial={initial} />
      </div>
    </div>
  );
}
