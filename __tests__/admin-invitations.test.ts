import { describe, it, expect } from "vitest";
import {
  createInvitation,
  hashInvitationToken,
  invitationHashMatches,
  validatePassword,
  INVITATION_TTL_DAYS,
} from "@/lib/admin-invitations";

describe("jetons d'invitation", () => {
  it("produit un jeton et son empreinte", () => {
    const invitation = createInvitation();

    expect(invitation.token.length).toBeGreaterThan(30);
    expect(invitation.tokenHash).toHaveLength(64);
    expect(invitation.tokenHash).toMatch(/^[0-9a-f]+$/);
  });

  it("ne stocke jamais le jeton en clair dans l'empreinte", () => {
    const invitation = createInvitation();
    expect(invitation.tokenHash).not.toContain(invitation.token);
  });

  it("génère un jeton différent à chaque appel", () => {
    const a = createInvitation();
    const b = createInvitation();

    expect(a.token).not.toBe(b.token);
    expect(a.tokenHash).not.toBe(b.tokenHash);
  });

  it("l'empreinte est reproductible pour un même jeton", () => {
    const invitation = createInvitation();
    expect(hashInvitationToken(invitation.token)).toBe(invitation.tokenHash);
  });

  it("expire dans le délai annoncé", () => {
    const invitation = createInvitation();
    const days =
      (invitation.expiresAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000);

    expect(days).toBeGreaterThan(INVITATION_TTL_DAYS - 0.01);
    expect(days).toBeLessThanOrEqual(INVITATION_TTL_DAYS);
  });

  it("compare deux empreintes identiques", () => {
    const invitation = createInvitation();
    expect(
      invitationHashMatches(invitation.tokenHash, invitation.tokenHash)
    ).toBe(true);
  });

  it("rejette une empreinte différente, y compris de longueur différente", () => {
    const a = createInvitation();
    const b = createInvitation();

    expect(invitationHashMatches(a.tokenHash, b.tokenHash)).toBe(false);
    expect(invitationHashMatches(a.tokenHash, "court")).toBe(false);
  });
});

describe("règles du mot de passe", () => {
  it("accepte un mot de passe conforme", () => {
    expect(validatePassword("transmission2027")).toBeNull();
  });

  it("refuse un mot de passe trop court", () => {
    expect(validatePassword("court1")).toMatch(/12 caractères/);
  });

  it("refuse un mot de passe sans chiffre", () => {
    expect(validatePassword("queDesLettres")).toMatch(/lettre et un chiffre/);
  });

  it("refuse un mot de passe sans lettre", () => {
    expect(validatePassword("123456789012")).toMatch(/lettre et un chiffre/);
  });

  it("refuse une valeur qui n'est pas une chaîne", () => {
    expect(validatePassword(null)).toBeTruthy();
    expect(validatePassword(123456789012)).toBeTruthy();
  });

  it("refuse un mot de passe démesuré", () => {
    expect(validatePassword("a1".repeat(200))).toMatch(/trop long/);
  });

  it("ignore les espaces de bord pour mesurer la longueur", () => {
    // "  court1  " fait 10 caractères utiles : la validation doit le
    // refuser plutôt que de compter les espaces.
    expect(validatePassword("  court1  ")).toMatch(/12 caractères/);
  });
});
