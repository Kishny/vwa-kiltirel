// app/api/admin/partenariats/demandes/export/route.ts
// =========================================================
// Export CSV des demandes.
//
// Les colonnes financières ne sont incluses que si le rôle est
// autorisé à les lire : un export ne doit pas devenir un moyen
// de contourner le cloisonnement de l'interface.
// =========================================================

import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import PartnershipRequest from "@/models/PartnershipRequest";
import PartnershipActivity from "@/models/PartnershipActivity";
import { requirePermission } from "@/lib/admin-guard";
import { sessionHasPermission } from "@/lib/permissions";
import {
  ORGANIZATION_TYPE_LABELS,
  REQUEST_STATUS_LABELS,
  SUPPORT_TYPE_LABELS,
  type OrganizationType,
  type RequestStatus,
  type SupportType,
} from "@/lib/partnerships/constants";

/**
 * Échappe une valeur pour le format CSV.
 *
 * Le préfixe par une apostrophe pour =, +, - et @ neutralise
 * l'injection de formule : sans cela, une saisie commençant par "="
 * serait interprétée comme une formule à l'ouverture du fichier
 * dans un tableur.
 */
function csvCell(value: unknown): string {
  if (value === null || value === undefined) return '""';

  let text = String(value);

  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

function formatDate(value: unknown): string {
  if (!value) return "";
  const date = new Date(value as string);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("fr-FR", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(date);
}

type RequestRow = {
  createdAt?: Date;
  organizationName?: string;
  organizationType?: OrganizationType;
  websiteUrl?: string;
  contactFirstName?: string;
  contactLastName?: string;
  contactRole?: string;
  contactEmail?: string;
  contactPhone?: string;
  supportTypes?: SupportType[];
  targetProject?: string;
  estimatedAmount?: number | null;
  status?: RequestStatus;
  assignedToEmail?: string | null;
  message?: string;
};

export async function GET() {
  const guard = await requirePermission("requests:export");
  if (!guard.ok) return guard.response;

  try {
    await connectToDatabase();

    const canReadFinancial = sessionHasPermission(
      guard.session,
      "contributions:read_financial"
    );

    const rows = await PartnershipRequest.find()
      .sort({ createdAt: -1 })
      .lean<RequestRow[]>();

    const headers = [
      "Date de dépôt",
      "Structure",
      "Type de structure",
      "Site internet",
      "Prénom",
      "Nom",
      "Fonction",
      "E-mail",
      "Téléphone",
      "Formes de soutien",
      "Projet concerné",
      ...(canReadFinancial ? ["Montant envisagé (EUR)"] : []),
      "Statut",
      "Attribuée à",
      "Message",
    ];

    const lines = rows.map((row) =>
      [
        formatDate(row.createdAt),
        row.organizationName ?? "",
        row.organizationType
          ? ORGANIZATION_TYPE_LABELS[row.organizationType]
          : "",
        row.websiteUrl ?? "",
        row.contactFirstName ?? "",
        row.contactLastName ?? "",
        row.contactRole ?? "",
        row.contactEmail ?? "",
        row.contactPhone ?? "",
        (row.supportTypes ?? [])
          .map((type) => SUPPORT_TYPE_LABELS[type])
          .join(" / "),
        row.targetProject ?? "",
        ...(canReadFinancial ? [row.estimatedAmount ?? ""] : []),
        row.status ? REQUEST_STATUS_LABELS[row.status] : "",
        row.assignedToEmail ?? "",
        (row.message ?? "").replace(/\r?\n/g, " "),
      ]
        .map(csvCell)
        .join(";")
    );

    // BOM UTF-8 : sans lui, Excel affiche mal les accents.
    const csv = `﻿${[headers.map(csvCell).join(";"), ...lines].join("\r\n")}`;

    await PartnershipActivity.create({
      type: "document",
      summary: `Export CSV des demandes (${rows.length} ligne${rows.length > 1 ? "s" : ""})`,
      actorEmail: guard.session.email,
      actorRole: guard.session.role,
    }).catch(() => undefined);

    const stamp = new Date().toISOString().slice(0, 10);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="demandes-partenariat-${stamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/admin/partenariats/demandes/export", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de l'export." },
      { status: 500 }
    );
  }
}
