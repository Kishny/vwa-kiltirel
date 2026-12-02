// app/api/activation/route.ts
// =========================================================
// Définition du mot de passe depuis un lien d'invitation.
//
// Route publique : elle n'exige pas de session, puisque la
// personne n'en a pas encore. Le jeton tient lieu de preuve, et
// il est consommé dès qu'il a servi.
// =========================================================

import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import AdminUser from "@/models/AdminUser";
import { hashInvitationToken, validatePassword } from "@/lib/admin-invitations";
import { consumeRateLimit } from "@/lib/rate-limit";

/** Réponse volontairement identique pour tout jeton refusé. */
function rejected() {
  return NextResponse.json(
    {
      success: false,
      error:
        "Ce lien n’est plus valable. Demandez-en un nouveau à la personne qui vous a invité·e.",
    },
    { status: 400 }
  );
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: "Requête invalide." },
      { status: 400 }
    );
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  if (!token) return rejected();

  const passwordError = validatePassword(body.password);
  if (passwordError) {
    return NextResponse.json(
      { success: false, error: passwordError, field: "password" },
      { status: 400 }
    );
  }

  const password = String(body.password).trim();

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "inconnu";

  // Le jeton est long et aléatoire, mais rien n'empêche d'essayer :
  // on borne le nombre de tentatives par adresse.
  const limit = await consumeRateLimit(`activation:${ip}`, {
    max: 10,
    windowMs: 60 * 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: "Trop de tentatives. Réessayez dans une heure." },
      { status: 429 }
    );
  }

  try {
    await connectToDatabase();

    const tokenHash = hashInvitationToken(token);

    const user = await AdminUser.findOne({ invitationTokenHash: tokenHash })
      .select("+invitationTokenHash email firstName isActive invitationExpiresAt")
      .lean<{
        _id: unknown;
        email?: string;
        firstName?: string;
        isActive?: boolean;
        invitationExpiresAt?: Date | null;
      } | null>();

    if (!user) return rejected();

    if (!user.isActive) return rejected();

    if (
      !user.invitationExpiresAt ||
      new Date(user.invitationExpiresAt).getTime() < Date.now()
    ) {
      return rejected();
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Le jeton est consommé dans la même écriture que le mot de passe :
    // il ne peut pas resservir.
    await AdminUser.updateOne(
      { _id: user._id },
      {
        $set: {
          passwordHash,
          invitationTokenHash: null,
          invitationExpiresAt: null,
        },
      }
    );

    return NextResponse.json({
      success: true,
      email: user.email,
      firstName: user.firstName,
    });
  } catch (error) {
    console.error("POST /api/activation", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}
