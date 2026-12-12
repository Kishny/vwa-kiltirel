// components/events/constants/fichePresentation.ts
// =========================================================
// Présentation des fiches /evenements/[slug].
//
// Couleur d'accent et intitulés des trois activités, repris du pack
// Vwa_fiches_evenements_pack_complet (integration/evenements.json).
// Ce sont des choix de mise en page, pas des données : ils ne disent
// rien de la date, du tarif ni du programme, qui viennent tous de la
// base.
//
// Un slug absent de ces tables reçoit les valeurs par défaut, et la
// fiche fonctionne sans images du pack. C'est voulu : un événement
// créé en administration après ce pack doit s'afficher correctement
// sans attendre de nouveaux visuels.
// =========================================================

import {
  BookOpen,
  Calendar,
  Drum,
  FileText,
  HandHeart,
  Handshake,
  Landmark,
  Mic,
  Music,
  PiggyBank,
  Sparkles,
  UtensilsCrossed,
  Users,
  type LucideIcon,
} from "lucide-react";

/** Teinte dominante de la fiche, reprise du pack. */
export const FICHE_ACCENT: Record<string, string> = {
  "preparation-2027": "#421B10",
  "racines-vibrations": "#421B10",
  "lang-tambour": "#455622",
  "rencontre-interasso-formation": "#421B10",
  "saveurs-savoirs": "#70370D",
  "kreol-night-1": "#082D43",
  "kreol-night-2": "#082D43",
  "souvenirs-iles": "#455622",
  "memoires-vivantes": "#176B67",
  "bilan-2027": "#421B10",
  "souvenirs-vibrations": "#421B10",
};

export const ACCENT_PAR_DEFAUT = "#421B10";

export function accentFiche(slug: string): string {
  return FICHE_ACCENT[slug] ?? ACCENT_PAR_DEFAUT;
}

/** Une des trois tuiles « Ce qui vous attend ». */
export type Activite = {
  titre: string;
  icone: LucideIcon;
};

/**
 * Intitulés et pictogrammes des trois tuiles.
 *
 * Le texte sous chaque titre ne vient pas d'ici : c'est le champ
 * `highlights` de l'événement, saisi en administration.
 */
export const ACTIVITES: Record<string, Activite[]> = {
  "preparation-2027": [
    { titre: "Planification de la saison", icone: Calendar },
    { titre: "Coordination des bénévoles", icone: Users },
    { titre: "Dossiers de subvention", icone: FileText },
  ],
  "racines-vibrations": [
    { titre: "Musique live", icone: Music },
    { titre: "Rencontres & échanges", icone: Users },
    { titre: "Découverte culturelle", icone: Drum },
  ],
  "lang-tambour": [
    { titre: "Langue créole", icone: Users },
    { titre: "Percussions et rythmes", icone: Drum },
    { titre: "Expression artistique et récits", icone: BookOpen },
  ],
  "rencontre-interasso-formation": [
    { titre: "Formation bénévoles", icone: HandHeart },
    { titre: "Échanges de pratiques", icone: Users },
    { titre: "Réseau local", icone: Handshake },
  ],
  "saveurs-savoirs": [
    { titre: "Cuisine créole", icone: UtensilsCrossed },
    { titre: "Traditions orales", icone: Users },
    { titre: "Savoir-faire familiaux", icone: Sparkles },
  ],
  "kreol-night-1": [
    { titre: "Musiques afro-caribéennes", icone: Music },
    { titre: "Danses créoles", icone: Sparkles },
    { titre: "Convivialité", icone: Users },
  ],
  "kreol-night-2": [
    { titre: "Musiques afro-caribéennes", icone: Music },
    { titre: "Culture vivante", icone: Sparkles },
    { titre: "Rencontres", icone: Users },
  ],
  "souvenirs-iles": [
    { titre: "Récits de vie", icone: Mic },
    { titre: "Mémoire créole et guyanaise", icone: BookOpen },
    { titre: "Transmission intergénérationnelle", icone: Sparkles },
  ],
  "memoires-vivantes": [
    { titre: "Patrimoines et objets", icone: Landmark },
    { titre: "Souvenirs et archives", icone: FileText },
    { titre: "Transmission", icone: Sparkles },
  ],
  "bilan-2027": [
    { titre: "Bilan des actions", icone: FileText },
    { titre: "Préparation des subventions", icone: PiggyBank },
    { titre: "Planification de la saison", icone: Calendar },
  ],
  "souvenirs-vibrations": [
    { titre: "Musique et rythmes", icone: Music },
    { titre: "Danses et patrimoine", icone: Sparkles },
    { titre: "Partage entre générations", icone: Users },
  ],
};

/**
 * Catégories de travail interne.
 *
 * Leurs fiches restent en ligne — elles sont déjà indexées — mais
 * sans inscription, sans partage et sans suggestions : ce sont des
 * réunions de bureau, pas des rendez-vous ouverts au public.
 */
export const CATEGORIES_INTERNES = ["Vie associative"];

export function estInterne(category?: string): boolean {
  return CATEGORIES_INTERNES.includes(category ?? "");
}

/** Dossier d'images du pack pour un événement, si le pack le couvre. */
export function visuelsFiche(slug: string) {
  const connu = slug in FICHE_ACCENT;
  if (!connu) return null;

  const base = `/images/fiches/${slug}`;
  return {
    hero: `${base}/hero.webp`,
    heroMobile: `${base}/hero-mobile.webp`,
    aPropos: `${base}/a-propos.webp`,
    activites: [
      `${base}/activite-01.webp`,
      `${base}/activite-02.webp`,
      `${base}/activite-03.webp`,
    ],
  };
}
