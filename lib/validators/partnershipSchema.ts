// lib/validators/partnershipSchema.ts
// =========================================================
// Validation d'une demande de partenariat.
//
// Écrite à la main, sans dépendance supplémentaire, pour rester
// cohérente avec le reste du projet. Le même module sert au client
// (messages d'erreur immédiats) et au serveur (seule validation qui
// fasse autorité) : les règles ne peuvent pas diverger.
// =========================================================

import {
  ORGANIZATION_TYPES,
  SUPPORT_TYPES,
  isOneOf,
  type OrganizationType,
  type SupportType,
} from "@/lib/partnerships/constants";
import { isValidEmail } from "@/lib/validators/email";

export type PartnershipRequestInput = {
  organizationName: string;
  organizationType: OrganizationType;
  websiteUrl: string;
  contactFirstName: string;
  contactLastName: string;
  contactRole: string;
  contactEmail: string;
  contactPhone: string;
  supportTypes: SupportType[];
  targetProject: string;
  estimatedAmount: number | null;
  contributionDetails: string;
  message: string;
  privacyAccepted: boolean;
};

export type FieldErrors = Partial<Record<keyof PartnershipRequestInput, string>>;

export type ValidationResult =
  | { success: true; data: PartnershipRequestInput }
  | { success: false; errors: FieldErrors };

const MAX = {
  organizationName: 160,
  contactName: 80,
  contactRole: 120,
  contactPhone: 30,
  websiteUrl: 300,
  targetProject: 200,
  contributionDetails: 2000,
  message: 5000,
} as const;

function str(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

/**
 * Normalise une URL saisie sans protocole ("exemple.fr" -> "https://exemple.fr").
 * Renvoie une chaîne vide si l'URL reste inexploitable, plutôt que de
 * stocker une valeur qui produirait un lien cassé sur le site.
 */
export function normalizeUrl(raw: string): string {
  const value = raw.trim();
  if (!value) return "";

  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    if (!url.hostname.includes(".")) return "";
    return url.toString();
  } catch {
    return "";
  }
}

/** Le montant n'est demandé que pour un mécénat financier ou un sponsoring. */
export function needsAmount(supportTypes: SupportType[]): boolean {
  return (
    supportTypes.includes("mecenat_financier") ||
    supportTypes.includes("sponsoring")
  );
}

/** Détail attendu : ressources proposées, compétences, projet artistique… */
export function needsContributionDetails(supportTypes: SupportType[]): boolean {
  return supportTypes.some((type) =>
    ["mecenat_nature", "mecenat_competences", "sponsoring", "culturel"].includes(
      type
    )
  );
}

export function detailsLabelFor(supportTypes: SupportType[]): string {
  if (supportTypes.includes("mecenat_nature")) {
    return "Quelles ressources proposez-vous ? (matériel, costumes, instruments, espaces…)";
  }
  if (supportTypes.includes("mecenat_competences")) {
    return "Quelles compétences souhaitez-vous mettre à disposition, et selon quelles disponibilités ?";
  }
  if (supportTypes.includes("sponsoring")) {
    return "Quels objectifs et quelles contreparties envisagez-vous ?";
  }
  if (supportTypes.includes("culturel")) {
    return "Présentez le projet artistique ou culturel envisagé.";
  }
  return "Précisez la nature de votre contribution.";
}

export function validatePartnershipRequest(raw: unknown): ValidationResult {
  const input = (raw ?? {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const organizationName = str(input.organizationName, MAX.organizationName);
  if (organizationName.length < 2) {
    errors.organizationName = "Indiquez le nom de votre structure.";
  }

  const organizationType = input.organizationType;
  if (!isOneOf(ORGANIZATION_TYPES, organizationType)) {
    errors.organizationType = "Sélectionnez un type de structure.";
  }

  const contactFirstName = str(input.contactFirstName, MAX.contactName);
  if (contactFirstName.length < 2) {
    errors.contactFirstName = "Indiquez votre prénom.";
  }

  const contactLastName = str(input.contactLastName, MAX.contactName);
  if (contactLastName.length < 2) {
    errors.contactLastName = "Indiquez votre nom.";
  }

  const contactEmail = str(input.contactEmail, 320).toLowerCase();
  if (!contactEmail) {
    errors.contactEmail = "Indiquez une adresse e-mail.";
  } else if (!isValidEmail(contactEmail)) {
    errors.contactEmail = "Cette adresse e-mail ne semble pas valide.";
  }

  const rawSupportTypes = Array.isArray(input.supportTypes)
    ? input.supportTypes
    : [];
  const supportTypes = rawSupportTypes.filter((value): value is SupportType =>
    isOneOf(SUPPORT_TYPES, value)
  );
  if (supportTypes.length === 0) {
    errors.supportTypes = "Choisissez au moins une forme de soutien.";
  }

  const message = str(input.message, MAX.message);
  if (message.length < 20) {
    errors.message =
      "Décrivez votre projet en quelques phrases (20 caractères minimum).";
  }

  // Champs conditionnels : exigés seulement quand le choix de soutien
  // les rend pertinents.
  const contributionDetails = str(
    input.contributionDetails,
    MAX.contributionDetails
  );
  if (needsContributionDetails(supportTypes) && contributionDetails.length < 10) {
    errors.contributionDetails = detailsLabelFor(supportTypes);
  }

  let estimatedAmount: number | null = null;
  const rawAmount = input.estimatedAmount;
  if (rawAmount !== null && rawAmount !== undefined && rawAmount !== "") {
    const parsed = Number(rawAmount);
    if (!Number.isFinite(parsed) || parsed < 0) {
      errors.estimatedAmount = "Indiquez un montant valide, ou laissez vide.";
    } else {
      estimatedAmount = Math.round(parsed);
    }
  }

  const privacyAccepted = input.privacyAccepted === true;
  if (!privacyAccepted) {
    errors.privacyAccepted =
      "Merci de confirmer avoir pris connaissance de la politique de confidentialité.";
  }

  const websiteUrl = normalizeUrl(str(input.websiteUrl, MAX.websiteUrl));
  if (str(input.websiteUrl, MAX.websiteUrl) && !websiteUrl) {
    errors.websiteUrl = "Cette adresse de site ne semble pas valide.";
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      organizationName,
      organizationType: organizationType as OrganizationType,
      websiteUrl,
      contactFirstName,
      contactLastName,
      contactRole: str(input.contactRole, MAX.contactRole),
      contactEmail,
      contactPhone: str(input.contactPhone, MAX.contactPhone),
      supportTypes,
      targetProject: str(input.targetProject, MAX.targetProject),
      estimatedAmount,
      contributionDetails,
      message,
      privacyAccepted,
    },
  };
}
