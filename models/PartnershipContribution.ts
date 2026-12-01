import { Schema, model, models } from "mongoose";
import {
  CONTRIBUTION_KINDS,
  CONTRIBUTION_STAGES,
} from "@/lib/partnerships/constants";

/**
 * Contribution apportée par un partenaire ou issue d'une demande.
 *
 * Données comptables : lecture réservée aux rôles qui portent
 * "contributions:read_financial" (présidence, trésorerie, admin).
 * Aucune route publique n'expose ce modèle.
 */
const PartnershipContributionSchema = new Schema(
  {
    partner: {
      type: Schema.Types.ObjectId,
      ref: "Partner",
      default: null,
      index: true,
    },
    request: {
      type: Schema.Types.ObjectId,
      ref: "PartnershipRequest",
      default: null,
      index: true,
    },

    kind: {
      type: String,
      enum: CONTRIBUTION_KINDS,
      required: true,
      index: true,
    },
    stage: {
      type: String,
      enum: CONTRIBUTION_STAGES,
      default: "proposee",
      index: true,
    },

    label: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },

    /**
     * Montant en euros, uniquement pour les contributions financières.
     * Laissé à null pour les autres natures : une contribution en nature
     * n'est pas valorisée automatiquement, cela relève d'une décision
     * de l'association.
     */
    amount: { type: Number, default: null, min: 0 },

    /** Date de l'engagement ou de la réception effective. */
    occurredAt: { type: Date, default: null },

    /** Projet, événement ou action financée (texte libre). */
    allocatedTo: { type: String, trim: true, default: "" },

    recordedByEmail: { type: String, trim: true, lowercase: true, default: null },
    internalNotes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

PartnershipContributionSchema.index({ stage: 1, kind: 1, occurredAt: -1 });

const PartnershipContribution =
  models.PartnershipContribution ||
  model("PartnershipContribution", PartnershipContributionSchema);

export default PartnershipContribution;
