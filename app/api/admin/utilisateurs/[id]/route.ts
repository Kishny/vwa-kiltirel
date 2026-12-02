// app/api/admin/utilisateurs/[id]/route.ts
// =========================================================
// Modification d'un compte : rôle, activation, nouveau lien.
//
// Deux garde-fous : on ne se désactive pas soi-même, et on ne
// supprime pas un compte qui s'est déjà connecté — on le
// désactive, ce qui coupe l'accès sans effacer la trace de qui
// a fait quoi.
// =========================================================

import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import AdminUser from "@/models/AdminUser";
import { requirePermission } from "@/lib/admin-guard";
import { isRole, ROLE_LABELS, type Role } from "@/lib/permissions";
import { createInvitation } from "@/lib/admin-invitations";
import { sendInvitationEmail } from "@/lib/admin-invitation-email";

type Params = { params: Promise<{ id: string }> };

type UserDoc = {
  _id: unknown;
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  isActive?: boolean;
  lastLoginAt?: Date | null;
};

export async function PATCH(request: Request, { params }: Params) {
  const guard = await requirePermission("users:write");
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return NextResponse.json(
      { success: false, error: "Identifiant invalide." },
      { status: 400 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: "Requête invalide." },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();

    const user = await AdminUser.findById(id)
      .select("email firstName lastName role isActive lastLoginAt")
      .lean<UserDoc | null>();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Compte introuvable." },
        { status: 404 }
      );
    }

    const isSelf =
      !!user.email && user.email === guard.session.email.toLowerCase();

    // ---- Renvoi d'un lien d'activation ----
    if (body.action === "resend") {
      const invitation = createInvitation();

      await AdminUser.updateOne(
        { _id: id },
        {
          $set: {
            invitationTokenHash: invitation.tokenHash,
            invitationExpiresAt: invitation.expiresAt,
            invitedByEmail: guard.session.email,
          },
        }
      );

      try {
        await sendInvitationEmail({
          to: user.email ?? "",
          firstName: user.firstName ?? "",
          token: invitation.token,
          roleLabel: ROLE_LABELS[(user.role ?? "secretariat") as Role],
          invitedBy: guard.session.email,
          renewal: true,
        });
      } catch (error) {
        console.error("PATCH utilisateurs : envoi impossible", error);
        return NextResponse.json(
          {
            success: false,
            error:
              "Le lien a été renouvelé mais l’e-mail n’a pas pu être envoyé. Vérifiez la configuration Brevo.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({ success: true, resent: true });
    }

    // ---- Changement de rôle et d'activation ----
    const updates: Record<string, unknown> = {};

    if (body.role !== undefined) {
      if (!isRole(body.role)) {
        return NextResponse.json(
          { success: false, error: "Rôle inconnu." },
          { status: 400 }
        );
      }

      if (isSelf && body.role !== user.role) {
        return NextResponse.json(
          {
            success: false,
            error: "Vous ne pouvez pas modifier votre propre rôle.",
          },
          { status: 403 }
        );
      }

      updates.role = body.role;
    }

    if (body.isActive !== undefined) {
      const next = body.isActive === true;

      if (isSelf && !next) {
        return NextResponse.json(
          {
            success: false,
            error: "Vous ne pouvez pas désactiver votre propre compte.",
          },
          { status: 403 }
        );
      }

      updates.isActive = next;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, error: "Aucune modification demandée." },
        { status: 400 }
      );
    }

    await AdminUser.updateOne({ _id: id }, { $set: updates });

    const updated = await AdminUser.findById(id)
      .select("email firstName lastName role isActive lastLoginAt invitationExpiresAt")
      .lean<UserDoc | null>();

    return NextResponse.json({
      success: true,
      user: updated ? { ...updated, _id: String(updated._id) } : null,
    });
  } catch (error) {
    console.error("PATCH /api/admin/utilisateurs/[id]", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const guard = await requirePermission("users:write");
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return NextResponse.json(
      { success: false, error: "Identifiant invalide." },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();

    const user = await AdminUser.findById(id)
      .select("email lastLoginAt")
      .lean<UserDoc | null>();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Compte introuvable." },
        { status: 404 }
      );
    }

    if (user.email === guard.session.email.toLowerCase()) {
      return NextResponse.json(
        { success: false, error: "Vous ne pouvez pas supprimer votre propre compte." },
        { status: 403 }
      );
    }

    // Un compte qui s'est déjà connecté a laissé des traces dans le
    // journal d'activité : on le désactive plutôt que de l'effacer.
    if (user.lastLoginAt) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Ce compte s’est déjà connecté : désactivez-le plutôt que de le supprimer, pour conserver l’historique des actions.",
        },
        { status: 409 }
      );
    }

    await AdminUser.deleteOne({ _id: id });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/utilisateurs/[id]", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}
