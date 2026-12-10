// components/don/donData.ts
// =========================================================
// Contenus fixes de la page don.
//
// Les montants ne sont PAS décoratifs : ce sont ceux réellement
// configurés sur le formulaire HelloAsso de l'association, relevés
// sur le formulaire lui-même le 10 décembre 2026. La maquette en
// proposait d'autres (5/10/20/50 €), mais afficher 5 € ici pour
// arriver sur un formulaire dont le plus petit bouton est 20 €
// mettrait le donateur en défaut.
//
// Si les montants changent dans HelloAsso, ce sont ces deux
// tableaux qu'il faut remettre à jour — rien d'autre.
// =========================================================

import {
  BookOpenText,
  Drum,
  Landmark,
  Sprout,
  type LucideIcon,
} from "lucide-react";

/**
 * Campagne de don HelloAsso de l'association.
 *
 * Le choix « ponctuel / mensuel » est un état interne du formulaire :
 * il n'a pas d'URL propre. On ne peut donc pas ouvrir directement
 * l'onglet mensuel, et la page le dit au donateur plutôt que de le
 * laisser chercher.
 */
export const HELLOASSO_DON_URL =
  "https://www.helloasso.com/associations/vwa-kiltirel/formulaires/1";

export type Frequence = "ponctuel" | "mensuel";

export type Montant = {
  valeur: number;
  /** HelloAsso signale ce montant comme « Populaire ». */
  populaire?: boolean;
};

export const MONTANTS: Record<Frequence, Montant[]> = {
  ponctuel: [
    { valeur: 20 },
    { valeur: 50 },
    { valeur: 100, populaire: true },
    { valeur: 150 },
  ],
  mensuel: [
    { valeur: 10 },
    { valeur: 20 },
    { valeur: 30, populaire: true },
    { valeur: 40 },
  ],
};

/** Jour de prélèvement annoncé par HelloAsso pour le don mensuel. */
export const JOUR_PRELEVEMENT = 10;

// ==================== À QUOI SERVENT LES DONS ====================
export type Usage = {
  titre: string;
  texte: string;
  icone: LucideIcon;
};

export const USAGES: Usage[] = [
  {
    titre: "Faire vivre nos événements",
    texte:
      "Location de salles, matériel, sonorisation et interventions artistiques.",
    icone: Drum,
  },
  {
    titre: "Transmettre aux générations futures",
    texte:
      "Ateliers pédagogiques, rencontres et activités intergénérationnelles.",
    icone: BookOpenText,
  },
  {
    titre: "Préserver nos patrimoines",
    texte:
      "Tenues traditionnelles, ressources culturelles, archives et expositions.",
    icone: Landmark,
  },
  {
    titre: "Développer l'association",
    texte:
      "Moyens matériels, organisation et développement de nouvelles actions.",
    icone: Sprout,
  },
];

// ==================== VOTRE CONFIANCE ====================
export type Garantie = {
  titre: string;
  texte: string;
};

/**
 * Quatre engagements que l'association peut tenir aujourd'hui.
 * Aucun ne promet de reçu fiscal : voir MENTION_FISCALE.
 */
export const GARANTIES: Garantie[] = [
  { titre: "Paiement sécurisé", texte: "Via HelloAsso." },
  { titre: "Transparence", texte: "Un suivi des contributions." },
  { titre: "Sans but lucratif", texte: "Au service de la mission associative." },
  { titre: "Engagement local", texte: "Des projets à Tours et en Touraine." },
];

// ==================== MENTION FISCALE ====================
/**
 * Formulation prudente, reprise de la maquette et validée par Jean
 * le 10 décembre 2026.
 *
 * La page précédente annonçait qu'un don « pourra ouvrir droit à une
 * réduction d'impôt ». Tant que l'éligibilité au régime du mécénat
 * n'est pas confirmée, cette phrase promet quelque chose que
 * l'association ne peut pas tenir. Ne pas la réintroduire sans une
 * confirmation écrite du régime fiscal applicable.
 */
export const MENTION_FISCALE =
  "Les dons sont libres et sans contrepartie directe. L'éligibilité de Vwa Kiltirèl au régime fiscal du mécénat n'étant pas encore confirmée, aucune réduction d'impôt ne peut être garantie à ce jour.";

// ==================== FAQ ====================
export type Question = {
  question: string;
  reponse: string;
};

export const FAQ: Question[] = [
  {
    question: "Puis-je choisir librement le montant de mon don ?",
    reponse:
      "Oui. Les montants proposés ici sont des suggestions : le formulaire HelloAsso accepte un montant libre, à partir de quelques euros.",
  },
  {
    question: "Comment mon don sera-t-il utilisé ?",
    reponse:
      "Il finance les actions culturelles de l'association : organisation des événements, ateliers de transmission, préservation des patrimoines et fonctionnement courant. L'association rend compte de l'usage des fonds à ses adhérents lors de l'assemblée générale.",
  },
  {
    question: "Le paiement est-il sécurisé ?",
    reponse:
      "Le paiement est traité par HelloAsso, plateforme spécialisée dans le financement associatif. Vwa Kiltirèl ne reçoit ni ne conserve vos coordonnées bancaires.",
  },
  {
    question: "Puis-je effectuer un don mensuel ?",
    reponse:
      "Oui. Sur le formulaire HelloAsso, choisissez l'onglet « Don mensuel ». Le prélèvement a lieu le 10 de chaque mois et peut être interrompu à tout moment depuis votre compte HelloAsso.",
  },
  {
    question: "Mon don est-il déductible des impôts ?",
    reponse:
      "Pas à ce jour. L'éligibilité de l'association au régime fiscal du mécénat n'est pas encore confirmée : aucune réduction d'impôt ni reçu fiscal ne peut donc être garanti. Cette page sera mise à jour dès que la situation évoluera.",
  },
  {
    question: "Quelle est la différence entre un don et une adhésion ?",
    reponse:
      "L'adhésion fait de vous un membre de l'association : elle donne une voix à l'assemblée générale et un rôle dans ses décisions. Le don est un soutien libre, sans contrepartie et sans engagement.",
  },
  {
    question: "Puis-je soutenir l'association autrement ?",
    reponse:
      "Oui : en adhérant, en devenant bénévole, en proposant un partenariat si vous représentez une structure, ou simplement en faisant connaître nos événements autour de vous.",
  },
];
