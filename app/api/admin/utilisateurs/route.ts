// app/api/admin/utilisateurs/route.ts
// =========================================================
// Liste et création des comptes d'administration.
//
// Un compte est créé sans mot de passe : la personne le choisit
// elle-même via le lien d'invitation. Personne, pas même celui
// qui crée le compte, ne connaît le mot de passe d'un autre.
// =========================================================

import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import AdminUser from "@/models/AdminUser";
import { requirePermission } from "@/lib/admin-guard";
import { isRole, ROLE_LABELS, type Role } from "@/lib/permissions";
import { createInvitation } from "@/lib/admin-invitations";
import { sendInvitationEmail } from "@/lib/admin-invitation-email";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function GET() {
  const guard = await requirePermission("users:read");
  if (!guard.ok) return guard.response;

  try {
    await connectToDatabase();

    const users = await AdminUser.find()
      .select("email firstName lastName role isActive lastLoginAt invitationExpiresAt invitedByEmail createdAt")
      .sort({ createdAt: 1 })
      .lean();

    // Un compte sans mot de passe est encore en attente d'activation :
    // on le signale sans jamais exposer d'empreinte.
    const withPassword = await AdminUser.find({ passwordHash: { $ne: null } })
      .select("_id")
      .lean<{ _id: unknown }[]>();

    const activated = new Set(withPassword.map((u) => String(u._id)));

    return NextResponse.json({
      success: true,
      users: users.map((user) => ({
        ...user,
        _id: String(user._id),
        hasPassword: activated.has(String(user._id)),
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/utilisateurs", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const guard = await requirePermission("users:write");
  if (!guard.ok) return guard.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: "Requête invalide." },
      { status: 400 }
    );
  }

  const email = clean(body.email, 200).toLowerCase();
  const firstName = clean(body.firstName, 80);
  const lastName = clean(body.lastName, 80);
  const role = body.role;

  const fieldErrors: Record<string, string> = {};

  if (!EMAIL_RE.test(email)) fieldErrors.email = "Adresse e-mail invalide.";
  if (firstName.length < 2) fieldErrors.firstName = "Indiquez un prénom.";
  if (lastName.length < 2) fieldErrors.lastName = "Indiquez un nom.";
  if (!isRole(role)) fieldErrors.role = "Choisissez un rôle.";

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { success: false, error: "Certains champs doivent être corrigés.", fieldErrors },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();

    const existing = await AdminUser.exists({ email });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: "Un compte existe déjà avec cette adresse.",
          fieldErrors: { email: "Adresse déjà utilisée." },
        },
        { status: 409 }
      );
    }

    const invitation = createInvitation();

    const created = await AdminUser.create({
      email,
      firstName,
      lastName,
      role: role as Role,
      isActive: true,
      passwordHash: null,
      invitationTokenHash: invitation.tokenHash,
      invitationExpiresAt: invitation.expiresAt,
      invitedByEmail: guard.session.email,
    });

    // Le compte existe désormais ; si l'e-mail échoue, on le dit
    // plutôt que de laisser croire que l'invitation est partie.
    let emailSent = true;
    let emailError: string | null = null;

    try {
      await sendInvitationEmail({
        to: email,
        firstName,
        token: invitation.token,
        roleLabel: ROLE_LABELS[role as Role],
        invitedBy: guard.session.email,
      });
    } catch (error) {
      emailSent = false;
      emailError =
        error instanceof Error ? error.message : "Envoi de l’invitation impossible.";
      console.error("POST /api/admin/utilisateurs : invitation non envoyée", error);
    }

    return NextResponse.json(
      {
        success: true,
        emailSent,
        emailError,
        user: {
          _id: String(created._id),
          email: created.email,
          firstName: created.firstName,
          lastName: created.lastName,
          role: created.role,
          isActive: created.isActive,
          hasPassword: false,
          invitationExpiresAt: created.invitationExpiresAt,
          lastLoginAt: null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/utilisateurs", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de la création." },
      { status: 500 }
    );
  }
}
