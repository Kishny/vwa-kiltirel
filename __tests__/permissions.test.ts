import { describe, it, expect } from "vitest";
import {
  ROLES,
  isRole,
  roleHasPermission,
  sessionHasPermission,
  permissionsForRole,
} from "@/lib/permissions";

describe("rôles", () => {
  it("reconnaît les rôles valides et rejette le reste", () => {
    expect(isRole("presidence")).toBe(true);
    expect(isRole("tresorerie")).toBe(true);
    expect(isRole("stagiaire")).toBe(false);
    expect(isRole(undefined)).toBe(false);
    expect(isRole(null)).toBe(false);
  });

  it("donne un jeu de permissions non vide à chaque rôle", () => {
    for (const role of ROLES) {
      expect(permissionsForRole(role).length).toBeGreaterThan(0);
    }
  });
});

describe("cloisonnement des données financières", () => {
  it("la trésorerie lit les montants", () => {
    expect(roleHasPermission("tresorerie", "contributions:read_financial")).toBe(
      true
    );
  });

  it("le secrétariat ne lit pas les montants", () => {
    expect(roleHasPermission("secretariat", "contributions:read_financial")).toBe(
      false
    );
  });

  it("la présidence lit les montants", () => {
    expect(roleHasPermission("presidence", "contributions:read_financial")).toBe(
      true
    );
  });
});

describe("moindre privilège", () => {
  it("la trésorerie ne modifie pas les fiches partenaires", () => {
    expect(roleHasPermission("tresorerie", "partners:write")).toBe(false);
  });

  it("le secrétariat ne publie pas un partenaire sans validation", () => {
    expect(roleHasPermission("secretariat", "partners:publish")).toBe(false);
    expect(roleHasPermission("presidence", "partners:publish")).toBe(true);
  });

  it("seule l'administration technique gère les comptes", () => {
    expect(roleHasPermission("admin", "users:write")).toBe(true);
    expect(roleHasPermission("presidence", "users:write")).toBe(false);
    expect(roleHasPermission("secretariat", "users:read")).toBe(false);
  });

  it("seules la présidence et l'administration suppriment une demande", () => {
    expect(roleHasPermission("secretariat", "requests:delete")).toBe(false);
    expect(roleHasPermission("presidence", "requests:delete")).toBe(true);
  });
});

describe("sessionHasPermission", () => {
  it("refuse une session absente", () => {
    expect(sessionHasPermission(null, "requests:read")).toBe(false);
    expect(sessionHasPermission(undefined, "requests:read")).toBe(false);
  });

  it("refuse un rôle inconnu plutôt que d'ouvrir l'accès", () => {
    expect(sessionHasPermission({ role: "superadmin" }, "requests:read")).toBe(
      false
    );
    expect(sessionHasPermission({}, "requests:read")).toBe(false);
  });

  it("accorde une permission portée par le rôle", () => {
    expect(sessionHasPermission({ role: "secretariat" }, "requests:read")).toBe(
      true
    );
  });
});
