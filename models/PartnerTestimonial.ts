import { Schema, model, models } from "mongoose";

/**
 * Témoignage d'un partenaire (§ 10).
 *
 * `isPublished` et `authorizationConfirmed` sont tous deux à false par
 * défaut : un témoignage n'apparaît qu'après publication explicite ET
 * confirmation que la personne citée a autorisé la diffusion de ses
 * propos, de son nom et de sa fonction.
 */
const PartnerTestimonialSchema = new Schema(
  {
    partner: {
      type: Schema.Types.ObjectId,
      ref: "Partner",
      default: null,
      index: true,
    },
    organizationName: { type: String, required: true, trim: true },
    quote: { type: String, required: true, trim: true, maxlength: 1200 },
    authorName: { type: String, required: true, trim: true },
    authorRole: { type: String, trim: true, default: "" },
    authorPhotoUrl: { type: String, trim: true, default: "" },
    logoUrl: { type: String, trim: true, default: "" },

    isPublished: { type: Boolean, default: false, index: true },
    authorizationConfirmed: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const PartnerTestimonial =
  models.PartnerTestimonial ||
  model("PartnerTestimonial", PartnerTestimonialSchema);

export default PartnerTestimonial;
