// components/accueil/accueilData.ts
// =========================================================
// Contenus fixes de la page d'accueil.
//
// Tout ce qui bouge — le temps fort, les prochains rendez-vous —
// vient de la base et est calculé dans app/page.tsx. Ce fichier ne
// contient que ce qui ne dépend pas de la programmation : valeurs,
// aperçu de la médiathèque et formes d'engagement.
//
// Les visuels du pack sont illustratifs et non documentaires : son
// README l'écrit noir sur blanc. La mention est donc portée par le
// bloc médiathèque, comme sur /mediatheque.
// =========================================================

import {
  Flame,
  Globe2,
  Handshake,
  Heart,
  HeartHandshake,
  Users,
  type LucideIcon,
} from "lucide-react";

/**
 * Catégories de travail interne.
 *
 * Réunions de bureau, formations bénévoles et bilans ont leur place
 * dans la programmation complète, pas en vitrine d'accueil : le
 * « prochain temps fort » du site serait sinon « Préparation
 * administrative & réunions du bureau ». Retirer une valeur de cette
 * liste la fait réapparaître sur l'accueil.
 */
export const CATEGORIES_INTERNES: string[] = ["Vie associative"];

/** Mention obligatoire sur les visuels du pack. */
export const MENTION_ILLUSTRATIF = "Visuel illustratif";

// ==================== VALEURS ====================
export type Valeur = {
  titre: string;
  texte: string;
  couleur: string;
  icone: LucideIcon;
};

export const VALEURS: Valeur[] = [
  {
    titre: "Transmission",
    texte:
      "Les récits, les gestes et les langues se passent d'une génération à l'autre.",
    couleur: "#B64B08",
    icone: Flame,
  },
  {
    titre: "Diversité",
    texte:
      "Les cultures afro-descendantes, créoles et caribéennes dans leur pluralité.",
    couleur: "#586F25",
    icone: Globe2,
  },
  {
    titre: "Respect",
    texte:
      "Chaque mémoire est accueillie telle qu'elle est, sans hiérarchie.",
    couleur: "#176B67",
    icone: HeartHandshake,
  },
  {
    titre: "Partage",
    texte:
      "Des moments ouverts à tous, où l'on repart avec plus qu'on n'est venu chercher.",
    couleur: "#DB9509",
    icone: Users,
  },
];

// ==================== MÉDIATHÈQUE ====================
export type ApercuMediatheque = {
  src: string;
  alt: string;
};

/**
 * Deux visuels seulement : le bloc est un aperçu, la médiathèque
 * elle-même a sa page. Le recadrage « livres anciens » du pack fait
 * 191 × 110 pixels, trop peu pour une tuile de cette taille : la
 * seconde image vient de la galerie déjà en ligne.
 */
export const APERCU_MEDIATHEQUE: ApercuMediatheque[] = [
  {
    src: "/images/accueil/mediatheque-sculpture.webp",
    alt: "Sculpture en bois posée sur un tissu aux motifs traditionnels",
  },
  {
    src: "/images/mediatheque/galerie/collecte-temoignage.webp",
    alt: "Recueil du témoignage d'un aîné, carnet à la main",
  },
];

// ==================== ENGAGEMENTS ====================
export type Engagement = {
  href: string;
  titre: string;
  texte: string;
  /** Dégradé repris du pack graphique (fonds/*.svg). */
  degrade: string;
  texteSombre?: boolean;
  icone: LucideIcon;
};

export const ENGAGEMENTS: Engagement[] = [
  {
    href: "/devenir-membre",
    titre: "Adhérer",
    texte: "Rejoindre l'association et participer à ses décisions.",
    degrade: "linear-gradient(135deg, #C34B0C, #8F2B09)",
    icone: Users,
  },
  {
    href: "/devenir-membre#benevolat",
    titre: "Devenir bénévole",
    texte: "Donner un coup de main sur les événements et les ateliers.",
    degrade: "linear-gradient(135deg, #70831E, #3E5014)",
    icone: HeartHandshake,
  },
  {
    href: "/partenaires-mecenes",
    titre: "Devenir partenaire",
    texte: "Soutenir les projets en tant qu'entreprise ou institution.",
    degrade: "linear-gradient(135deg, #D88C0A, #A86900)",
    texteSombre: true,
    icone: Handshake,
  },
  {
    href: "/don",
    titre: "Faire un don",
    texte: "Contribuer librement au financement des actions.",
    degrade: "linear-gradient(135deg, #147C75, #004E51)",
    icone: Heart,
  },
];
