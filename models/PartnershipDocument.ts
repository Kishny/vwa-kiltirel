import { Schema, model, models } from "mongoose";

/**
 * Document de l'espace documentaire (§ 9).
 *
 * `isPublic` sépare ce qui est téléchargeable librement (dossier de
 * partenariat, charte) de ce qui reste interne (conventions signées).
 * Rien n'est publié tant qu'un fichier n'est pas réellement présent :
 * la route publique filtre sur `isPublic` ET sur un `fileUrl` non vide,
 * de sorte qu'aucun lien mort ne puisse apparaître sur le site.
 */
const PartnershipDocumentSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },

    fileUrl: { type: String, trim: true, default: "" },
    /** Extension affichée à l'utilisateur : PDF, DOCX… */
    fileFormat: { type: String, trim: true, default: "" },
    fileSizeBytes: { type: Number, default: null, min: 0 },

    isPublic: { type: Boolean, default: false, index: true },
    displayOrder: { type: Number, default: 0 },

    /** Partenaire concerné, pour une convention rattachée à une fiche. */
    partner: {
      type: Schema.Types.ObjectId,
      ref: "Partner",
      default: null,
      index: true,
    },

    uploadedByEmail: { type: String, trim: true, lowercase: true, default: null },
  },
  { timestamps: true }
);

PartnershipDocumentSchema.index({ isPublic: 1, displayOrder: 1 });

const PartnershipDocument =
  models.PartnershipDocument ||
  model("PartnershipDocument", PartnershipDocumentSchema);

export default PartnershipDocument;
