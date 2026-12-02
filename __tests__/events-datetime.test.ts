import { describe, it, expect } from "vitest";
import {
  parseWallClock,
  formatWallClock,
  frenchDateLabel,
  frenchTimeLabel,
  toDateTimeLocalInput,
} from "@/lib/events-datetime";
import { events as staticEvents } from "@/data/events";

describe("heure de pendule", () => {
  it("fait un aller-retour exact", () => {
    const iso = "2027-02-14T19:00:00";
    expect(formatWallClock(parseWallClock(iso))).toBe(iso);
  });

  it("préserve l'heure de TOUS les événements existants", () => {
    // Le test qui compte : après la bascule en base, le balisage
    // Schema.org doit être identique au caractère près.
    for (const event of staticEvents) {
      if (!event.startDate) continue;
      expect(formatWallClock(parseWallClock(event.startDate))).toBe(
        event.startDate
      );
    }
  });

  it("ne décale pas l'heure en période d'heure d'été", () => {
    // Juillet : un décalage de fuseau se verrait immédiatement.
    const iso = "2027-07-12T20:00:00";
    expect(formatWallClock(parseWallClock(iso))).toBe(iso);
  });

  it("respecte une valeur déjà porteuse d'un fuseau", () => {
    const parsed = parseWallClock("2027-02-14T19:00:00Z");
    expect(formatWallClock(parsed)).toBe("2027-02-14T19:00:00");
  });

  it("renvoie null sur une entrée vide ou invalide", () => {
    expect(parseWallClock(null)).toBeNull();
    expect(parseWallClock("")).toBeNull();
    expect(parseWallClock("   ")).toBeNull();
    expect(parseWallClock("pas une date")).toBeNull();
    expect(formatWallClock(null)).toBeUndefined();
  });
});

describe("libellés français", () => {
  it("produit le jour, la date et le mois", () => {
    expect(frenchDateLabel(parseWallClock("2027-02-14T19:00:00"))).toBe(
      "Dimanche 14 février 2027"
    );
  });

  it("gère un autre mois accentué", () => {
    expect(frenchDateLabel(parseWallClock("2027-08-09T20:00:00"))).toBe(
      "Lundi 9 août 2027"
    );
  });

  it("formate l'heure seule puis la plage", () => {
    const start = parseWallClock("2027-02-14T19:00:00");
    const end = parseWallClock("2027-02-14T23:30:00");

    expect(frenchTimeLabel(start)).toBe("19h00");
    expect(frenchTimeLabel(start, end)).toBe("19h00 – 23h30");
  });

  it("renvoie null sans date de début", () => {
    expect(frenchDateLabel(null)).toBeNull();
    expect(frenchTimeLabel(null)).toBeNull();
  });
});

describe("champ de saisie", () => {
  it("produit une valeur utilisable par datetime-local", () => {
    expect(toDateTimeLocalInput(parseWallClock("2027-02-14T19:00:00"))).toBe(
      "2027-02-14T19:00"
    );
  });

  it("renvoie une chaîne vide sans date", () => {
    expect(toDateTimeLocalInput(null)).toBe("");
  });
});
