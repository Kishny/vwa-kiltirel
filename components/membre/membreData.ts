// components/membre/membreData.ts
// =========================================================
// Contenus fixes de la page « Devenir membre ».
//
// Les deux formules et leurs tarifs sont ceux de la campagne
// d'adhésion HelloAsso de l'association, relevés sur la campagne
// elle-même le 10 décembre 2026 : « Adhésion trimestrielle, 30 € »
// et « Adhésion annuelle, 140 € ». Ils correspondent à la maquette.
//
// Si les tarifs changent dans HelloAsso, c'est FORMULES qu'il faut
// mettre à jour — rien d'autre.
// =========================================================

import {
  BookOpen,
  CalendarCheck,
  CreditCard,
  Handshake,
  Heart,
  IdCard,
  Library,
  ListChecks,
  Star,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react";

/**
 * Campagne d'adhésion HelloAsso.
 *
 * Les deux formules vivent sur la même page : on les choisit une
 * fois arrivé, avec le bouton « Sélectionner ». Il n'existe pas
 * d'URL propre à chaque formule, donc les deux boutons de la page
 * mènent au même endroit et la page le dit.
 */
export const HELLOASSO_ADHESION_URL =
  "https://www.helloasso.com/associations/vwa-kiltirel/adhesions/adhesion-vwa-kiltirel";

// ==================== PILIERS ====================
export type Pilier = {
  titre: string;
  texte: string;
  icone: LucideIcon;
};

export const PILIERS: Pilier[] = [
  {
    titre: "Communauté",
    texte: "Rejoignez une famille culturelle et bienveillante.",
    icone: Users,
  },
  {
    titre: "Culture",
    texte: "Vivez des expériences riches et authentiques.",
    icone: Library,
  },
  {
    titre: "Partage",
    texte: "Échangez, apprenez et transmettez.",
    icone: Handshake,
  },
  {
    titre: "Engagement",
    texte: "Soutenez la préservation de nos patrimoines.",
    icone: Heart,
  },
];

// ==================== POURQUOI DEVENIR MEMBRE ====================
export type Raison = {
  titre: string;
  texte: string;
  image: string;
  alt: string;
  icone: LucideIcon;
};

/**
 * Les trois visuels de la maquette.
 *
 * « Créer des liens » n'est pas celui du pack : le recadrage fourni
 * fait 231 × 123 pixels, trop peu pour une tuile de cette taille.
 * On reprend un visuel HD déjà en ligne, du même univers.
 */
export const RAISONS: Raison[] = [
  {
    titre: "Vivre des événements",
    texte: "Participez aux rencontres et manifestations culturelles.",
    image: "/images/membre/vivre-evenements.webp",
    alt: "Mains jouant sur un tambour traditionnel",
    icone: CalendarCheck,
  },
  {
    titre: "Découvrir et apprendre",
    texte: "Explorez les traditions et les savoir-faire.",
    image: "/images/membre/decouvrir-apprendre.webp",
    alt: "Un aîné transmettant un savoir à un enfant",
    icone: BookOpen,
  },
  {
    titre: "Créer des liens",
    texte: "Rencontrez des personnes partageant les mêmes passions.",
    image: "/images/membre/creer-liens.webp",
    alt: "Danseuse en tenue madras entourée de musiciens",
    icone: Users,
  },
];

// ==================== FORMULES ====================
export type Formule = {
  id: string;
  nom: string;
  sousTitre: string;
  montant: string;
  periode: string;
  /** Repris mot pour mot de la fiche HelloAsso correspondante. */
  points: string[];
  badge?: string;
  miseEnAvant?: boolean;
};

export const FORMULES: Formule[] = [
  {
    id: "decouverte",
    nom: "Découverte",
    sousTitre: "Adhésion trimestrielle",
    montant: "30 €",
    periode: "3 mois",
    points: [
      "Découvrir l'association",
      "Accès aux activités et avantages membres",
      "Engagement de trois mois",
    ],
  },
  {
    id: "heritage",
    nom: "Héritage",
    sousTitre: "Adhésion annuelle",
    montant: "140 €",
    periode: "an",
    points: [
      "S'engager dans la durée",
      "Accès complet aux activités et avantages membres",
      "Engagement de douze mois",
    ],
    badge: "L'engagement dans la durée",
    miseEnAvant: true,
  },
];

// ==================== AVANTAGES ====================
export type Avantage = {
  titre: string;
  texte: string;
  icone: LucideIcon;
};

/**
 * Quatre avantages confirmés par le bureau le 10 décembre 2026.
 *
 * La maquette en affichait un cinquième, « Rencontre annuelle — un
 * moment privilégié entre adhérents ». Il n'a pas été confirmé : il
 * est retiré plutôt qu'annoncé. Pour le remettre, ajouter une entrée
 * ici suffit.
 */
export const AVANTAGES: Avantage[] = [
  {
    titre: "Tarifs préférentiels",
    texte: "Sur certains événements.",
    icone: Tag,
  },
  {
    titre: "Newsletter des membres",
    texte: "Toute l'actualité de l'association.",
    icone: ListChecks,
  },
  {
    titre: "Ressources culturelles",
    texte: "Accès à des contenus et archives.",
    icone: BookOpen,
  },
  {
    titre: "Inscriptions prioritaires",
    texte: "À nos temps forts et ateliers.",
    icone: Star,
  },
];

// ==================== PARCOURS ====================
export type Etape = {
  titre: string;
  texte: string;
  icone: LucideIcon;
};

export const ETAPES: Etape[] = [
  {
    titre: "Choisissez",
    texte: "votre formule d'adhésion.",
    icone: ListChecks,
  },
  {
    titre: "Finalisez",
    texte: "votre paiement via HelloAsso.",
    icone: CreditCard,
  },
  {
    titre: "Recevez",
    texte: "votre confirmation d'adhésion.",
    icone: IdCard,
  },
  {
    titre: "Participez",
    texte: "à la vie de l'association et à nos événements.",
    icone: Users,
  },
];

// ==================== CARTE DE MEMBRE ====================
/**
 * La carte numérique n'existe pas encore : numéro d'adhérent, date
 * de validité et QR restent à générer côté serveur après validation
 * de l'adhésion. Le bloc montre donc un aperçu, explicitement
 * annoncé comme tel, et la page ne promet aucune date d'envoi.
 *
 * Ne pas transformer cet aperçu en promesse tant que la génération
 * n'est pas en place.
 */
export const CARTE_EN_PREPARATION = true;

// ==================== FAQ ====================
export type Question = {
  question: string;
  reponse: string;
};

export const FAQ: Question[] = [
  {
    question: "Quelle est la différence entre les deux formules ?",
    reponse:
      "Seules la durée et le tarif changent : 30 € pour trois mois avec la formule Découverte, 140 € pour douze mois avec la formule Héritage. Les deux donnent accès aux mêmes activités et aux mêmes avantages membres pendant leur durée.",
  },
  {
    question: "Dois-je être originaire des cultures représentées pour adhérer ?",
    reponse:
      "Non. L'association est ouverte à toute personne qui souhaite découvrir, soutenir ou faire vivre ces cultures, quelle que soit son origine.",
  },
  {
    question: "L'adhésion donne-t-elle accès gratuitement aux événements ?",
    reponse:
      "Pas systématiquement. L'adhésion ouvre droit à des tarifs préférentiels sur certains événements et à des inscriptions prioritaires sur nos temps forts et nos ateliers. Les conditions sont précisées événement par événement.",
  },
  {
    question: "Comment renouveler mon adhésion ?",
    reponse:
      "En reprenant le même parcours sur HelloAsso à l'échéance de votre formule. Nous prévenons également les membres par la newsletter lorsque leur adhésion arrive à son terme.",
  },
];
