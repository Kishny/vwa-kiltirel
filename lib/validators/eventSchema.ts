// lib/validators/eventSchema.ts
// =========================================================
// Validation d'un événement saisi en administration.
//
// La règle centrale : on ne publie pas un événement sans date
// de début. C'est elle qui alimente le balisage Schema.org, et
// une fiche publiée sans elle redeviendrait inéligible aux
// résultats enrichis — exactement le défaut corrigé en
// septembre.
// =========================================================

import { parseWallClock } from "@/lib/events-datetime";
import type { ProgramSlot, Speaker } from "@/data/events";

export type EventInput = {
  slug: string;
  title: string;
  category: string;
  tag: string;
  startDate: Date | null;
  endDate: Date | null;
  dateLabel: string;
  timeLabel: string;
  location: string;
  price: string;
  shortDescription: string;
  aboutHeadline: string;
  description: string;
  image: string;
  paymentUrl: string;
  maxPlaces: number | null;
  highlights: string[];
  audiencePoints: string[];
  isPreview: boolean;
  program: ProgramSlot[];
  speakers: Speaker[];
  isDateConfirmed: boolean;
  displayOrder: number;
};

export type EventFieldErrors = Partial<Record<keyof EventInput, string>>;

export type EventValidation =
  | { success: true; data: EventInput }
  | { success: false; errors: EventFieldErrors };

const MAX = {
  title: 200,
  category: 80,
  tag: 80,
  dateLabel: 120,
  timeLabel: 80,
  location: 200,
  price: 120,
  shortDescription: 500,
  aboutHeadline: 120,
  image: 400,
  paymentUrl: 500,
  bullet: 200,
  slotTime: 20,
  slotLabel: 160,
  speakerName: 120,
  speakerRole: 160,
} as const;

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function bullets(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => str(item, MAX.bullet))
    .filter(Boolean)
    .slice(0, 12);
}

/**
 * Programme horaire.
 *
 * Une entrée sans heure ou sans intitulé est écartée plutôt que
 * complétée : mieux vaut une ligne manquante qu'un horaire inventé.
 */
function programSlots(value: unknown): ProgramSlot[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      const slot = item as Record<string, unknown>;
      return {
        time: str(slot?.time, MAX.slotTime),
        label: str(slot?.label, MAX.slotLabel),
      };
    })
    .filter((slot) => slot.time !== "" && slot.label !== "")
    .slice(0, 20);
}

/** Intervenants : un nom suffit, le rôle est facultatif. */
function speakerList(value: unknown): Speaker[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      const speaker = item as Record<string, unknown>;
      return {
        name: str(speaker?.name, MAX.speakerName),
        role: str(speaker?.role, MAX.speakerRole) || undefined,
        image: str(speaker?.image, MAX.image) || undefined,
      };
    })
    .filter((speaker) => speaker.name !== "")
    .slice(0, 12);
}

/** Slug stable : minuscules, sans accent, sans caractère spécial. */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function validateEvent(
  raw: unknown,
  options: { requirePublishable?: boolean } = {}
): EventValidation {
  const input = (raw ?? {}) as Record<string, unknown>;
  const errors: EventFieldErrors = {};

  const title = str(input.title, MAX.title);
  if (title.length < 3) errors.title = "Indiquez un titre.";

  const slug = slugify(str(input.slug, 120) || title);
  if (slug.length < 3) {
    errors.slug = "Le slug ne peut pas être déduit : précisez-le.";
  }

  const startDate = parseWallClock(
    typeof input.startDate === "string" ? input.startDate : null
  );
  const endDate = parseWallClock(
    typeof input.endDate === "string" ? input.endDate : null
  );

  if (typeof input.startDate === "string" && input.startDate.trim() && !startDate) {
    errors.startDate = "Cette date de début n'est pas valide.";
  }

  if (typeof input.endDate === "string" && input.endDate.trim() && !endDate) {
    errors.endDate = "Cette date de fin n'est pas valide.";
  }

  if (startDate && endDate && endDate.getTime() <= startDate.getTime()) {
    errors.endDate = "La fin doit être postérieure au début.";
  }

  // Un événement publié sans date de début sort du balisage Event :
  // on refuse plutôt que de dégrader le référencement en silence.
  if (options.requirePublishable && !startDate) {
    errors.startDate =
      "Une date de début est obligatoire pour publier l'événement.";
  }

  const dateLabel = str(input.dateLabel, MAX.dateLabel);
  if (!dateLabel) {
    errors.dateLabel = "Indiquez la date telle qu'elle doit s'afficher.";
  }

  const location = str(input.location, MAX.location);
  if (location.length < 2) errors.location = "Indiquez un lieu.";

  const description = str(input.description, 20000);
  if (description.length < 20) {
    errors.description = "La description est trop courte.";
  }

  const image = str(input.image, MAX.image);
  if (!image) errors.image = "Indiquez le chemin d'une image.";

  let maxPlaces: number | null = null;
  if (input.maxPlaces !== null && input.maxPlaces !== undefined && input.maxPlaces !== "") {
    const parsed = Number(input.maxPlaces);
    if (!Number.isFinite(parsed) || parsed < 0) {
      errors.maxPlaces = "Indiquez un nombre de places valide.";
    } else {
      maxPlaces = Math.round(parsed);
    }
  }

  if (Object.keys(errors).length > 0) return { success: false, errors };

  return {
    success: true,
    data: {
      slug,
      title,
      category: str(input.category, MAX.category),
      tag: str(input.tag, MAX.tag),
      startDate,
      endDate,
      dateLabel,
      timeLabel: str(input.timeLabel, MAX.timeLabel) || "À confirmer",
      location,
      price: str(input.price, MAX.price) || "À confirmer",
      shortDescription: str(input.shortDescription, MAX.shortDescription),
      aboutHeadline: str(input.aboutHeadline, MAX.aboutHeadline),
      description,
      image,
      paymentUrl: str(input.paymentUrl, MAX.paymentUrl),
      maxPlaces,
      highlights: bullets(input.highlights),
      audiencePoints: bullets(input.audiencePoints),
      isPreview: input.isPreview === true,
      program: programSlots(input.program),
      speakers: speakerList(input.speakers),
      // Une date confirmée sans date de début n'a pas de sens : le
      // drapeau ne porte que sur startDate.
      isDateConfirmed: input.isDateConfirmed === true && startDate !== null,
      displayOrder: Number(input.displayOrder) || 0,
    },
  };
}
