// lib/partnerships/emails.ts
// =========================================================
// Gabarits d'e-mails du module Partenaires & Mécènes.
//
// Deux envois distincts :
//  - un accusé de réception à la structure demandeuse ;
//  - une notification aux responsables de l'association.
//
// Tout contenu venant du formulaire passe par escapeHtml avant
// d'entrer dans le HTML. Aucun des deux e-mails n'inscrit le
// demandeur à la newsletter (§ 10 du cahier des charges).
// =========================================================

import {
  ORGANIZATION_TYPE_LABELS,
  SUPPORT_TYPE_LABELS,
  type OrganizationType,
  type SupportType,
} from "@/lib/partnerships/constants";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const BRAND = {
  dark: "#3B261D",
  primary: "#1D5B6B",
  accent: "#C78C3B",
  background: "#F5EEE4",
};

function layout(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:${BRAND.background};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${BRAND.dark};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 28px rgba(28,22,18,0.08);">
    <tr>
      <td style="background:${BRAND.primary};padding:24px 28px;">
        <p style="margin:0;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.75);">${escapeHtml(SITE_NAME)}</p>
        <h1 style="margin:6px 0 0;font-size:20px;line-height:1.35;color:#ffffff;font-weight:700;">${escapeHtml(title)}</h1>
      </td>
    </tr>
    <tr><td style="padding:28px;font-size:15px;line-height:1.65;">${bodyHtml}</td></tr>
    <tr>
      <td style="padding:18px 28px 26px;border-top:1px solid rgba(59,38,29,.08);font-size:12px;color:rgba(59,38,29,.6);">
        <p style="margin:0 0 4px;">${escapeHtml(SITE_NAME)} — association culturelle à Tours</p>
        <p style="margin:0;"><a href="${SITE_URL}" style="color:${BRAND.primary};text-decoration:none;">${SITE_URL.replace(/^https?:\/\//, "")}</a></p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function row(label: string, value: string): string {
  if (!value) return "";
  return `<tr>
    <td style="padding:7px 0;vertical-align:top;width:190px;font-size:13px;color:rgba(59,38,29,.6);">${escapeHtml(label)}</td>
    <td style="padding:7px 0;vertical-align:top;font-size:14px;font-weight:600;">${escapeHtml(value)}</td>
  </tr>`;
}

export type RequestEmailData = {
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
  attachmentName?: string;
};

function supportLabels(types: SupportType[]): string {
  return types.map((type) => SUPPORT_TYPE_LABELS[type]).join(", ");
}

function formatAmount(amount: number | null): string {
  if (amount === null) return "";
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Accusé de réception envoyé à la structure demandeuse. */
export function buildApplicantEmail(data: RequestEmailData): {
  subject: string;
  html: string;
} {
  const firstName = escapeHtml(data.contactFirstName);

  const html = `
    <p style="margin:0 0 16px;">Bonjour ${firstName},</p>
    <p style="margin:0 0 16px;">Nous avons bien reçu votre proposition de partenariat au nom de
      <strong>${escapeHtml(data.organizationName)}</strong>. Merci de l'intérêt que vous portez
      à notre démarche culturelle.</p>
    <p style="margin:0 0 20px;">Un membre de l'association reviendra vers vous afin d'échanger
      sur vos objectifs et sur la forme que pourrait prendre notre collaboration.</p>

    <div style="background:${BRAND.background};border-radius:12px;padding:16px 18px;margin:0 0 20px;">
      <p style="margin:0 0 10px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:rgba(59,38,29,.55);">Récapitulatif de votre demande</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${row("Structure", data.organizationName)}
        ${row("Type de structure", ORGANIZATION_TYPE_LABELS[data.organizationType])}
        ${row("Forme de soutien", supportLabels(data.supportTypes))}
        ${row("Projet concerné", data.targetProject)}
      </table>
    </div>

    <p style="margin:0;font-size:13px;color:rgba(59,38,29,.65);">Si vous souhaitez compléter votre
      demande, répondez simplement à cet e-mail.</p>
  `;

  return {
    subject: `Votre proposition de partenariat — ${SITE_NAME}`,
    html: layout("Nous avons bien reçu votre proposition", html),
  };
}

/** Notification interne envoyée aux responsables de l'association. */
export function buildInternalEmail(
  data: RequestEmailData,
  requestId: string
): { subject: string; html: string } {
  const amount = formatAmount(data.estimatedAmount);
  const adminUrl = `${SITE_URL}/admin/partenariats/demandes/${requestId}`;

  const html = `
    <p style="margin:0 0 18px;">Une nouvelle demande de partenariat vient d'être déposée depuis le site.</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">
      ${row("Structure", data.organizationName)}
      ${row("Type de structure", ORGANIZATION_TYPE_LABELS[data.organizationType])}
      ${row("Site internet", data.websiteUrl)}
      ${row("Interlocuteur", `${data.contactFirstName} ${data.contactLastName}`)}
      ${row("Fonction", data.contactRole)}
      ${row("E-mail", data.contactEmail)}
      ${row("Téléphone", data.contactPhone)}
      ${row("Forme de soutien", supportLabels(data.supportTypes))}
      ${row("Projet concerné", data.targetProject)}
      ${row("Montant envisagé", amount)}
      ${row("Pièce jointe", data.attachmentName || "")}
    </table>

    ${
      data.contributionDetails
        ? `<div style="background:${BRAND.background};border-radius:12px;padding:14px 16px;margin:0 0 16px;">
            <p style="margin:0 0 6px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:rgba(59,38,29,.55);">Nature de la contribution</p>
            <p style="margin:0;white-space:pre-line;">${escapeHtml(data.contributionDetails)}</p>
          </div>`
        : ""
    }

    <div style="background:${BRAND.background};border-radius:12px;padding:14px 16px;margin:0 0 22px;">
      <p style="margin:0 0 6px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:rgba(59,38,29,.55);">Message</p>
      <p style="margin:0;white-space:pre-line;">${escapeHtml(data.message)}</p>
    </div>

    <p style="margin:0;">
      <a href="${adminUrl}" style="display:inline-block;background:${BRAND.accent};color:#ffffff;text-decoration:none;padding:11px 20px;border-radius:999px;font-weight:600;font-size:14px;">Ouvrir la demande</a>
    </p>
  `;

  return {
    subject: `Nouvelle demande de partenariat — ${data.organizationName}`,
    html: layout("Nouvelle demande de partenariat", html),
  };
}
