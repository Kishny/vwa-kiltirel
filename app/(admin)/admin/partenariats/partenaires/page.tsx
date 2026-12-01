import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

import { connectToDatabase } from "@/lib/mongodb";
import Partner from "@/models/Partner";
import { getAdminSession } from "@/lib/admin-guard";
import { sessionHasPermission } from "@/lib/permissions";
import PartnersManager, {
  type AdminPartner,
} from "@/components/admin/partenariats/PartnersManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Fiches partenaires | Partenaires & Mécènes",
};

export default async function AdminPartenairesPage() {
  const session = await getAdminSession();

  if (!sessionHasPermission(session, "partners:read")) {
    return (
      <div className="rounded-[1.5rem] border border-vwa-terracotta/25 bg-vwa-terracotta/5 p-6">
        <h1 className="text-lg font-extrabold text-vwa-dark">Accès restreint</h1>
        <p className="mt-2 text-sm text-vwa-dark/70">
          Votre rôle ne permet pas de consulter les fiches partenaires.
        </p>
      </div>
    );
  }

  const canWrite = sessionHasPermission(session, "partners:write");
  const canPublish = sessionHasPermission(session, "partners:publish");

  let partners: AdminPartner[] = [];
  let loadError = false;

  try {
    await connectToDatabase();
    const docs = await Partner.find().sort({ displayOrder: 1, name: 1 }).lean();
    partners = JSON.parse(JSON.stringify(docs)) as AdminPartner[];
  } catch (error) {
    console.error("/admin/partenariats/partenaires", error);
    loadError = true;
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/partenariats"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-vwa-dark/55 transition hover:text-vwa-primary"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          Partenaires &amp; Mécènes
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold text-vwa-dark">
          Fiches partenaires
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-vwa-dark/65">
          Une fiche n&apos;apparaît sur le site qu&apos;une fois publiée, et la
          publication exige que l&apos;autorisation d&apos;utilisation du logo soit
          confirmée.
          {!canPublish &&
            " La publication relève de la présidence : votre rôle permet de préparer les fiches."}
        </p>
      </div>

      {loadError ? (
        <p className="rounded-[1.5rem] border border-vwa-terracotta/25 bg-vwa-terracotta/5 p-5 text-sm text-vwa-terracotta">
          Les fiches n&apos;ont pas pu être chargées : la base de données est
          momentanément injoignable.
        </p>
      ) : (
        <PartnersManager
          initialPartners={partners}
          canWrite={canWrite}
          canPublish={canPublish}
        />
      )}
    </div>
  );
}
