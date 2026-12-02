// app/(admin)/admin/utilisateurs/page.tsx
// =========================================================
// Comptes et accès à l'espace d'administration.
// =========================================================

import { connectToDatabase } from "@/lib/mongodb";
import AdminUser from "@/models/AdminUser";
import { getAdminSession } from "@/lib/admin-guard";
import { sessionHasPermission, type Role } from "@/lib/permissions";
import UsersManager, {
  type AdminAccount,
} from "@/components/admin/utilisateurs/UsersManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Comptes & accès | Administration",
};

type UserRow = {
  _id: unknown;
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  isActive?: boolean;
  lastLoginAt?: Date | null;
  invitationExpiresAt?: Date | null;
};

async function loadUsers(): Promise<{ users: AdminAccount[]; failed: boolean }> {
  try {
    await connectToDatabase();

    const rows = (await AdminUser.find()
      .select("email firstName lastName role isActive lastLoginAt invitationExpiresAt")
      .sort({ createdAt: 1 })
      .lean()) as unknown as UserRow[];

    // L'empreinte du mot de passe n'est jamais remontée : on se contente
    // de savoir si elle existe, pour distinguer un compte activé d'une
    // invitation encore en attente.
    const activated = (await AdminUser.find({ passwordHash: { $ne: null } })
      .select("_id")
      .lean()) as unknown as { _id: unknown }[];

    const withPassword = new Set(activated.map((u) => String(u._id)));

    return {
      failed: false,
      users: rows.map((row) => ({
        _id: String(row._id),
        email: row.email ?? "",
        firstName: row.firstName ?? "",
        lastName: row.lastName ?? "",
        role: (row.role ?? "secretariat") as Role,
        isActive: row.isActive !== false,
        hasPassword: withPassword.has(String(row._id)),
        lastLoginAt: row.lastLoginAt
          ? new Date(row.lastLoginAt).toISOString()
          : null,
        invitationExpiresAt: row.invitationExpiresAt
          ? new Date(row.invitationExpiresAt).toISOString()
          : null,
      })),
    };
  } catch (error) {
    console.error("/admin/utilisateurs : chargement impossible", error);
    return { users: [], failed: true };
  }
}

export default async function AdminUtilisateursPage() {
  const session = await getAdminSession();

  if (!sessionHasPermission(session, "users:read")) {
    return (
      <div className="rounded-[1.5rem] border border-vwa-terracotta/25 bg-vwa-terracotta/5 p-6 text-sm text-vwa-terracotta">
        Votre rôle ne donne pas accès à la gestion des comptes.
      </div>
    );
  }

  const canWrite = sessionHasPermission(session, "users:write");
  const { users, failed } = await loadUsers();

  return (
    <div className="space-y-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-vwa-dark/40">
        Comptes &amp; accès
      </p>

      <section className="overflow-hidden rounded-[1.75rem] bg-white p-6 shadow-[0_14px_40px_rgba(59,38,29,0.07)] sm:p-8">
        <h1 className="text-3xl font-extrabold text-vwa-dark sm:text-4xl">
          Qui accède au back-office
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-vwa-dark/65 sm:text-base">
          Chaque personne reçoit son propre compte et choisit elle-même son mot
          de passe. Le rôle décide de ce qu&apos;elle peut voir et faire :
          désactiver un compte coupe l&apos;accès à la seconde, sans effacer
          l&apos;historique de ses actions.
        </p>

        {!canWrite && (
          <p className="mt-4 rounded-xl bg-vwa-background/70 px-4 py-3 text-xs text-vwa-dark/60">
            Votre rôle donne un accès en lecture seule : vous voyez les comptes
            mais ne pouvez ni en créer ni en modifier.
          </p>
        )}
      </section>

      {failed ? (
        <div className="rounded-[1.5rem] border border-vwa-terracotta/25 bg-vwa-terracotta/5 p-5 text-sm text-vwa-terracotta">
          La base de données est momentanément injoignable : les comptes ne
          peuvent pas être listés. Le compte technique défini par variables
          d&apos;environnement reste utilisable pour vous connecter.
        </div>
      ) : (
        <section className="rounded-[1.75rem] border border-vwa-dark/8 bg-white p-5 shadow-[0_14px_40px_rgba(59,38,29,0.07)] sm:p-6">
          <UsersManager
            initialUsers={users}
            currentEmail={session?.email ?? null}
            canWrite={canWrite}
          />
        </section>
      )}
    </div>
  );
}
