// lib/admin-invitations.ts
// =========================================================
// Jetons d'invitation et de réinitialisation des comptes
// d'administration.
//
// Le jeton envoyé par e-mail est une valeur aléatoire ; la base
// n'en conserve que l'empreinte SHA-256. Une sauvegarde qui
// fuiterait ne permettrait donc pas de définir le mot de passe
// de quelqu'un : il faut le jeton lui-même, qui n'existe que
// dans le message reçu.
// =========================================================

import crypto from "crypto";

/** Durée de validité d'une invitation. */
export const INVITATION_TTL_DAYS = 7;

export type Invitation = {
  /** Valeur transmise à la personne, jamais stockée. */
  token: string;
  /** Empreinte conservée en base. */
  tokenHash: string;
  expiresAt: Date;
};

export function createInvitation(): Invitation {
  const token = crypto.randomBytes(32).toString("base64url");

  return {
    token,
    tokenHash: hashInvitationToken(token),
    expiresAt: new Date(
      Date.now() + INVITATION_TTL_DAYS * 24 * 60 * 60 * 1000
    ),
  };
}

export function hashInvitationToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Comparaison à durée constante, pour ne pas laisser le temps de
 * réponse révéler jusqu'où deux empreintes coïncident.
 */
export function invitationHashMatches(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);

  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

/** Règles minimales du mot de passe, appliquées côté serveur. */
export function validatePassword(value: unknown): string | null {
  if (typeof value !== "string") return "Mot de passe invalide.";

  const password = value.trim();

  if (password.length < 12) {
    return "Le mot de passe doit contenir au moins 12 caractères.";
  }

  if (password.length > 200) {
    return "Le mot de passe est trop long.";
  }

  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    return "Le mot de passe doit contenir au moins une lettre et un chiffre.";
  }

  return null;
}
