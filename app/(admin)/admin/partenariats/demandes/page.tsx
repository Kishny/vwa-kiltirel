import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

import { connectToDatabase } from "@/lib/mongodb";
import PartnershipRequest from "@/models/PartnershipRequest";
import { getAdminSession } from "@/lib/admin-guard";
import { sessionHasPermission } from "@/lib/permissions";
import RequestsBoard, {
  type AdminRequest,
} from "@/components/admin/partenariats/RequestsBoard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Suivi des demandes | Partenaires & Mécènes",
};

export default async function AdminDemandesPage() {
  const session = await getAdminSession();

  // Le proxy a déjà vérifié la session ; ici on vérifie le droit précis.
  if (!sessionHasPermission(session, "requests:read")) {
    return (
      <div className="rounded-[1.5rem] border border-vwa-terracotta/25 bg-vwa-terracotta/5 p-6">
        <h1 className="text-lg font-extrabold text-vwa-dark">Accès restreint</h1>
        <p className="mt-2 text-sm text-vwa-dark/70">
          Votre rôle ne permet pas de consulter les demandes de partenariat.
        </p>
        <Link
          href="/admin"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-vwa-primary"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Retour au tableau de bord
        </Link>
      </div>
    );
  }

  const canReadFinancial = sessionHasPermission(
    session,
    "contributions:read_financial"
  );
  const canWrite = sessionHasPermission(session, "requests:write");
  const canExport = sessionHasPermission(session, "requests:export");

  let requests: AdminRequest[] = [];
  let loadError = false;

  try {
    await connectToDatabase();

    const docs = await PartnershipRequest.find()
      .select(canReadFinancial ? "" : "-estimatedAmount")
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    requests = JSON.parse(JSON.stringify(docs)) as AdminRequest[];
  } catch (error) {
    console.error("/admin/partenariats/demandes", error);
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
          Suivi des demandes
        </h1>
        <p className="mt-1.5 text-sm text-vwa-dark/65">
          {requests.length} demande{requests.length > 1 ? "s" : ""} enregistrée
          {requests.length > 1 ? "s" : ""}.
        </p>
      </div>

      {loadError ? (
        <p className="rounded-[1.5rem] border border-vwa-terracotta/25 bg-vwa-terracotta/5 p-5 text-sm text-vwa-terracotta">
          Les demandes n&apos;ont pas pu être chargées : la base de données est
          momentanément injoignable.
        </p>
      ) : (
        <RequestsBoard
          initialRequests={requests}
          canReadFinancial={canReadFinancial}
          canWrite={canWrite}
          canExport={canExport}
        />
      )}
    </div>
  );
}
