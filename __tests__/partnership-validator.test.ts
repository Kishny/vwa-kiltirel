import { describe, it, expect } from "vitest";
import {
  validatePartnershipRequest,
  normalizeUrl,
  needsAmount,
  needsContributionDetails,
} from "@/lib/validators/partnershipSchema";

function validPayload(overrides: Record<string, unknown> = {}) {
  return {
    organizationName: "Fondation Exemple",
    organizationType: "fondation",
    contactFirstName: "Marie",
    contactLastName: "Durand",
    contactEmail: "marie.durand@exemple.fr",
    supportTypes: ["mecenat_financier"],
    message:
      "Nous souhaitons soutenir vos actions de transmission culturelle à Tours.",
    privacyAccepted: true,
    ...overrides,
  };
}

describe("validatePartnershipRequest", () => {
  it("accepte une demande complète", () => {
    const result = validatePartnershipRequest(validPayload());
    expect(result.success).toBe(true);
  });

  it("refuse une structure sans type valide", () => {
    const result = validatePartnershipRequest(
      validPayload({ organizationType: "banque-centrale" })
    );
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.organizationType).toBeTruthy();
  });

  it("refuse une adresse e-mail invalide", () => {
    const result = validatePartnershipRequest(
      validPayload({ contactEmail: "marie[at]exemple" })
    );
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.contactEmail).toBeTruthy();
  });

  it("exige au moins une forme de soutien", () => {
    const result = validatePartnershipRequest(
      validPayload({ supportTypes: [] })
    );
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.supportTypes).toBeTruthy();
  });

  it("ignore les formes de soutien inconnues", () => {
    const result = validatePartnershipRequest(
      validPayload({ supportTypes: ["mecenat_financier", "crypto"] })
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.supportTypes).toEqual(["mecenat_financier"]);
    }
  });

  it("exige le consentement RGPD", () => {
    const result = validatePartnershipRequest(
      validPayload({ privacyAccepted: false })
    );
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.privacyAccepted).toBeTruthy();
  });

  it("exige un détail pour le mécénat en nature", () => {
    const result = validatePartnershipRequest(
      validPayload({ supportTypes: ["mecenat_nature"], contributionDetails: "" })
    );
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.contributionDetails).toBeTruthy();
  });

  it("n'exige pas de détail pour un partenariat institutionnel", () => {
    const result = validatePartnershipRequest(
      validPayload({ supportTypes: ["institutionnel"] })
    );
    expect(result.success).toBe(true);
  });

  it("refuse un montant négatif mais tolère un montant vide", () => {
    expect(
      validatePartnershipRequest(validPayload({ estimatedAmount: -40 })).success
    ).toBe(false);

    const empty = validatePartnershipRequest(
      validPayload({ estimatedAmount: "" })
    );
    expect(empty.success).toBe(true);
    if (empty.success) expect(empty.data.estimatedAmount).toBeNull();
  });

  it("tronque les champs trop longs au lieu de planter", () => {
    const result = validatePartnershipRequest(
      validPayload({ organizationName: "A".repeat(500) })
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.organizationName.length).toBeLessThanOrEqual(160);
    }
  });

  it("refuse un message trop court", () => {
    const result = validatePartnershipRequest(validPayload({ message: "Bonjour" }));
    expect(result.success).toBe(false);
  });
});

describe("normalizeUrl", () => {
  it("ajoute le protocole manquant", () => {
    expect(normalizeUrl("exemple.fr")).toBe("https://exemple.fr/");
  });

  it("conserve une URL déjà complète", () => {
    expect(normalizeUrl("https://exemple.fr/page")).toBe(
      "https://exemple.fr/page"
    );
  });

  it("rejette une valeur inexploitable", () => {
    expect(normalizeUrl("pas une url")).toBe("");
    expect(normalizeUrl("javascript:alert(1)")).toBe("");
  });

  it("renvoie une chaîne vide pour une saisie vide", () => {
    expect(normalizeUrl("   ")).toBe("");
  });
});

describe("champs conditionnels", () => {
  it("demande un montant pour le financier et le sponsoring", () => {
    expect(needsAmount(["mecenat_financier"])).toBe(true);
    expect(needsAmount(["sponsoring"])).toBe(true);
    expect(needsAmount(["institutionnel"])).toBe(false);
  });

  it("demande un détail pour nature, compétences, sponsoring, culturel", () => {
    expect(needsContributionDetails(["mecenat_competences"])).toBe(true);
    expect(needsContributionDetails(["culturel"])).toBe(true);
    expect(needsContributionDetails(["mecenat_financier"])).toBe(false);
  });
});
