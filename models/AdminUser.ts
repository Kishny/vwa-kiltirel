import { Schema, model, models } from "mongoose";
import { ROLES } from "@/lib/permissions";

/**
 * Comptes de l'espace d'administration.
 *
 * L'administrateur historique défini par ADMIN_EMAIL /
 * ADMIN_PASSWORD_HASH continue de fonctionner sans compte en base :
 * il reçoit le rôle technique "admin". Ce modèle sert aux comptes
 * nominatifs des membres du bureau.
 */
const AdminUserSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    // Jamais le mot de passe en clair : uniquement un hash bcrypt.
    passwordHash: {
      type: String,
      default: null,
      select: false,
    },
    role: {
      type: String,
      enum: ROLES,
      required: true,
      default: "secretariat",
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    // Invitation : jeton à usage unique, haché en base, pour que la
    // fuite d'une sauvegarde ne permette pas de définir un mot de passe.
    invitationTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    invitationExpiresAt: {
      type: Date,
      default: null,
    },
    invitedByEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

AdminUserSchema.index({ role: 1, isActive: 1 });

const AdminUser = models.AdminUser || model("AdminUser", AdminUserSchema);

export default AdminUser;
