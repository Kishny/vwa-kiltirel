// lib/partnerships/constants.ts
// =========================================================
// Vocabulaire métier du module Partenaires & Mécènes.
// Source unique partagée par les modèles Mongoose, les
// validateurs, l'API, la page publique et l'administration :
// une catégorie ajoutée ici apparaît partout.
// =========================================================

export const PARTNER_CATEGORIES = [
  "institutionnel",
  "mecene",
  "financier",
  "culturel",
  "evenementiel",
  "associatif",
  "media",
  "technique",
] as const;

export type PartnerCategory = (typeof PARTNER_CATEGORIES)[number];

export const PARTNER_CATEGORY_LABELS: Record<PartnerCategory, string> = {
  institutionnel: "Partenaire institutionnel",
  mecene: "Mécène",
  financier: "Partenaire financier",
  culturel: "Partenaire culturel",
  evenementiel: "Partenaire événementiel",
  associatif: "Partenaire associatif",
  media: "Partenaire média",
  technique: "Partenaire technique et numérique",
};

/** Libellé court, pour les filtres et les badges. */
export const PARTNER_CATEGORY_SHORT: Record<PartnerCategory, string> = {
  institutionnel: "Institutionnel",
  mecene: "Mécénat",
  financier: "Financier",
  culturel: "Culturel",
  evenementiel: "Événementiel",
  associatif: "Associatif",
  media: "Média",
  technique: "Technique",
};

export const PARTNER_STATUSES = [
  "actif",
  "en_cours",
  "termine",
  "archive",
] as const;

export type PartnerStatus = (typeof PARTNER_STATUSES)[number];

export const PARTNER_STATUS_LABELS: Record<PartnerStatus, string> = {
  actif: "Partenariat actif",
  en_cours: "En cours de formalisation",
  termine: "Partenariat terminé",
  archive: "Archivé",
};

// ---------------------------------------------------------
// Formes de soutien (section 4 de la page publique et champ
// « type de partenariat souhaité » du formulaire)
// ---------------------------------------------------------

export const SUPPORT_TYPES = [
  "mecenat_financier",
  "mecenat_competences",
  "mecenat_nature",
  "sponsoring",
  "institutionnel",
  "culturel",
] as const;

export type SupportType = (typeof SUPPORT_TYPES)[number];

export const SUPPORT_TYPE_LABELS: Record<SupportType, string> = {
  mecenat_financier: "Mécénat financier",
  mecenat_competences: "Mécénat de compétences",
  mecenat_nature: "Mécénat en nature",
  sponsoring: "Sponsoring événementiel",
  institutionnel: "Partenariat institutionnel",
  culturel: "Partenariat culturel et artistique",
};

// ---------------------------------------------------------
// Types de structures (formulaire)
// ---------------------------------------------------------

export const ORGANIZATION_TYPES = [
  "entreprise",
  "collectivite",
  "institution_publique",
  "fondation",
  "association",
  "etablissement_culturel",
  "etablissement_scolaire",
  "media",
  "independant",
  "particulier",
  "autre",
] as const;

export type OrganizationType = (typeof ORGANIZATION_TYPES)[number];

export const ORGANIZATION_TYPE_LABELS: Record<OrganizationType, string> = {
  entreprise: "Entreprise",
  collectivite: "Collectivité territoriale",
  institution_publique: "Institution publique",
  fondation: "Fondation",
  association: "Association",
  etablissement_culturel: "Établissement culturel",
  etablissement_scolaire: "Établissement scolaire",
  media: "Média",
  independant: "Travailleur indépendant",
  particulier: "Particulier",
  autre: "Autre",
};

// ---------------------------------------------------------
// Cycle de vie d'une demande (CRM)
// ---------------------------------------------------------

export const REQUEST_STATUSES = [
  "nouvelle",
  "a_qualifier",
  "contact_etabli",
  "rendez_vous",
  "proposition_envoyee",
  "negociation",
  "attente_signature",
  "acceptee",
  "active",
  "refusee",
  "archivee",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  nouvelle: "Nouvelle demande",
  a_qualifier: "À qualifier",
  contact_etabli: "Contact établi",
  rendez_vous: "Rendez-vous prévu",
  proposition_envoyee: "Proposition envoyée",
  negociation: "En négociation",
  attente_signature: "En attente de signature",
  acceptee: "Partenariat accepté",
  active: "Partenariat actif",
  refusee: "Refusé",
  archivee: "Archivé",
};

/** Colonnes du kanban, dans l'ordre du parcours commercial. */
export const REQUEST_KANBAN_COLUMNS: RequestStatus[] = [
  "nouvelle",
  "a_qualifier",
  "contact_etabli",
  "rendez_vous",
  "proposition_envoyee",
  "negociation",
  "attente_signature",
  "acceptee",
  "active",
];

/** Statuts considérés comme clos : exclus du kanban et des compteurs actifs. */
export const REQUEST_CLOSED_STATUSES: RequestStatus[] = ["refusee", "archivee"];

// ---------------------------------------------------------
// Contributions
// ---------------------------------------------------------

export const CONTRIBUTION_KINDS = [
  "financiere",
  "materielle",
  "humaine",
  "technique",
  "artistique",
  "locaux",
] as const;

export type ContributionKind = (typeof CONTRIBUTION_KINDS)[number];

export const CONTRIBUTION_KIND_LABELS: Record<ContributionKind, string> = {
  financiere: "Contribution financière",
  materielle: "Contribution matérielle",
  humaine: "Mise à disposition humaine",
  technique: "Contribution technique",
  artistique: "Contribution artistique",
  locaux: "Mise à disposition de locaux",
};

/**
 * On distingue ce qui est proposé, ce qui est confirmé et ce qui est
 * réellement reçu : un engagement annoncé n'est pas un engagement tenu,
 * et les totaux affichés ne doivent pas les confondre.
 */
export const CONTRIBUTION_STAGES = ["proposee", "confirmee", "recue"] as const;

export type ContributionStage = (typeof CONTRIBUTION_STAGES)[number];

export const CONTRIBUTION_STAGE_LABELS: Record<ContributionStage, string> = {
  proposee: "Proposée",
  confirmee: "Confirmée",
  recue: "Reçue",
};

// ---------------------------------------------------------
// Journal d'activité
// ---------------------------------------------------------

export const ACTIVITY_TYPES = [
  "creation",
  "changement_statut",
  "note",
  "attribution",
  "relance",
  "document",
  "conversion",
  "contribution",
] as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export function isOneOf<T extends readonly string[]>(
  list: T,
  value: unknown
): value is T[number] {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}
