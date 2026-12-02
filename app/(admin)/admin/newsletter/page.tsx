// app/(admin)/admin/newsletter/page.tsx
// =========================================================
// Abonnés à la newsletter.
//
// La page n'était protégée que par l'authentification : toute
// session ouverte, quel que soit son rôle, accédait aux adresses
// e-mail des abonnés. Le rôle est désormais vérifié ici, et par
// les routes API correspondantes.
// =========================================================

import type { Metadata } from "next";
import { getAdminSession } from "@/lib/admin-guard";
import { sessionHasPermission } from "@/lib/permissions";
import NewsletterManager from "@/components/admin/NewsletterManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin newsletter | Vwa Kiltirèl",
  robots: { index: false, follow: false },
};

export default async function AdminNewsletterPage() {
  const session = await getAdminSession();

  if (!sessionHasPermission(session, "newsletter:read")) {
    return (
      <div className="rounded-[1.5rem] border border-vwa-terracotta/25 bg-vwa-terracotta/5 p-6 text-sm text-vwa-terracotta">
        Votre rôle ne donne pas accès aux abonnés de la newsletter.
      </div>
    );
  }

  return <NewsletterManager />;
}
