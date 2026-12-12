import { Schema, model, models } from "mongoose";

/**
 * Une ligne du programme : une heure et ce qui se passe.
 *
 * Saisi à la main, jamais déduit de startDate : le programme d'une
 * soirée ne se devine pas depuis l'heure de début.
 */
const ProgramSlotSchema = new Schema(
  {
    time: { type: String, required: true, trim: true, maxlength: 20 },
    label: { type: String, required: true, trim: true, maxlength: 160 },
  },
  { _id: false },
);

/**
 * Un intervenant annoncé.
 *
 * N'y entrent que des participations confirmées : la fiche les
 * présente comme telles au public.
 */
const SpeakerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, trim: true, default: "", maxlength: 160 },
    image: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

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
    /**
     * Accroche de la section « À propos », par exemple « Au rythme de
     * nos racines. ». Propre à chaque événement : laissée vide, la
     * section se contente de son titre générique plutôt que
     * d'emprunter l'accroche d'un autre.
     */
    aboutHeadline: { type: String, trim: true, default: "", maxlength: 120 },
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
     * Programme horaire et intervenants.
     *
     * Vides par défaut, et c'est voulu : la fiche masque ces deux
     * sections tant qu'elles le sont. Rien ne doit être pré-rempli
     * avec des horaires ou des noms d'exemple — ce serait annoncé au
     * public comme de la programmation réelle.
     */
    program: { type: [ProgramSlotSchema], default: [] },
    speakers: { type: [SpeakerSchema], default: [] },

    /**
     * La date et l'heure sont arrêtées et communicables.
     *
     * Distinct de isPreview, qui parle de l'événement entier. Ici il
     * s'agit uniquement de startDate : tant que ce drapeau est à
     * false, startDate ne sert qu'au tri et la fiche n'offre ni
     * ajout au calendrier ni fichier .ics. Sans cette distinction,
     * un visiteur enregistrait dans son agenda une date de tri que
     * l'association n'avait jamais annoncée.
     */
    isDateConfirmed: { type: Boolean, default: false },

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
