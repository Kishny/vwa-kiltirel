// app/(admin)/admin/layout.tsx
// =========================================================
// Coquille de l'espace d'administration.
//
// Composant serveur : il lit la session et ne transmet à la
// barre latérale que les sections autorisées par le rôle. Le
// filtrage est fait ici, pas dans le navigateur, et il double
// — sans jamais le remplacer — le contrôle que chaque page et
// chaque route API effectuent de leur côté.
// =========================================================

import type { ReactNode } from "react";
import { getAdminSession } from "@/lib/admin-guard";
import { sessionHasPermission } from "@/lib/permissions";
import { ADMIN_NAV_ITEMS } from "@/lib/admin-nav";
import AdminShell from "@/components/admin/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getAdminSession();

  const items = ADMIN_NAV_ITEMS.filter(
    (item) =>
      item.permission === null || sessionHasPermission(session, item.permission)
  );

  return <AdminShell items={items}>{children}</AdminShell>;
}
