import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { signAdminSession } from "@/lib/admin-session";
import { isRole, type Role } from "@/lib/permissions";
import { connectToDatabase } from "@/lib/mongodb";
import AdminUser from "@/models/AdminUser";
import {
  checkAdminRateLimit,
  clearAdminFailures,
  getClientKey,
  recordAdminFailure,
} from "@/lib/admin-rate-limit";

type ResolvedIdentity = { role: Role; uid?: string };

/**
 * Cherche un compte nominatif actif correspondant aux identifiants.
 * Renvoie null sans distinguer « compte inconnu » de « mot de passe
 * faux » : l'appelant renvoie un message unique, pour ne pas révéler
 * quelles adresses existent.
 */
async function resolveAdminUser(
  email: string,
  password: string
): Promise<ResolvedIdentity | null> {
  await connectToDatabase();

  const user = await AdminUser.findOne({ email, isActive: true })
    .select("+passwordHash role")
    .lean<{ _id: unknown; role?: string; passwordHash?: string | null } | null>();

  if (!user?.passwordHash) return null;

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;

  return {
    role: isRole(user.role) ? user.role : "secretariat",
    uid: String(user._id),
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim();
    const password = String(body?.password || "").trim();

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
    const cookieName = process.env.ADMIN_COOKIE_NAME || "vwa_admin_session";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email et mot de passe requis." },
        { status: 400 }
      );
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      null;

    const rateLimitKey = getClientKey(ip, email);
    const rateLimit = await checkAdminRateLimit(rateLimitKey);

    if (!rateLimit.allowed) {
      const retryMinutes = Math.ceil(rateLimit.retryAfterMs / 60000);

      return NextResponse.json(
        {
          error: `Trop de tentatives. Réessaie dans ${retryMinutes} min.`,
        },
        { status: 429 }
      );
    }

    // 1) Administrateur technique historique, défini par variables
    //    d'environnement. Conservé tel quel : c'est le compte de secours
    //    si la base est indisponible ou si plus aucun compte n'est actif.
    let identity: ResolvedIdentity | null = null;

    if (adminEmail && adminPasswordHash && email === adminEmail) {
      const valid = await bcrypt.compare(password, adminPasswordHash);
      if (valid) identity = { role: "admin" };
    }

    // 2) Sinon, compte nominatif d'un membre du bureau.
    if (!identity) {
      try {
        identity = await resolveAdminUser(email, password);
      } catch (error) {
        console.error("POST /api/admin/login: lecture des comptes impossible", error);
      }
    }

    if (!identity) {
      await recordAdminFailure(rateLimitKey);

      return NextResponse.json(
        { error: "Identifiants invalides." },
        { status: 401 }
      );
    }

    await clearAdminFailures(rateLimitKey);

    if (identity.uid) {
      // Trace de dernière connexion, sans bloquer la réponse si elle échoue.
      await AdminUser.updateOne(
        { _id: identity.uid },
        { $set: { lastLoginAt: new Date() } }
      ).catch(() => undefined);
    }

    const sessionToken = await signAdminSession(email, 60 * 60 * 8, {
      role: identity.role,
      uid: identity.uid,
    });

    const response = NextResponse.json(
      { success: true, message: "Connexion réussie." },
      { status: 200 }
    );

    response.cookies.set(cookieName, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;
  } catch (error) {
    console.error("POST /api/admin/login error:", error);

    return NextResponse.json(
      { error: "Erreur serveur." },
      { status: 500 }
    );
  }
}