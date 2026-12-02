// lib/admin-invitation-email.ts
// =========================================================
// Message d'invitation à rejoindre l'espace d'administration.
// =========================================================

import { sendBrevoMail } from "@/lib/mail";
import { SITE_URL } from "@/lib/seo";
import { CONTACTS } from "@/lib/contacts";
import { INVITATION_TTL_DAYS } from "@/lib/admin-invitations";

type InvitationOptions = {
  to: string;
  firstName: string;
  token: string;
  roleLabel: string;
  invitedBy: string;
  /** Vrai lorsqu'il s'agit d'un nouveau lien pour un compte existant. */
  renewal?: boolean;
};

export function activationUrl(token: string): string {
  return `${SITE_URL}/activation?token=${encodeURIComponent(token)}`;
}

export async function sendInvitationEmail({
  to,
  firstName,
  token,
  roleLabel,
  invitedBy,
  renewal = false,
}: InvitationOptions) {
  const url = activationUrl(token);

  const intro = renewal
    ? "Un nouveau lien vient d’être généré pour votre accès à l’espace d’administration du site de Vwa Kiltirèl."
    : "Vous avez été invité·e à rejoindre l’espace d’administration du site de Vwa Kiltirèl.";

  const subject = renewal
    ? "Votre nouveau lien d’accès — Vwa Kiltirèl"
    : "Votre accès à l’administration — Vwa Kiltirèl";

  const html = `
<div style="font-family:system-ui,-apple-system,'Segoe UI',sans-serif;background:#F5EEE4;padding:32px 16px;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:20px;padding:32px;">
    <p style="margin:0 0 4px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#C78C3B;">
      Vwa Kiltirèl
    </p>
    <h1 style="margin:0 0 20px;font-size:24px;color:#3B261D;">
      Bonjour ${escapeHtml(firstName)},
    </h1>

    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3B261D;">
      ${intro}
    </p>

    <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#3B261D;">
      Votre rôle : <strong>${escapeHtml(roleLabel)}</strong>.
      Invitation envoyée par ${escapeHtml(invitedBy)}.
    </p>

    <p style="margin:0 0 28px;">
      <a href="${url}"
         style="display:inline-block;background:#C44B34;color:#ffffff;text-decoration:none;
                padding:14px 28px;border-radius:999px;font-weight:700;font-size:15px;">
        Choisir mon mot de passe
      </a>
    </p>

    <p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#3B261D;opacity:.7;">
      Ce lien est valable ${INVITATION_TTL_DAYS} jours et ne fonctionne qu’une
      seule fois. Il vous permet de définir vous-même votre mot de passe :
      personne d’autre ne le connaîtra, pas même la personne qui vous a invité·e.
    </p>

    <p style="margin:0 0 24px;font-size:13px;line-height:1.6;color:#3B261D;opacity:.7;">
      Si le bouton ne fonctionne pas, copiez cette adresse dans votre
      navigateur :<br />
      <span style="word-break:break-all;color:#1D5B6B;">${url}</span>
    </p>

    <hr style="border:none;border-top:1px solid #F5EEE4;margin:0 0 20px;" />

    <p style="margin:0;font-size:12px;line-height:1.6;color:#3B261D;opacity:.55;">
      Vous n’attendiez pas ce message ? Ignorez-le, aucun accès ne sera créé
      tant que le mot de passe n’est pas défini. En cas de doute, écrivez à
      ${CONTACTS.general}.
    </p>
  </div>
</div>`;

  return sendBrevoMail({
    to: [{ email: to, name: firstName }],
    subject,
    htmlContent: html,
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
