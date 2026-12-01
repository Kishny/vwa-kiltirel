import { describe, it, expect } from "vitest";
import {
  CONTACTS,
  CONTACT_SUBJECTS,
  CONTACT_SUBJECT_LABELS,
  PUBLIC_CONTACTS,
  recipientForSubject,
  getSenderEmail,
} from "@/lib/contacts";

describe("adresses de l'association", () => {
  it("sont toutes sur le domaine de l'association", () => {
    for (const address of Object.values(CONTACTS)) {
      expect(address.endsWith("@vwakiltirel-asso.org")).toBe(true);
    }
  });

  it("ne contiennent plus l'ancienne adresse Gmail", () => {
    for (const address of Object.values(CONTACTS)) {
      expect(address).not.toContain("gmail.com");
    }
  });

  it("sont toutes distinctes", () => {
    const values = Object.values(CONTACTS);
    expect(new Set(values).size).toBe(values.length);
  });
});

describe("adresses publiables", () => {
  it("se limitent à l'adresse générale et au contact", () => {
    expect(PUBLIC_CONTACTS).toEqual(["general", "contact"]);
  });

  it("n'exposent jamais la boîte administration", () => {
    expect(PUBLIC_CONTACTS).not.toContain("administration");
  });
});

describe("routage du formulaire de contact", () => {
  it("dirige le bénévolat vers la boîte bénévoles", () => {
    expect(recipientForSubject("Devenir bénévole")).toBe(CONTACTS.benevoles);
  });

  it("dirige le partenariat vers la boîte partenariats", () => {
    expect(recipientForSubject("Partenariat / collaboration")).toBe(
      CONTACTS.partenariats
    );
  });

  it("dirige les autres objets vers la boîte contact", () => {
    expect(recipientForSubject("Question générale")).toBe(CONTACTS.contact);
    expect(recipientForSubject("Proposition d’atelier")).toBe(CONTACTS.contact);
    expect(recipientForSubject("Privatisation / prestation")).toBe(
      CONTACTS.contact
    );
  });

  it("ne perd pas un message dont l'objet est inconnu", () => {
    expect(recipientForSubject("Objet fantaisiste")).toBe(CONTACTS.contact);
    expect(recipientForSubject("")).toBe(CONTACTS.contact);
  });

  it("tolère les espaces autour de l'objet", () => {
    expect(recipientForSubject("  Devenir bénévole  ")).toBe(
      CONTACTS.benevoles
    );
  });

  it("expose un libellé par objet, sans doublon", () => {
    expect(CONTACT_SUBJECT_LABELS).toHaveLength(CONTACT_SUBJECTS.length);
    expect(new Set(CONTACT_SUBJECT_LABELS).size).toBe(
      CONTACT_SUBJECT_LABELS.length
    );
  });

  it("propose bien l'option bénévole", () => {
    expect(CONTACT_SUBJECT_LABELS).toContain("Devenir bénévole");
  });
});

describe("expéditeur des e-mails", () => {
  it("retombe sur l'adresse du domaine quand ASSO_EMAIL est absente", () => {
    const previous = process.env.ASSO_EMAIL;
    delete process.env.ASSO_EMAIL;

    expect(getSenderEmail()).toBe(CONTACTS.general);

    if (previous !== undefined) process.env.ASSO_EMAIL = previous;
  });

  it("respecte ASSO_EMAIL quand elle est définie", () => {
    const previous = process.env.ASSO_EMAIL;
    process.env.ASSO_EMAIL = "expediteur@exemple.fr";

    expect(getSenderEmail()).toBe("expediteur@exemple.fr");

    if (previous === undefined) delete process.env.ASSO_EMAIL;
    else process.env.ASSO_EMAIL = previous;
  });
});
