// lib/contacts.ts
// =========================================================
// Source unique des adresses e-mail de l'association.
//
// Les adresses sont nommées PAR USAGE, jamais par personne :
// le jour où une boîte change de destinataire ou de nom, une
// seule ligne bouge ici et tout le site suit.
//
// Règle d'affichage : seules PUBLIC_CONTACTS apparaissent en
// clair sur le site. Les autres servent uniquement de
// destinataires côté serveur — une adresse publiée en clair
// finit aspirée par les robots et noyée sous le spam.
// =========================================================

const DOMAIN = "vwakiltirel-asso.org";

export const CONTACTS = {
  /** Adresse générale : mentions légales, RGPD, dons, expéditeur par défaut. */
  general: `association@${DOMAIN}`,
  /** Formulaire de contact, questions générales. */
  contact: `contact@${DOMAIN}`,
  /** Adhésions et renouvellements. */
  adhesion: `adhesion@${DOMAIN}`,
  /** Demandes de partenariat et de mécénat. */
  partenariats: `partenariats@${DOMAIN}`,
  /** Candidatures bénévoles. */
  benevoles: `benevoles@${DOMAIN}`,
  /** Interne : factures, fournisseurs, administratif. Jamais affichée. */
  administration: `administration@${DOMAIN}`,
} as const;

export type ContactKey = keyof typeof CONTACTS;

/**
 * Adresses que l'on accepte d'afficher en clair sur le site.
 * Tout le reste transite par les formulaires, qui sont protégés
 * (honeypot, délai minimal, limitation de débit).
 */
export const PUBLIC_CONTACTS: ContactKey[] = ["general", "contact"];

export function isPublicContact(key: ContactKey): boolean {
  return PUBLIC_CONTACTS.includes(key);
}

export const CONTACT_PHONE = "+33743550051";
/** Même numéro, mis en forme pour l'affichage. */
export const CONTACT_PHONE_DISPLAY = "07 43 55 00 51";

export const POSTAL_ADDRESS = {
  street: "55 Rue Daniel Mayer",
  postalCode: "37100",
  city: "Tours",
  country: "FR",
} as const;

export const POSTAL_ADDRESS_LINE = `${POSTAL_ADDRESS.street}, ${POSTAL_ADDRESS.postalCode} ${POSTAL_ADDRESS.city}`;

/**
 * Expéditeur des e-mails automatiques.
 *
 * `ASSO_EMAIL` reste prioritaire pour ne pas casser une configuration
 * existante, mais le repli est désormais l'adresse du domaine : envoyer
 * depuis une adresse @gmail.com via un service tiers fait échouer les
 * contrôles d'authentification et classe le message en indésirable.
 */
export function getSenderEmail(): string {
  return process.env.ASSO_EMAIL?.trim() || CONTACTS.general;
}

// ---------------------------------------------------------
// Objets du formulaire de contact
// ---------------------------------------------------------

/**
 * Chaque objet dirige la notification vers la boîte concernée.
 *
 * Cette liste est partagée par le formulaire et par la route API :
 * le libellé affiché et le destinataire ne peuvent pas diverger, et
 * ajouter un objet ne demande qu'une ligne ici.
 */
export const CONTACT_SUBJECTS = [
  { label: "Question générale", recipient: "contact" },
  { label: "Adhésion", recipient: "adhesion" },
  { label: "Démarche administrative", recipient: "administration" },
  { label: "Devenir bénévole", recipient: "benevoles" },
  { label: "Partenariat / collaboration", recipient: "partenariats" },
  { label: "Proposition d’atelier", recipient: "contact" },
  { label: "Privatisation / prestation", recipient: "contact" },
] as const satisfies readonly { label: string; recipient: ContactKey }[];

export type ContactSubjectLabel = (typeof CONTACT_SUBJECTS)[number]["label"];

export const CONTACT_SUBJECT_LABELS: readonly string[] = CONTACT_SUBJECTS.map(
  (option) => option.label
);

/**
 * Destinataire d'une demande selon l'objet choisi.
 *
 * Un objet inconnu — formulaire contourné, ancienne page en cache —
 * retombe sur la boîte contact plutôt que de perdre le message.
 */
export function recipientForSubject(subjectType: string): string {
  const match = CONTACT_SUBJECTS.find(
    (option) => option.label === subjectType.trim()
  );
  return CONTACTS[match?.recipient ?? "contact"];
}
