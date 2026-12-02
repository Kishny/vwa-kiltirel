import { Schema, model, models } from "mongoose";

/**
 * Événement de la programmation.
 *
 * Nommé SiteEvent et non Event pour deux raisons : `Event` est déjà le
 * nom du type exporté par data/events.ts, et c'est aussi une interface
 * globale du DOM — la collision rendrait le code ambigu à la lecture.
 * La collection reste "events".
 *
 * Règle structurante : `startDate` est la SEULE source de vérité
 * temporelle. Le champ `date` affiché en français ("Samedi 14 février
 * 2027") en est dérivé à l'écriture, jamais l'inverse. C'est ce qui
 * avait cassé le balisage Schema.org en septembre, quand deux sources
 * coexistaient et divergeaient.
 */
const SiteEventSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    category: { type: String, trim: true, default: "" },
    tag: { type: String, trim: true, default: "" },

    // ---- Temps ----
    /** Début, source unique. Sans elle, l'événement ne peut pas être publié. */
    startDate: { type: Date, default: null, index: true },
    endDate: { type: Date, default: null },
    /**
     * Libellés affichés. Calculés depuis startDate quand elle existe,
     * sinon saisis à la main pour la programmation prévisionnelle
     * ("Prévu en février 2027").
     */
    dateLabel: { type: String, required: true, trim: true },
    timeLabel: { type: String, trim: true, default: "À confirmer" },

    location: { type: String, required: true, trim: true },
    price: { type: String, trim: true, default: "À confirmer" },

    shortDescription: { type: String, trim: true, default: "", maxlength: 500 },
    description: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },

    // ---- Optionnels ----
    paymentUrl: { type: String, trim: true, default: "" },
    paymentNote: { type: String, trim: true, default: "" },
    reservationNote: { type: String, trim: true, default: "" },
    ticketNote: { type: String, trim: true, default: "" },
    maxPlaces: { type: Number, default: null, min: 0 },
    highlights: { type: [String], default: [] },
    audiencePoints: { type: [String], default: [] },

    /** Programmation prévisionnelle : dates et modalités non confirmées. */
    isPreview: { type: Boolean, default: false },

    /**
     * Publication. À false, l'événement n'apparaît ni sur le site ni
     * dans le sitemap — mais sa fiche reste modifiable en administration.
     */
    isPublished: { type: Boolean, default: true, index: true },

    /** Ordre manuel, à égalité de date. */
    displayOrder: { type: Number, default: 0 },

    updatedByEmail: { type: String, trim: true, lowercase: true, default: null },
  },
  { timestamps: true }
);

SiteEventSchema.index({ isPublished: 1, startDate: 1 });

const SiteEvent = models.SiteEvent || model("SiteEvent", SiteEventSchema, "events");

export default SiteEvent;
