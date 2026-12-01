import { Schema, model, models } from "mongoose";
import {
  PARTNER_CATEGORIES,
  PARTNER_STATUSES,
  SUPPORT_TYPES,
} from "@/lib/partnerships/constants";

/**
 * Partenaire ou mécène de l'association.
 *
 * Séparation stricte public / confidentiel :
 * - les champs publics ne sortent que si `isPublished` est vrai ;
 * - `internalNotes`, `contactName`, `contactEmail`, `contactPhone` et
 *   `conventionUrl` ne sont jamais renvoyés par l'API publique.
 *
 * `isPublished` est à false par défaut : un logo n'apparaît sur le site
 * qu'après une validation explicite en administration.
 */
const PartnerSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    category: {
      type: String,
      enum: PARTNER_CATEGORIES,
      required: true,
      index: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      default: "",
      maxlength: 400,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    websiteUrl: {
      type: String,
      trim: true,
      default: "",
    },
    /** URL du logo (Vercel Blob). Les proportions sont conservées à l'affichage. */
    logoUrl: {
      type: String,
      trim: true,
      default: "",
    },
    logoAlt: {
      type: String,
      trim: true,
      default: "",
    },
    /** Visuel d'illustration facultatif, distinct du logo. */
    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },
    /** Nature du soutien apporté, exprimée avec le vocabulaire commun. */
    supportTypes: {
      type: [String],
      enum: SUPPORT_TYPES,
      default: [],
    },
    supportSummary: {
      type: String,
      trim: true,
      default: "",
      maxlength: 400,
    },
    startedAt: {
      type: Date,
      default: null,
    },
    endsAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: PARTNER_STATUSES,
      default: "en_cours",
      index: true,
    },

    // ---- Publication ----
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    /** Trace de l'autorisation d'affichage du logo (§ 3 du cahier des charges). */
    logoUsageAuthorized: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },

    // ---- Confidentiel : jamais exposé publiquement ----
    contactName: { type: String, trim: true, default: "" },
    contactEmail: { type: String, trim: true, lowercase: true, default: "" },
    contactPhone: { type: String, trim: true, default: "" },
    internalNotes: { type: String, trim: true, default: "" },
    conventionUrl: { type: String, trim: true, default: "" },
    renewalReminderAt: { type: Date, default: null },

    /** Demande d'origine, lorsque la fiche provient d'une conversion. */
    sourceRequest: {
      type: Schema.Types.ObjectId,
      ref: "PartnershipRequest",
      default: null,
    },
  },
  { timestamps: true }
);

PartnerSchema.index({ isPublished: 1, displayOrder: 1, name: 1 });

/** Projection sûre pour toute lecture publique. */
export const PARTNER_PUBLIC_FIELDS =
  "name slug category shortDescription description websiteUrl logoUrl logoAlt imageUrl supportTypes supportSummary startedAt status displayOrder";

const Partner = models.Partner || model("Partner", PartnerSchema);

export default Partner;
