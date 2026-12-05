import { Schema, model, models } from "mongoose";

/**
 * Réglages du module, en document unique (clé fixe "default").
 *
 * Couvre le § 6 « Gestion du contenu public » : adresse de réception,
 * textes du hero, visibilité des sections et indicateurs d'impact,
 * modifiables sans toucher au code.
 *
 * Les indicateurs sont volontairement `null` par défaut : un compteur
 * sans donnée fiable reste masqué plutôt que d'afficher un zéro qui
 * ressemblerait à une statistique.
 */
const IndicatorSchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    value: { type: Number, default: null },
    suffix: { type: String, trim: true, default: "" },
    isVisible: { type: Boolean, default: true },
  },
  { _id: false }
);

/**
 * Niveau de partenariat.
 *
 * Les contreparties engagent l'association auprès des structures qui
 * les lisent : elles sont donc éditables depuis l'administration, et
 * chaque niveau peut être masqué tant que le bureau ne l'a pas validé.
 * Aucun montant n'est stocké ici — tant qu'une grille tarifaire n'est
 * pas arrêtée, afficher un prix serait un engagement de plus.
 */
const TierSchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    audience: { type: String, trim: true, default: "" },
    benefits: { type: [String], default: [] },
    isVisible: { type: Boolean, default: false },
  },
  { _id: false }
);

const PartnershipSettingsSchema = new Schema(
  {
    key: {
      type: String,
      default: "default",
      unique: true,
      index: true,
    },

    /** Destinataire des notifications de demande. */
    notificationEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },
    /** Destinataires supplémentaires en copie. */
    notificationCcEmails: { type: [String], default: [] },

    // ---- Contenus éditables ----
    heroEyebrow: { type: String, trim: true, default: "Partenaires & Mécènes" },
    heroTitle: {
      type: String,
      trim: true,
      default:
        "Ensemble, faisons vivre les cultures et transmettons leur héritage.",
    },
    heroDescription: {
      type: String,
      trim: true,
      default:
        "En soutenant Vwa Kiltirèl, vous contribuez à préserver, valoriser et transmettre des patrimoines culturels riches et vivants. Ensemble, construisons des projets porteurs de sens, accessibles à toutes les générations.",
    },
    heroImageUrl: { type: String, trim: true, default: "" },

    ctaTitle: {
      type: String,
      trim: true,
      default: "Votre engagement peut faire vivre un héritage.",
    },
    ctaDescription: {
      type: String,
      trim: true,
      default:
        "Que vous soyez une entreprise, une institution, une fondation ou un particulier, chaque collaboration peut contribuer à préserver les cultures, favoriser leur transmission et donner vie à de nouveaux projets.",
    },

    // ---- Visibilité des sections ----
    sectionsVisible: {
      vision: { type: Boolean, default: true },
      partners: { type: Boolean, default: true },
      supportTypes: { type: Boolean, default: true },
      why: { type: Boolean, default: true },
      projects: { type: Boolean, default: true },
      impact: { type: Boolean, default: false },
      process: { type: Boolean, default: true },
      documents: { type: Boolean, default: false },
      testimonials: { type: Boolean, default: false },
      form: { type: Boolean, default: true },
      faq: { type: Boolean, default: true },
    },

    indicators: { type: [IndicatorSchema], default: [] },

    tiers: { type: [TierSchema], default: [] },

    /**
     * Mention fiscale. Laissée vide tant que l'éligibilité au mécénat
     * n'est pas officiellement confirmée : aucune promesse de reçu
     * fiscal ne doit apparaître avant validation par l'association.
     */
    taxNotice: { type: String, trim: true, default: "" },
    taxEligibilityConfirmed: { type: Boolean, default: false },

    updatedByEmail: { type: String, trim: true, lowercase: true, default: null },
  },
  { timestamps: true }
);

const PartnershipSettings =
  models.PartnershipSettings ||
  model("PartnershipSettings", PartnershipSettingsSchema);

export default PartnershipSettings;
