import { Schema, model, models } from "mongoose";

/**
 * Demande d'alerte à l'ouverture des inscriptions.
 *
 * Distinct d'EventInscription : ce n'est pas une inscription. La
 * personne demande seulement à être prévenue quand les inscriptions
 * d'un événement ouvriront. On ne lui demande donc ni téléphone, ni
 * nombre de places, ni message — rien de ce qu'il faudrait pour
 * réserver, puisqu'il n'y a encore rien à réserver.
 *
 * Mélanger les deux dans une même collection aurait fait apparaître
 * ces personnes dans la liste des inscrits d'un événement dont la
 * date n'est pas fixée.
 */
const EventAlertSchema = new Schema(
  {
    eventSlug: { type: String, required: true, trim: true, index: true },
    eventTitle: { type: String, required: true, trim: true },

    firstName: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 180,
    },

    /** Consentement explicite, horodaté par createdAt. */
    consent: { type: Boolean, required: true },

    /**
     * Passe à true une fois la personne prévenue, pour ne pas
     * l'avertir deux fois du même événement.
     */
    notifiedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

// Une personne ne s'inscrit qu'une fois par événement : un second
// envoi met à jour la demande existante au lieu de la dupliquer.
EventAlertSchema.index({ eventSlug: 1, email: 1 }, { unique: true });

const EventAlert = models.EventAlert || model("EventAlert", EventAlertSchema);

export default EventAlert;
