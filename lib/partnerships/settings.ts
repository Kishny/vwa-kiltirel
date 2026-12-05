// lib/partnerships/settings.ts
// =========================================================
// Accès aux réglages du module, avec repli sur les valeurs par
// défaut du schéma lorsque le document n'a pas encore été créé.
// =========================================================

import { connectToDatabase } from "@/lib/mongodb";
import PartnershipSettings from "@/models/PartnershipSettings";
import { CONTACTS } from "@/lib/contacts";

export type SectionKey =
  | "vision"
  | "partners"
  | "supportTypes"
  | "why"
  | "projects"
  | "impact"
  | "process"
  | "documents"
  | "testimonials"
  | "form"
  | "faq";

export type PartnershipSettingsShape = {
  notificationEmail: string;
  notificationCcEmails: string[];
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroImageUrl: string;
  ctaTitle: string;
  ctaDescription: string;
  sectionsVisible: Record<SectionKey, boolean>;
  indicators: {
    key: string;
    label: string;
    value: number | null;
    suffix: string;
    isVisible: boolean;
  }[];
  tiers: {
    key: string;
    name: string;
    audience: string;
    benefits: string[];
    isVisible: boolean;
  }[];
  taxNotice: string;
  taxEligibilityConfirmed: boolean;
};

export const DEFAULT_SECTIONS_VISIBLE: Record<SectionKey, boolean> = {
  vision: true,
  partners: true,
  supportTypes: true,
  why: true,
  projects: true,
  // Masqués par défaut : ils n'ont de sens qu'une fois alimentés par
  // des données réelles (indicateurs, documents, témoignages).
  impact: false,
  process: true,
  documents: false,
  testimonials: false,
  form: true,
  faq: true,
};

/**
 * Adresse de réception des demandes.
 *
 * Ordre : réglage en base > variable d'environnement > boîte
 * partenariats du domaine. Ce dernier repli garantit qu'une demande
 * n'est jamais envoyée dans le vide si la configuration est
 * incomplète.
 */
export function resolveNotificationEmail(fromSettings?: string): string {
  return (
    fromSettings?.trim() ||
    process.env.PARTNERSHIPS_EMAIL?.trim() ||
    CONTACTS.partenariats
  );
}

export async function getPartnershipSettings(): Promise<PartnershipSettingsShape> {
  const fallback: PartnershipSettingsShape = {
    notificationEmail: "",
    notificationCcEmails: [],
    heroEyebrow: "Partenaires & Mécènes",
    heroTitle:
      "Ensemble, faisons vivre les cultures et transmettons leur héritage.",
    heroDescription:
      "En soutenant Vwa Kiltirèl, vous contribuez à préserver, valoriser et transmettre des patrimoines culturels riches et vivants. Ensemble, construisons des projets porteurs de sens, accessibles à toutes les générations.",
    heroImageUrl: "",
    ctaTitle: "Votre engagement peut faire vivre un héritage.",
    ctaDescription:
      "Que vous soyez une entreprise, une institution, une fondation ou un particulier, chaque collaboration peut contribuer à préserver les cultures, favoriser leur transmission et donner vie à de nouveaux projets.",
    sectionsVisible: { ...DEFAULT_SECTIONS_VISIBLE },
    indicators: [],
    tiers: [],
    taxNotice: "",
    taxEligibilityConfirmed: false,
  };

  try {
    await connectToDatabase();
    const doc = await PartnershipSettings.findOne({ key: "default" }).lean<
      Partial<PartnershipSettingsShape> & { sectionsVisible?: Record<string, boolean> }
    >();

    if (!doc) return fallback;

    return {
      ...fallback,
      ...doc,
      sectionsVisible: {
        ...fallback.sectionsVisible,
        ...(doc.sectionsVisible ?? {}),
      },
      indicators: doc.indicators ?? [],
      tiers: doc.tiers ?? [],
      notificationCcEmails: doc.notificationCcEmails ?? [],
    };
  } catch (error) {
    // La page publique doit s'afficher même si la base est injoignable.
    console.error("getPartnershipSettings: lecture impossible", error);
    return fallback;
  }
}
