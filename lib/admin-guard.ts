// lib/admin-guard.ts
// =========================================================
// Contrôle d'accès serveur pour l'espace d'administration.
//
// Toute route admin passe par ici. Le proxy vérifie seulement
// qu'une session valide existe ; c'est ce module qui vérifie
// ce que cette session a le droit de faire.
// =========================================================

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyAdminSession, type AdminSession } from "@/lib/admin-session";
import { sessionHasPermission, type Permission } from "@/lib/permissions";
import { connectToDatabase } from "@/lib/mongodb";
import AdminUser from "@/models/AdminUser";

export function getAdminCookieName() {
  return process.env.ADMIN_COOKIE_NAME || "vwa_admin_session";
}

/**
 * Lit et valide la session courante.
 *
 * Pour un compte nominatif (uid présent), on revérifie en base que le
 * compte est toujours actif : désactiver un membre du bureau doit
 * couper son accès immédiatement, sans attendre l'expiration du cookie.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const session = await verifyAdminSession(
    cookieStore.get(getAdminCookieName())?.value
  );

  if (!session) return null;
  if (!session.uid) return session;

  try {
    await connectToDatabase();
    const user = await AdminUser.findById(session.uid)
      .select("role isActive")
      .lean<{ role?: string; isActive?: boolean } | null>();

    if (!user || user.isActive === false) return null;

    // Le rôle en base fait foi : une promotion ou une rétrogradation
    // s'applique sans attendre une reconnexion.
    return { ...session, role: (user.role as AdminSession["role"]) ?? session.role };
  } catch (error) {
    console.error("getAdminSession: vérification du compte impossible", error);
    // En cas d'indisponibilité de la base, on refuse plutôt que d'accorder.
    return null;
  }
}

export type GuardFailure = { ok: false; response: NextResponse };
export type GuardSuccess = { ok: true; session: AdminSession };

/**
 * Garde à utiliser au début d'une route API admin :
 *
 *   const guard = await requirePermission("requests:read");
 *   if (!guard.ok) return guard.response;
 *   // guard.session est typée et autorisée
 */
export async function requirePermission(
  permission: Permission
): Promise<GuardSuccess | GuardFailure> {
  const session = await getAdminSession();

  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Non autorisé." },
        { status: 401 }
      ),
    };
  }

  if (!sessionHasPermission(session, permission)) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Droits insuffisants pour cette action." },
        { status: 403 }
      ),
    };
  }

  return { ok: true, session };
}
