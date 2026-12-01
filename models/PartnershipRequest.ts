import { Schema, model, models } from "mongoose";
import {
  ORGANIZATION_TYPES,
  REQUEST_STATUSES,
  SUPPORT_TYPES,
} from "@/lib/partnerships/constants";

/**
 * Demande de partenariat déposée depuis la page publique.
 *
 * Ce document est intégralement confidentiel : il contient les
 * coordonnées d'un interlocuteur identifiable. Aucune route publique
 * ne le lit — seules les routes /api/admin/* y accèdent, derrière une
 * vérification de permission.
 */
const PartnershipRequestSchema = new Schema(
  {
    // ---- Organisation ----
    organizationName: { type: String, required: true, trim: true },
    organizationType: {
      type: String,
      enum: ORGANIZATION_TYPES,
      required: true,
      index: true,
    },
    websiteUrl: { type: String, trim: true, default: "" },

    // ---- Interlocuteur ----
    contactFirstName: { type: String, required: true, trim: true },
    contactLastName: { type: String, required: true, trim: true },
    contactRole: { type: String, trim: true, default: "" },
    contactEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    contactPhone: { type: String, trim: true, default: "" },

    // ---- Nature de la demande ----
    supportTypes: {
      type: [String],
      enum: SUPPORT_TYPES,
      default: [],
      index: true,
    },
    /** Projet ou événement que la structure souhaite soutenir (texte libre). */
    targetProject: { type: String, trim: true, default: "" },
    /**
     * Montant envisagé, facultatif et purement déclaratif.
     * Ce n'est pas un engagement : les montants réels vivent dans
     * PartnershipContribution.
     */
    estimatedAmount: { type: Number, default: null, min: 0 },
    /** Détails conditionnels selon le type de soutien choisi. */
    contributionDetails: { type: String, trim: true, default: "" },
    message: { type: String, required: true, trim: true },

    /** Pièce jointe facultative (Vercel Blob), accès restreint. */
    attachmentUrl: { type: String, trim: true, default: "" },
    attachmentName: { type: String, trim: true, default: "" },

    // ---- Consentement ----
    privacyAccepted: { type: Boolean, required: true, default: false },
    privacyAcceptedAt: { type: Date, default: null },

    // ---- Suivi CRM ----
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: "nouvelle",
      index: true,
    },
    assignedToEmail: { type: String, trim: true, lowercase: true, default: null },
    nextFollowUpAt: { type: Date, default: null },
    lastContactedAt: { type: Date, default: null },
    /** Fiche partenaire issue de cette demande, après conversion. */
    convertedPartner: {
      type: Schema.Types.ObjectId,
      ref: "Partner",
      default: null,
    },

    // ---- Traçabilité technique ----
    /**
     * Empreinte de l'IP, pas l'IP elle-même : suffisant pour corréler
     * des envois abusifs, sans conserver une donnée directement
     * identifiante plus longtemps que nécessaire.
     */
    submissionIpHash: { type: String, trim: true, default: "" },
    userAgent: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

PartnershipRequestSchema.index({ status: 1, createdAt: -1 });
PartnershipRequestSchema.index({ assignedToEmail: 1, status: 1 });

const PartnershipRequest =
  models.PartnershipRequest ||
  model("PartnershipRequest", PartnershipRequestSchema);

export default PartnershipRequest;
