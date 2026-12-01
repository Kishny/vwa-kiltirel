import { Schema, model, models } from "mongoose";
import { ACTIVITY_TYPES } from "@/lib/partnerships/constants";

/**
 * Journal des actions sensibles et des échanges.
 *
 * Sert deux usages : l'historique métier d'une demande (qui a parlé à
 * qui, quand) et la journalisation exigée au § 10 du cahier des charges
 * (qui a changé quoi en administration).
 *
 * Les entrées ne sont jamais modifiées après écriture : un journal que
 * l'on peut réécrire ne prouve rien.
 */
const PartnershipActivitySchema = new Schema(
  {
    request: {
      type: Schema.Types.ObjectId,
      ref: "PartnershipRequest",
      default: null,
      index: true,
    },
    partner: {
      type: Schema.Types.ObjectId,
      ref: "Partner",
      default: null,
      index: true,
    },

    type: {
      type: String,
      enum: ACTIVITY_TYPES,
      required: true,
      index: true,
    },
    /** Résumé lisible : « Statut passé de Nouvelle demande à À qualifier ». */
    summary: { type: String, required: true, trim: true },
    /** Contenu libre : note interne, compte rendu d'échange. */
    body: { type: String, trim: true, default: "" },

    fromValue: { type: String, trim: true, default: "" },
    toValue: { type: String, trim: true, default: "" },

    actorEmail: { type: String, trim: true, lowercase: true, default: null },
    actorRole: { type: String, trim: true, default: null },
  },
  { timestamps: true }
);

PartnershipActivitySchema.index({ request: 1, createdAt: -1 });

const PartnershipActivity =
  models.PartnershipActivity ||
  model("PartnershipActivity", PartnershipActivitySchema);

export default PartnershipActivity;
